// Serve a pasta public e repassa o estado de cada pessoa pra quem está na mesma sala (aqui, turma).
// Também leva recados entre quem está na mesma partida, sem olhar o que tem dentro.
// Guarda também o diário da sala (entradas, saídas e resultados), que é de onde sai o placar.
// Nada vai pra disco: quando a última pessoa sai, a turma some. Se já teve partida, o placar espera meia hora.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const { WebSocketServer } = require('ws');
const { anotar, resultado } = require('./public/diario.js');

const PORTA = process.env.PORT || 3000;
const MAX_POR_TURMA = 60, MAX_CONEXOES = 1500, MAX_TURMAS = 1000;
// Limite por endereço (escola ou prédio inteiro dividem um IP, então os números são folgados).
// Entradas: quantas vezes um IP pode conectar por janela. Salas novas: quantas vezes pode abrir código que não existe,
// que é a forma de testar códigos no chute. Abertas: conexões ao mesmo tempo.
const JANELA_IP = 10 * 60000, MAX_ABERTAS_IP = 50, MAX_ENTRADAS_IP = 300, MAX_SALAS_NOVAS_IP = 40;
const porIp = new Map();      // ip -> { abertas, entradas: [hora], novas: [hora] }
const MAX_FILA = 1 << 20;     // quem não dá conta de receber é desligado, senão a memória enche
const MAX_BYTES = 250000;     // por segundo e por pessoa; a partida mais cheia usa bem menos (cada recado é repetido pra sala toda)
const GUARDA = 30 * 60000;
const CAMPOS = new Set(['n', 'c', 'h', 'x', 'y', 'e', 'm', 'j', 's', 'b', 'bt', 'sb', 'u']);
const PUBLICO = path.join(__dirname, 'public');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg' };

// Os jogos só carregam o que é daqui, a three.js do jsdelivr e as fontes do Google.
const CSP_JOGOS = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net/npm/; worker-src blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' data: blob:; media-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'";
const IMAGEM = new Set(['.png', '.jpg', '.webp']);   // um dia no navegador; pra trocar uma imagem na hora, mude o nome dela
const COMPRIME = new Set(['.html', '.js', '.css', '.svg', '.json', '.txt', '.xml']);

// Cada arquivo fica na memória já comprimido, e só é lido de novo se mudar no disco.
const prontos = new Map(); // caminho -> { hora, tamanho, etag, dados, br, gzip }
async function ler(arquivo) {
  const { mtimeMs: hora, size: tamanho } = await fs.promises.stat(arquivo), p = prontos.get(arquivo);
  if (p && p.hora === hora && p.tamanho === tamanho) return p;
  const dados = await fs.promises.readFile(arquivo), novo = { hora, tamanho, dados, etag: crypto.createHash('sha1').update(dados).digest('base64url') };
  if (COMPRIME.has(path.extname(arquivo))) {
    [novo.br, novo.gzip] = await Promise.all([
      new Promise((ok, no) => zlib.brotliCompress(dados, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }, (e, d) => e ? no(e) : ok(d))),
      new Promise((ok, no) => zlib.gzip(dados, (e, d) => e ? no(e) : ok(d))),
    ]);
  }
  prontos.set(arquivo, novo);
  return novo;
}
const servidor = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  let rota;
  try { rota = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (rota.endsWith('/')) rota += 'index.html';
  const arquivo = path.join(PUBLICO, rota), tipo = path.extname(arquivo);
  if (!arquivo.startsWith(PUBLICO + path.sep) || rota.includes('\0')) { res.writeHead(404).end(); return; }
  try {
    const p = await ler(arquivo), aceita = req.headers['accept-encoding'] || '';
    const cod = p.br && /\bbr\b/.test(aceita) ? 'br' : p.gzip && /\bgzip\b/.test(aceita) ? 'gzip' : '';
    const etag = `"${p.etag}${cod && '-' + cod}"`;
    const cab = {
      'content-type': TIPOS[tipo] || 'application/octet-stream', etag, vary: 'accept-encoding',
      'cache-control': tipo === '.woff2' ? 'public, max-age=2592000' : IMAGEM.has(tipo) ? 'public, max-age=86400' : 'no-cache',   // o resto pergunta se mudou e, se não, não baixa
      'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin',
    };
    if (tipo === '.html') cab['content-security-policy'] = rota.startsWith('/jogos/') ? CSP_JOGOS : "frame-ancestors 'self'; object-src 'none'; base-uri 'self'";
    if (req.headers['x-forwarded-proto'] === 'https') cab['strict-transport-security'] = 'max-age=15552000';
    // o proxy da hospedagem pode enfraquecer a etiqueta com W/
    if ((req.headers['if-none-match'] || '').split(',').some(e => e.trim().replace(/^W\//, '') === etag)) { res.writeHead(304, cab).end(); return; }
    const corpo = cod ? p[cod] : p.dados;
    if (cod) cab['content-encoding'] = cod;
    cab['content-length'] = corpo.length;
    res.writeHead(200, cab).end(req.method === 'HEAD' ? undefined : corpo);
  } catch {
    // endereço de pasta sem a barra no fim (/gincana): manda pro certo
    if (!tipo && fs.existsSync(path.join(arquivo, 'index.html'))) { res.writeHead(301, { location: '/' + path.relative(PUBLICO, arquivo).split(path.sep).map(encodeURIComponent).join('/') + '/' }).end(); return; }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Não achei essa página.');
  }
});

const turmas = new Map(); // nome -> Map<id, { ws, estado }>, com .diario e .vazia (hora em que a última pessoa saiu)
// página de outro site não abre conexão aqui
const daqui = ({ origin, req }) => { try { return !origin || [req.headers.host, req.headers['x-forwarded-host']].includes(new URL(origin).host); } catch { return false; } };
const wss = new WebSocketServer({ server: servidor, path: '/ws', maxPayload: 8192, verifyClient: daqui });
function mandar(ws, texto) {
  if (ws.readyState !== 1) return;
  if (ws.bufferedAmount > MAX_FILA) ws.terminate(); else ws.send(texto);
}

// De quem é a conexão. No Render o último IP de x-forwarded-for é o do próprio proxy (todo mundo pareceria a mesma pessoa);
// quem vale lá é cf-connecting-ip, que a Cloudflare na frente dele sempre reescreve. Em outra hospedagem esse cabeçalho pode ser mentira.
const NO_RENDER = !!process.env.RENDER;
function ipDe(req) {
  const ip = (NO_RENDER && String(req.headers['cf-connecting-ip'] || '').trim()) || String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.socket.remoteAddress || '?';
  if (!ip.includes(':') || ip.includes('.')) return ip.replace(/^::ffff:/, '');
  const [a, b] = ip.split('::'), e = a ? a.split(':') : [], d = b ? b.split(':') : [];     // em IPv6 cada casa tem um bloco /64 inteiro
  return [...e, ...(b === undefined ? [] : Array(Math.max(0, 8 - e.length - d.length)).fill('0')), ...d].slice(0, 4).join(':');
}
const janela = lista => { const corte = Date.now() - JANELA_IP; while (lista.length && lista[0] < corte) lista.shift(); return lista; };

wss.on('connection', (ws, req) => {
  const nome = (new URL(req.url, 'http://x').searchParams.get('turma') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32);
  ws.on('error', () => {});
  if (!nome) { ws.close(4000, 'sem sala'); return; }
  const ip = ipDe(req), agora = Date.now();
  const reg = porIp.get(ip) || { abertas: 0, entradas: [], novas: [] };
  porIp.set(ip, reg);
  const sala_nova = !turmas.has(nome);
  if (reg.abertas >= MAX_ABERTAS_IP || janela(reg.entradas).length >= MAX_ENTRADAS_IP || (sala_nova && janela(reg.novas).length >= MAX_SALAS_NOVAS_IP)) {
    ws.close(4003, 'muitas tentativas'); return;
  }
  reg.abertas++; reg.entradas.push(agora); if (sala_nova) reg.novas.push(agora);
  ws.on('close', () => { reg.abertas--; });
  if (wss.clients.size > MAX_CONEXOES || (sala_nova && turmas.size >= MAX_TURMAS)) { ws.close(4001, 'cheio'); return; }
  if (!turmas.has(nome)) turmas.set(nome, Object.assign(new Map(), { diario: [], vazia: 0 }));
  const turma = turmas.get(nome);
  if (turma.size >= MAX_POR_TURMA) { ws.close(4001, 'cheio'); return; }

  const id = crypto.randomBytes(6).toString('hex');
  const eu = { ws, estado: {} };
  const avisar = o => { const t = JSON.stringify(o); for (const [i, p] of turma) if (i !== id) mandar(p.ws, t); };
  turma.vazia = 0;
  ws.send(JSON.stringify({ agora: Date.now(), diario: turma.diario, eu: id, todos: Object.fromEntries([...turma].map(([i, p]) => [i, p.estado])) }));
  turma.set(id, eu);
  ws.vivo = true;

  let creditos = 120, bytes = MAX_BYTES * 2, ultimo = Date.now();
  ws.on('pong', () => { ws.vivo = true; });
  ws.on('message', bruto => { try { receber(bruto); } catch {} });   // recado estragado não pode derrubar o servidor
  function receber(bruto) {
    const agora = Date.now();
    creditos = Math.min(120, creditos + (agora - ultimo) * 0.08); bytes = Math.min(MAX_BYTES * 2, bytes + (agora - ultimo) * MAX_BYTES / 1000); ultimo = agora;
    if (creditos < 1 || bytes < bruto.length) return;
    creditos--; bytes -= bruto.length;
    const m = JSON.parse(bruto);
    if (!m || typeof m !== 'object') return;
    if ('jogo' in m) {                                     // recado de jogo: só pra quem está na mesma sala
      const sala = eu.estado.j?.r; if (!sala) return;
      const t = JSON.stringify({ jogo: m.jogo, de: id });
      for (const [i, p] of turma) if (i !== id && p.estado.j?.r === sala && (!Array.isArray(m.para) || m.para.includes(i))) mandar(p.ws, t);
      return;
    }
    const c = {};
    for (const k of Object.keys(m)) if (CAMPOS.has(k)) c[k] = m[k];
    const novo = { ...eu.estado, ...c };
    for (const k in novo) if (novo[k] === null) delete novo[k];
    if (JSON.stringify(novo).length > 2048) return;
    const n = typeof novo.n === 'string' && novo.n.slice(0, 14);
    if (n && !eu.estado.n) anotar(turma.diario, { k: 'e', n, t: agora });
    const r = c.u && resultado(c.u, n, agora); if (r) anotar(turma.diario, r);
    eu.estado = novo;
    avisar({ id, c });
  }
  ws.on('close', () => {
    turma.delete(id);
    avisar({ saiu: id });
    const n = typeof eu.estado.n === 'string' && eu.estado.n.slice(0, 14);
    if (n && ![...turma.values()].some(p => p.estado.n === n)) anotar(turma.diario, { k: 's', n, t: Date.now() });
    if (turma.size) return;
    if (turma.diario.some(e => e.k === 'r')) turma.vazia = Date.now(); else turmas.delete(nome);
  });
});

setInterval(() => {
  for (const [nome, t] of turmas) if (!t.size && t.vazia && Date.now() - t.vazia > GUARDA) turmas.delete(nome);
  for (const [ip, r] of porIp) if (!r.abertas && !janela(r.entradas).length && !janela(r.novas).length) porIp.delete(ip);
  for (const ws of wss.clients) { if (!ws.vivo) { ws.terminate(); continue; } ws.vivo = false; ws.ping(); }
}, 25000);
servidor.listen(PORTA, () => console.log(`Recreio Games em http://localhost:${PORTA}`));
