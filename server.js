// Serve a pasta public e repassa o estado de cada pessoa pra quem está na mesma sala (aqui, turma).
// Também leva recados entre quem está na mesma partida, sem olhar o que tem dentro.
// Guarda também o diário da sala (entradas, saídas e resultados), que é de onde sai o placar.
// Nada vai pra disco: quando a última pessoa sai, a turma some. Se já teve partida, o placar espera meia hora.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { anotar, resultado } = require('./public/diario.js');

const PORTA = process.env.PORT || 3000;
const MAX_POR_TURMA = 60;
const GUARDA = 30 * 60000;
const CAMPOS = new Set(['n', 'c', 'h', 'x', 'y', 'e', 'm', 'j', 's', 'b', 'bt', 'sb', 'u']);
const PUBLICO = path.join(__dirname, 'public');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg' };

const servidor = http.createServer((req, res) => {
  let rota;
  try { rota = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (rota.endsWith('/')) rota += 'index.html';
  const arquivo = path.join(PUBLICO, rota);
  if (!arquivo.startsWith(PUBLICO + path.sep) || rota.includes('\0')) { res.writeHead(404).end(); return; }
  fs.readFile(arquivo, (erro, dados) => {
    if (erro) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Não achei essa página.'); return; }
    res.writeHead(200, { 'content-type': TIPOS[path.extname(arquivo)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(dados);
  });
});

const turmas = new Map(); // nome -> Map<id, { ws, estado }>, com .diario e .vazia (hora em que a última pessoa saiu)
const wss = new WebSocketServer({ server: servidor, path: '/ws', maxPayload: 8192 });

wss.on('connection', (ws, req) => {
  const nome = (new URL(req.url, 'http://x').searchParams.get('turma') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32);
  if (!nome) { ws.close(4000, 'sem sala'); return; }
  if (!turmas.has(nome)) turmas.set(nome, Object.assign(new Map(), { diario: [], vazia: 0 }));
  const turma = turmas.get(nome);
  if (turma.size >= MAX_POR_TURMA) { ws.close(4001, 'cheio'); return; }

  const id = crypto.randomBytes(6).toString('hex');
  const eu = { ws, estado: {} };
  const avisar = o => { const t = JSON.stringify(o); for (const [i, p] of turma) if (i !== id && p.ws.readyState === 1) p.ws.send(t); };
  turma.vazia = 0;
  ws.send(JSON.stringify({ agora: Date.now(), diario: turma.diario, eu: id, todos: Object.fromEntries([...turma].map(([i, p]) => [i, p.estado])) }));
  turma.set(id, eu);
  ws.vivo = true;

  let creditos = 120, ultimo = Date.now();
  ws.on('pong', () => { ws.vivo = true; });
  ws.on('error', () => {});
  ws.on('message', bruto => {
    const agora = Date.now();
    creditos = Math.min(120, creditos + (agora - ultimo) * 0.08); ultimo = agora;
    if (creditos < 1) return;
    creditos--;
    let m; try { m = JSON.parse(bruto); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if ('jogo' in m) {                                     // recado de jogo: só pra quem está na mesma sala
      const sala = eu.estado.j?.r; if (!sala) return;
      const t = JSON.stringify({ jogo: m.jogo, de: id });
      for (const [i, p] of turma) if (i !== id && p.estado.j?.r === sala && (!Array.isArray(m.para) || m.para.includes(i)) && p.ws.readyState === 1) p.ws.send(t);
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
  });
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
  for (const ws of wss.clients) { if (!ws.vivo) { ws.terminate(); continue; } ws.vivo = false; ws.ping(); }
}, 25000);
servidor.listen(PORTA, () => console.log(`Recreio em http://localhost:${PORTA}`));
