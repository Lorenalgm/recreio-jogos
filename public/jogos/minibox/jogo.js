import * as T from 'three'
import { PRODUTOS, MOVEIS, MELHORIAS, FREGUESES, NOMES, CORES, EVENTOS, CAIXAS, DEPOSITO, QUADRO, GATO, PONTO, PASSOU, FUNDO, movel, criarMapa, andar } from './loja.js'
import { DUR, F, abrirFregues } from './regras.js'
import { criarCena } from './cena.js'
import { criarBoneco } from '../gincana/boneco.js'
import { criarCaixa } from './caixa.js'
import { sala, conduz, mandar, agir, avisar, curto, doZero, NOME, COR, CHAPEU, COM_GENTE, aoVirar } from './sala.js'
import * as Som from './som.js'
const $ = (id) => document.getElementById(id), agora = () => performance.now(), lim = (v, a, b) => Math.max(a, Math.min(b, v)), reais = (v) => 'R$ ' + Math.round(v).toLocaleString($local)
try { await Promise.all([document.fonts.load('90px Knewave', 'Farinha é só ç'), document.fonts.load('90px "Bagel Fat One"', 'R$ 0')]) } catch {}
const cen = criarCena($('c')), ICO = cen.icones.map((c) => c.toDataURL())

/* ---------- gente ---------- */
const corpo = (x, z) => ({ x, z, a: 0, s: -z, y: 0, vx: 0, vs: 0, ang: 0, chao: true, tonto: 0, peixe: 0, morto: 0, f: 0 })
const eu = { ...corpo(7.5, 7), a: Math.PI * 0.88, cam: [], leva: -1, caixa: -1 }, outras = new Map(), fregueses = new Map(), sobra = new Map(); let ajudante = null
const CAIXA3D = cen.caixa
// o que vai em cima da cabeça: uma pilha que balança
function criarPilha(b, base) {
  const g = new T.Group(); cen.cena.add(g); let sig = ''; const pecas = []
  return { g, por(lista, caixote) { const s = lista + '|' + caixote; if (s === sig) return; const cresce = s.length > sig.length; sig = s; while (g.children.length) g.remove(g.children[0]); pecas.length = 0
      if (caixote) { const c = new T.Mesh(CAIXA3D, cen.mat); c.castShadow = true; g.add(c); pecas.push(c); for (const [i, x] of [-0.16, 0.16].entries()) { const m = new T.Mesh(cen.formas[lista[0]], cen.brilho); m.position.set(x, 0.24 + i * 0.03, 0); m.scale.setScalar(0.86); c.add(m) } }
      else lista.forEach((e) => { const m = new T.Mesh(cen.formas[e], cen.brilho); m.castShadow = true; m.scale.setScalar(0.94); g.add(m); pecas.push(m) }); if (cresce && pecas.length) pecas.at(-1).userData.p = 1 },
    mover(p, t, dt, k = 1) { g.visible = pecas.length > 0; if (!g.visible) return; const v = Math.min(4.5, Math.hypot(p.vx, p.vs)); g.position.set(p.x, (base + Math.abs(Math.sin(t * 9)) * 0.05 * Math.min(1, v / 3)) * k, p.z); g.rotation.y = -p.a; g.scale.setScalar(k); let y = 0; pecas.forEach((m, i) => { m.userData.p = Math.max(0, (m.userData.p || 0) - dt * 4); const w = Math.sin(t * 8 + i * 0.6) * 0.025 * (i + 1) * Math.min(1, v / 2); m.position.set(w, y + m.userData.p * 0.5, v * 0.014 * i); m.rotation.z = w; m.rotation.y = i * 1.9 * (pecas.length > 1 ? 1 : 0); y += 0.4 }) },
    tirar() { cen.cena.remove(g) } }
}
const TOPO = [1.63, 1.62, 1.7, 1.98, 1.84, 2.14, 1.85, 2.04, 1.84, 2.3, 1.85, 1.68, 2.34, 1.82, 1.85, 1.64, 2.1, 2.16], ALTO = (ch) => TOPO[ch] || 1.63   // o topo de cada chapéu
function vestir(p, nome, cor, ch, sou) { p.b?.tirar(); p.pilha?.tirar(); p.b = criarBoneco(cen.cena, { nome, cor, chapeu: ch, eu: sou }); p.pilha = criarPilha(p.b, ALTO(ch)); p.nome = nome; p.alto = ALTO(ch) }
eu.b = null; vestir(eu, NOME, COR, CHAPEU, true)
function pegarFregues(c) {   // fregueses iguais reaproveitam o boneco
  const k = c.cor + '-' + c.ch, l = sobra.get(k), p = l?.pop() || {}; Object.assign(p, corpo(c.x, c.z), { k, a: c.a, mini: c.mini }); if (!p.b) { vestir(p, '', CORES[c.cor], c.ch); p.b.tag.remove() } else { p.b.g.visible = true; p.pilha.g.visible = true } p.b.g.scale.setScalar(c.mini ? 0.74 : 1); return p
}
function devolver(p) { p.b.g.position.y = -90; p.b.g.visible = false; p.pilha.por([], false); p.pilha.g.visible = false; if (!sobra.has(p.k)) sobra.set(p.k, []); sobra.get(p.k).push(p) }
// retratos do álbum, tirados uma vez, com o próprio boneco
const FOTOS = (() => {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true }), c = new T.Scene(), k = new T.PerspectiveCamera(24, 1, 0.1, 30), l = []; r.toneMapping = T.NoToneMapping; r.setSize(208, 208); c.add(new T.HemisphereLight('#ffffff', '#ffd9b0', 2.4)); const d = new T.DirectionalLight('#fff', 2.4); d.position.set(3, 5, 6); c.add(d); k.position.set(1.4, 1.7, 5.6); k.lookAt(0, 0.98, 0)
  try { for (const f of FREGUESES) { const b = criarBoneco(c, { nome: '', cor: CORES[f.cor], chapeu: f.ch }), p = { ...corpo(0, 0), ang: Math.PI }; b.tag.remove(); for (let i = 0; i < 24; i++) b.mover(p, 0.05, 0.5 + i * 0.05); r.render(c, k); l.push(r.domElement.toDataURL()); b.tirar() } } catch {} r.dispose(); r.forceContextLoss(); return l
})()

/* ---------- o estado que chega de quem conduz ---------- */
let E = null, chegou = 0, mapa = criarMapa(new Set([0, 1, 2])), mapaSig = '', ultimoFx = -1, faseAntes = '', diaVisto = 0, alvoDin = 0, mostraDin = 0
const abertos = () => PRODUTOS.map((_, e) => e).filter((e) => E?.est[e]), cap = () => 6 + 3 * (E.tem.prat || 0), hora = () => E.t + (E.fase === 'dia' ? Math.min(0.4, (agora() - chegou) / 1000) : 0)
sala.aoRetrato = (r) => {
  const novo = !E; E = { ...r, cl: r.cl.map(abrirFregues) }; chegou = agora()
  const a = abertos(), sig = a + '|' + (E.tem.cx2 || 0); if (sig !== mapaSig) { mapaSig = sig; const s = new Set(a); s.cx2 = E.tem.cx2 > 0; mapa = criarMapa(s) }
  cen.montar(E.tem, a, curto(E.dono, 14)); if (novo) { ultimoFx = E.n; mostraDin = E.hoje }
  if (E.fase !== faseAntes) { const de = faseAntes; faseAntes = E.fase; mudouFase(de) }
  for (const f of E.fx) if (f[0] > ultimoFx) { ultimoFx = f[0]; try { mostrar(f[1], f[2], f[3], f[4]) } catch (e) { console.error(e) } }
  if (E.fase === 'fim') desenharLoja()
}
function mudouFase(de) {
  const dia = E.fase === 'dia'; $('topo').hidden = $('hora').hidden = !dia; document.body.classList.toggle('dia', dia); $('espera').hidden = E.fase !== 'espera'; fila = []; passos = []; eu.leva = -1; if (!dia) sairDoCaixa()
  if (dia) { if (E.t < 2) cen.atracar(); $('fim').hidden = $('album').hidden = true; alvoDin = E.hoje; mostraDin = E.hoje; cx.zerar(); if (de && de !== 'dia') { Som.efeito('abre'); faixa($t`Dia ${E.dia}`, E.dia === 1 ? $t('Abre a porta que o freguês já vem.') : $t`Meta de hoje: ${reais(E.meta)}`) } }
  if (E.fase === 'fim') { Som.efeito('fecha'); fechamento() }
  if (E.fase === 'espera') textoEspera()
}
function textoEspera() {
  if (E?.fase !== 'espera') return; $('abrir').hidden = false; const l = [...outras.values()].map((o) => o.nome).filter((n) => n !== '…')
  $('texto').textContent = l.length ? $t`Com você na loja: ${l.join(', ')}. Dividam: um no caixa, outro na prateleira.` : E.dia > 1 || E.din ? $t`Sua loja está no dia ${E.dia}, com ${reais(E.din)} no cofre.` : $t('Toque nas coisas pra andar e trabalhar. Reponha, bata o açaí e não deixe a fila cansar.')
  $('zero').hidden = !(conduz() && (E.dia > 1 || E.din))
}

/* ---------- avisos e números que sobem ---------- */
let cartaoT
function faixa(a, b) { const f = $('faixa'); f.children[0].textContent = a; f.children[1].textContent = b || ''; f.classList.remove('v'); void f.offsetWidth; f.classList.add('v') }
function cartao(img, a, b) { const c = $('cartao'); c.children[0].src = img; c.children[1].textContent = a; c.children[2].textContent = b; c.classList.add('v'); clearTimeout(cartaoT); cartaoT = setTimeout(() => c.classList.remove('v'), 4200) }
function voar(txt, x, y, z, cls = '') { const [px, py] = cen.projetar(x, y, z), e = document.createElement('div'), d = document.createElement('div'); e.textContent = txt; e.className = 'voa ' + cls; d.style.transform = `translate(${lim(px, 60, innerWidth - 60)}px,${lim(py, 30, innerHeight - 30)}px) translate(-50%,-50%)`; d.append(e); $('soltos').append(d); setTimeout(() => d.remove(), 1200) }
const bater = (e) => { e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate') }
const PO = ['#ffffff', '#fff0d2', '#e6d3bd']
function mostrar(k, x, z, v) {
  const perto = Math.hypot(x - eu.x, z - eu.z) < 7
  if (k === 'pago') { cen.moedas(x, 1.3, z - 0.4, Math.min(16, 4 + Math.round(v / 6))); voar('+' + reais(v), x, 2.5, z, 'din'); alvoDin = E.hoje; bater($('din')); Som.efeito('dinheiro', E.comb); cen.pulsarCaixa(x < 7 ? 1 : 0); if (v > 45) { cen.socar(1); cen.solta(x, 1.6, z, 26, ['#ffce2e', '#e2453b', '#ffffff', '#2467bb'], 6, 0.1, 10, 1) } }
  if (k === 'estrela') { Som.efeito('estrela'); faixa(v === 1 ? $t('Meta batida!') : v === 2 ? $t('Duas estrelas!') : $t('Três estrelas!'), v === 3 ? $t('Dia histórico no bairro.') : $t('Ainda dá pra mais.')); cen.solta(7.5, 3, 6, 60, ['#ffce2e', '#e2453b', '#2467bb', '#ffffff', '#2f9e5b'], 9, 0.12, 9, 1.5) }
  if (k === 'repos') { cen.pulsar(v); cen.solta(x, 0.9, z, 9, PO, 2.4, 0.12, 3, 0.6); if (perto) Som.efeito('repor') }
  if (k === 'pegou' && perto) Som.efeito('pega')
  if (k === 'triste') { voar($t('Desistiu'), x, 2.4, z, 'mal'); Som.efeito('triste') } if (k === 'perdeu') bater($('serie'))
  if (k === 'ligou') { cen.pulsar(v); Som.efeito('liga') } if (k === 'pronto') Som.efeito('pronto')
  if (k === 'ponto') { const m = cen.moveis.get(v); cen.pulsar(v); voar($t('No ponto! +3'), x, 2.9, z, 'bom'); Som.efeito('ponto'); cen.socar(0.6); if (m) cen.solta(m.ficha.x, 1.9, m.ficha.z, 20, v === 3 ? ['#57194f', '#a24c93', '#ffffff'] : ['#ffce2e', '#f3bf6e', '#ffffff'], 4.4, 0.11) }
  if (k === 'tirou') { cen.pulsar(v); voar($t('Quase passou'), x, 2.9, z); Som.efeito('repor') } if (k === 'passou') { voar(v === 3 ? $t('Azedou!') : $t('Queimou!'), x, 2.9, z, 'mal'); Som.efeito('passou') }
  if (k === 'limpo') { cen.solta(x, 0.3, z, 14, ['#ffffff', '#c9f2ff', '#8fe0ff'], 2.6, 0.12, 1, 0.8); if (perto) Som.efeito('limpa') }
  if (k === 'caiu') { const p = fregueses.get(v); if (p) p.tonto = 1; voar($t('Opa!'), x, 2.2, z, 'mal'); Som.efeito('cai') }
  if (k === 'evento') { const n = Object.keys(EVENTOS)[v]; faixa(EVENTOS[n].nome, EVENTOS[n].desc); Som.efeito('evento'); if (n === 'toro') { Som.efeito('trovao'); cen.tremer(0.35) } if (n === 'luz') Som.efeito('apaga') }
  if (k === 'voltou') { Som.efeito('acende'); voar($t('A luz voltou!'), 0.6, 2.8, 8.9, 'bom') }
  if (k === 'novo') { cartao(FOTOS[v], FREGUESES[v].nome, FREGUESES[v].desc); Som.efeito('novo') } if (k === 'chegou') { cartao(FOTOS[v], FREGUESES[v].nome, $t('Voltou! Capricha.')); Som.efeito('sino') }
  if (k === 'anotou') { voar($t`Fiado: ${reais(v)}`, x, 2.5, z); Som.efeito('risca') } if (k === 'naofiado') voar($t('Deixa pra lá'), x, 2.5, z)
  if (k === 'fiadopago') voar($t`${NOMES[x]} pagou o fiado`, 7.5, 2.4, FUNDO, 'bom'); if (k === 'calote') voar($t`${NOMES[x]} sumiu com ${reais(v)}`, 7.5, 2.4, FUNDO, 'mal')
  if (k === 'multa') voar($t('Chão sujo! Não pagou.'), x, 3, z, 'mal'); if (k === 'premio') voar($t('Chão limpo: +R$ 45'), x, 3, z, 'bom'); if (k === 'fama') faixa($t('A loja bombou!'), $t('A blogueira postou. Vem gente.'))
  if (k === 'gato') { cen.solta(0.95, 1.5, 0.7, 12, ['#ff5f8a', '#ff9ab8'], 1.6, 0.1, -1.5, 1.2); voar($t('Prrr! Fila mais calma'), 1.4, 2.4, 0.8, 'bom'); Som.efeito('gato') }
  if (k === 'comprou') { Som.efeito('compra'); cen.solta(7, 2.5, 5, 40, ['#ffce2e', '#e2453b', '#2467bb', '#ffffff'], 8, 0.12, 9, 1.3) }
}

/* ---------- tocar, andar e trabalhar ---------- */
let fila = [], passos = [], faz = null, espera = 0
const centro = (r) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], maisPerto = (l) => l.slice().sort((a, b) => Math.hypot(a[0] - eu.x, a[1] - eu.z) - Math.hypot(b[0] - eu.x, b[1] - eu.z))[0]
function lugares() {
  const l = MOVEIS.filter((m) => E.est[m.e]).map((m) => ({ id: 'e' + m.e, e: m.e, r: m.r, alt: m.alt, ac: m.ac, topo: cen.moveis.get(m.e)?.ficha.y }))
  l.push({ id: 'dep', ...DEPOSITO }, { id: 'cx0', cx: 0, ...CAIXAS[0], r: [11.1, 6.5, 13.7, 8.3] }, { id: 'gato', ...GATO, y0: 0.4 }, { id: 'luz', ...QUADRO, y0: 1.1 }); if (E.tem.cx2) l.push({ id: 'cx1', cx: 1, ...CAIXAS[1], r: [2.5, 6.8, 5.1, 8.6] })
  for (const [i, x, z] of E.poc) l.push({ id: 'p' + i, p: i, r: [x - 0.65, z - 0.6, x + 0.65, z + 0.6], alt: 0.12, ac: [[x, z + 0.1]] }); return l
}
const lugar = (id) => lugares().find((l) => l.id === id)
const ir = (x, z) => { eu.cam = mapa.caminho(eu.x, eu.z, x, z) }
function sairDoCaixa() { if (eu.caixa >= 0) { eu.caixa = -1; agir({ a: 'cx', i: -1 }) } $('painel').hidden = true; $('caderno').hidden = true }
function largarTudo() { fila = []; passos = []; faz = null; espera = 0; eu.cam = [] }
function pedir(l) {
  if (!E || E.fase !== 'dia' || !l) return; if (l.cx === eu.caixa && eu.caixa >= 0) return
  if (fila.includes(l.id) && fila.length) return; if (fila.length > 4) fila.length = 4; if (!passos.length && !faz) fila = []
  cen.pulsar(l.e); Som.efeito('toque'); fila.push(l.id); if (fila.length === 1) comecar()
}
function comecar() {
  const l = fila.length ? lugar(fila[0]) : null; faz = null; passos = []; if (!l) { if (fila.length) { fila.shift(); comecar() } return } if (eu.caixa >= 0 && l.cx !== eu.caixa) sairDoCaixa()
  const [mx, mz] = centro(l.r), a = maisPerto(l.ac), ate = (p) => passos.push({ go: p }), fazer = (t, fn, foco = [mx, mz]) => passos.push({ t, fn, foco })
  if (l.e !== undefined && !PRODUTOS[l.e].maq) {
    if (E.est[l.e].n >= cap()) { voar($t('Tá cheia'), mx, l.alt + 0.4, mz); Som.efeito('cheio'); return proxima() }
    if (eu.leva !== l.e) buscar(l.e, ate, fazer); ate(a); fazer(0.16, () => { agir({ a: 'repor', e: l.e }); eu.leva = -1; eu.b.pulso(0.7) })
  } else if (l.e !== undefined) { ate(a); fazer(0.12, () => { const q = E.est[l.e]; if (q.m === 1) { voar(l.e === 5 ? $t('Ainda assando') : $t('Ainda batendo'), mx, 2.9, mz); Som.efeito('cheio') } else if (q.m === 0 && q.n >= cap()) { voar($t('Tá cheia'), mx, 2.9, mz); Som.efeito('cheio') } else { agir({ a: 'maq', e: l.e }); eu.b.pulso(0.7) } }) }
  else if (l.id === 'dep') { const v = abertos().filter((e) => !PRODUTOS[e].maq).sort((p, q) => E.est[p].n - E.est[q].n)[0]; if (E.est[v].n >= cap()) { voar($t('Tudo cheio'), mx, 2.8, mz); return proxima() } fila[0] = 'e' + v; return comecar() }
  else if (l.cx !== undefined) { if (E.cxs[l.cx] && E.cxs[l.cx] !== sala.eu) { voar($t('Já tem gente aí'), mx, 2.4, mz); Som.efeito('cheio'); return proxima() } ate(l.ac[0]); fazer(0, () => { eu.caixa = l.cx; agir({ a: 'cx', i: l.cx }); $('painel').hidden = false; cx.medir() }) }
  else if (l.p !== undefined) { ate(a); fazer(0.55, () => { agir({ a: 'limpa', p: l.p }) }); passos.at(-1).esfrega = 1 }
  else if (l.id === 'luz') { ate(a); if (E.ev?.k === 'luz') fazer(1, () => { agir({ a: 'luz' }); eu.b.pulso(1.3) }) }
  else if (l.id === 'gato') { ate(a); fazer(0.4, () => { if (E.carinho <= -20) agir({ a: 'gato' }); else voar($t('Zzz'), 1, 1.9, 0.6) }) }
}
function buscar(e, ate, fazer) { ate(DEPOSITO.ac[0]); fazer(0.2, () => { eu.leva = e; Som.efeito('pega'); eu.b.pulso(0.7); cen.solta(13.9, 0.8, 1.6, 6, PO, 1.8, 0.1, 2) }, [14, 0.8]) }
function proxima() { passos = []; faz = null; fila.shift(); if (fila.length) comecar() }
const teclas = new Set(), MAPA = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 't', KeyS: 't', ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd' }
const noCaixa = () => eu.caixa >= 0 && !$('painel').hidden
addEventListener('keydown', (e) => {
  Som.ligar(); if (MAPA[e.code]) { teclas.add(MAPA[e.code]); e.preventDefault(); return } if (e.target.closest?.('button')) return
  if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); if (e.repeat || !E) return; if (noCaixa()) { cx.tocar(); return } let m = null, md = 2.3; for (const l of lugares()) for (const a of l.ac) { const d = Math.hypot(a[0] - eu.x, a[1] - eu.z); if (d < md) { md = d; m = l } } if (m) pedir(m) }
})
addEventListener('keyup', (e) => teclas.delete(MAPA[e.code])); addEventListener('blur', () => teclas.clear()); aoVirar(() => teclas.clear())
$('c').addEventListener('pointerdown', (e) => {
  e.preventDefault(); Som.ligar(); focus(); if (!E) return; const o = cen.apontar(e.clientX, e.clientY, E.fase === 'dia' ? lugares() : []); if (!o) return
  if (o.chao) { const c = mapa.caminho(eu.x, eu.z, ...o.chao); if (!c.length) return; largarTudo(); sairDoCaixa(); eu.cam = c; const [x, z] = c.at(-1); cen.marcar(x, z) } else { const [x, z] = maisPerto(o.ac); cen.marcar(x, z); pedir(o) }
})
function passoEu(dt) {
  const v = 4.5 * (1 + 0.16 * (E?.tem.pressa || 0)), x0 = eu.x, z0 = eu.z; eu.tonto = Math.max(0, eu.tonto - dt)
  let dx = (teclas.has('d') ? 1 : 0) - (teclas.has('e') ? 1 : 0), dz = (teclas.has('t') ? 1 : 0) - (teclas.has('f') ? 1 : 0)
  if (eu.tonto <= 0 && (dx || dz)) { // na tela, pra cima é pro fundo da loja; a câmera é torta, então gira junto
    if (passos.length || fila.length || eu.cam.length) largarTudo(); sairDoCaixa(); const g = 0.5, X = dx * Math.cos(g) + dz * Math.sin(g), Z = dz * Math.cos(g) - dx * Math.sin(g), l = Math.hypot(X, Z), px = X / l * v * dt, pz = Z / l * v * dt; if (mapa.pode(eu.x + px, eu.z)) eu.x += px; if (mapa.pode(eu.x, eu.z + pz)) eu.z += pz; eu.a = Math.atan2(X, -Z)
  } else if (eu.tonto <= 0) {
    if (passos.length) { const p = passos[0]; if (p.go) { if (!p.ini) { p.ini = 1; ir(...p.go) } if (andar(eu, v * dt)) passos.shift() } else { if (!p.ini) { p.ini = 1; espera = p.t } const [fx, fz] = p.foco; if (Math.hypot(fx - eu.x, fz - eu.z) > 0.2) eu.a = Math.atan2(fx - eu.x, -(fz - eu.z)); if (p.esfrega) { eu.a += Math.sin(agora() / 45) * 0.7; if (Math.random() < dt * 22) cen.solta(eu.x, 0.15, eu.z, 1, ['#ffffff', '#c9f2ff'], 1.4, 0.1, 1, 0.5) } espera -= dt; if (espera <= 0) { passos.shift(); p.fn(); if (!passos.length) proxima() } } } else andar(eu, v * dt)
    if (eu.caixa >= 0) eu.a = Math.PI
  }
  if (E?.fase === 'dia' && !passos.some((p) => p.esfrega) && Math.hypot(eu.x - x0, eu.z - z0) > 0.01 && eu.tonto <= 0 && !(eu.imune > agora())) { const q = E.poc.find((p) => Math.hypot(p[1] - eu.x, p[2] - eu.z) < 0.42 && !fila.includes('p' + p[0])); if (q) { eu.tonto = 0.85; eu.imune = agora() + 2600; Som.efeito('cai'); cen.tremer(0.18); voar($t('Escorregou!'), eu.x, 2.2, eu.z, 'mal'); cen.solta(eu.x, 0.2, eu.z, 12, ['#ffffff', '#8fd8f5'], 3, 0.1) } }
  mexer(eu, x0, z0, dt); eu.ang = eu.a
}
function mexer(p, x0, z0, dt) { const k = Math.min(1, dt * 16), c = (v) => lim(v / dt, -6, 6); p.vx += (c(p.x - x0) - p.vx) * k; p.vs += (-c(p.z - z0) - p.vs) * k; p.s = -p.z }
function seguir(p, tx, tz, ta, dt, r = 9) { const x0 = p.x, z0 = p.z, k = 1 - Math.exp(-dt * r); if (Math.hypot(tx - p.x, tz - p.z) > 5) { p.x = tx; p.z = tz } p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; p.a = ta; p.ang = ta; mexer(p, p.x === tx ? p.x : x0, p.z === tz ? p.z : z0, dt) }

/* ---------- caixa ---------- */
const cx = criarCaixa($('painel').querySelector('canvas'), { icones: cen.icones, aoPassar(c, q, n, total) { agir({ a: 'passa', c, q }); eu.b.pulso(q ? 0.8 : 0.93); cen.pulsarCaixa(eu.caixa); if (q === 2) { bater($('visor')); cen.socar(0.25) } void n; void total } })
$('painel').addEventListener('pointerdown', (e) => { e.preventDefault(); Som.ligar(); cx.tocar() })
let pagando = null; $('fia').onclick = () => { if (pagando) agir({ a: 'fiado', c: pagando.i, sim: 1 }) }; $('nfia').onclick = () => { if (pagando) agir({ a: 'fiado', c: pagando.i, sim: 0 }) }
function painel(dt) {
  if (eu.caixa < 0 || !E) return; pagando = E.cl.find((c) => c.cx === eu.caixa && (c.f === F.PAGA || c.f === F.FIADO)) || null; const fi = pagando?.f === F.FIADO; $('caderno').hidden = !fi; $('painel').hidden = fi
  if (fi) { const v = pagando.m.reduce((s, e) => s + PRODUTOS[e].preco, 0), s = $t`${NOMES[pagando.nm]} esqueceu a carteira. São ${reais(v)}. Se anotar, volta amanhã com juros. Ou some.`; if ($('caderno').firstChild.textContent !== s) $('caderno').firstChild.textContent = s; return }
  cx.quadro(dt, pagando, false); const s = pagando ? reais(pagando.m.slice(0, pagando.s).reduce((s, e) => s + PRODUTOS[e].preco, 0)) : $t('Livre'); if ($('visor').textContent !== s) $('visor').textContent = s
}

/* ---------- balões em cima da cena ---------- */
const baloes = new Map(); let vistos = new Set()
function balao(k, cls, x, y, z, monta, muda) { let e = baloes.get(k); if (!e) { e = document.createElement('div'); $('tags').append(e); baloes.set(k, e) } if (e.dataset.c !== cls) { e.dataset.c = cls; const d = document.createElement('div'); d.className = cls; monta?.(d); e.replaceChildren(d) } muda?.(e.firstChild); const [px, py] = cen.projetar(x, y, z); e.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`; vistos.add(k) }
const foto = (e) => (d) => { const i = new Image(); i.src = ICO[e]; i.alt = ''; d.append(i) }, calor = (p) => `hsl(${lim(p, 0, 1) * 130},62%,43%)`
function desenharBaloes() {
  vistos = new Set(); if (E && E.fase === 'dia') {
    for (const c of E.cl) { const p = fregueses.get(c.i); if (!p) continue; const y = (p.alto + (c.m.length ? 0.4 * c.m.length : 0) + 0.25) * (c.mini ? 0.74 : 1)
      if (c.ped) balao('c' + c.i, 'pede' + (c.p < 0.45 ? ' grita' : '') + ' q' + c.l[0], p.x, y, p.z, foto(c.l[0]), (d) => { d.style.setProperty('--p', c.p); d.style.setProperty('--cor', calor(c.p)) })
      else if ((c.f === F.FILA || c.f === F.PAGA) && c.p < 0.62) balao('c' + c.i, 'pede mini' + (c.p < 0.3 ? ' grita' : ''), p.x, y, p.z, (d) => { d.append(document.createElement('b')) }, (d) => { d.style.setProperty('--p', c.p); d.style.setProperty('--cor', calor(c.p)); d.firstChild.textContent = c.p < 0.3 ? '!' : '…' })
      else if (c.k >= 0 && c.f !== F.SAI) balao('c' + c.i, 'vip', p.x, y, p.z, (d) => { d.textContent = FREGUESES[c.k].nome }) }
    for (const e of abertos()) { const q = E.est[e], m = cen.moveis.get(e); if (!m) continue; const { x, y, z } = m.ficha, P = PRODUTOS[e]
      if (q.m === 1) balao('e' + e, 'maq', x, y, z, foto(e), (d) => d.style.setProperty('--p', (q.t + (agora() - chegou) / 1000) / (P.maq * (E.tem.turbo ? 0.65 : 1)))); else if (q.m === 2) balao('e' + e, q.t < PONTO ? 'maq ok' : 'maq', x, y, z, foto(e), (d) => d.style.setProperty('--p', 1 - q.t / PASSOU)); else if (q.m === 3) balao('e' + e, 'maq ruim', x, y, z, foto(e))
      else if (q.n < 2) balao('e' + e, 'falta' + (q.n ? ' pouco' : ''), x, y, z, (d) => { foto(e)(d); d.append(q.n ? '1' : '0') }) }
    fila.forEach((id, i) => { const l = lugar(id); if (l && (i || passos.length)) { const [x, z] = centro(l.r); balao('f' + i, 'vez', x, l.alt * 0.5, z + 0.4, null, (d) => { d.textContent = i + 1 }) } })
    const s = ensino(); if (s) { const l = lugar(s); if (l) { const [x, z] = centro(l.r); balao('seta', 'seta', x, (l.topo || l.alt + 0.5) + (l.e !== undefined ? 0.75 : 0.1), z) } }
  }
  for (const [k, e] of baloes) if (!vistos.has(k)) { e.remove(); baloes.delete(k) }
}
// nos dois primeiros dias a loja ensina: uma coisa por vez, a mais urgente
function ensino() {
  const d = $('dica'); let id = null, s = ''
  if (E.dia < 3 || E.ev?.k === 'luz') {
    const q = E.cl.some((c) => c.f === F.PAGA && !E.cxs[c.cx]), pede = E.cl.find((c) => c.ped), vazia = abertos().filter((e) => E.est[e].n < 2).sort((a, b) => E.est[a].n - E.est[b].n)[0], maq = abertos().find((e) => E.est[e].m > 1)
    if (E.ev?.k === 'luz') { id = 'luz'; s = $t('Sem luz a batedeira para. Religue no quadro.') } else if (eu.caixa >= 0 && !pede && E.cl.some((c) => c.cx === eu.caixa)) s = E.dia === 1 ? $t('Toque quando o produto passar na luz vermelha.') : ''
    else if (passos.length) s = '' ; else if (maq !== undefined) { id = 'e' + maq; s = E.est[maq].m === 3 ? $t('Passou do ponto. Limpe a máquina e faça outra.') : $t('Tá no ponto! Toque pra tirar.') } else if (q && !pede) { id = 'cx0'; s = $t('Tem gente pra pagar. Toque no caixa.') }
    else { const e = pede ? pede.l[0] : vazia; if (e !== undefined && !E.est[e].m) { id = 'e' + e; s = PRODUTOS[e].maq ? $t`Acabou: ${PRODUTOS[e].nome}. Toque pra fazer mais.` : $t`Acabando: ${PRODUTOS[e].nome}. Toque na prateleira pra repor.` } else if (E.poc.length) { id = 'p' + E.poc[0][0]; s = $t('Chão molhado derruba freguês. Toque pra secar.') } }
  }
  if (d.textContent !== s) d.textContent = s; d.hidden = !s || eu.caixa >= 0; if (s && eu.caixa >= 0 && E.dia === 1) { $('painel').title = s } return id
}

/* ---------- placar, fim do dia e melhorias ---------- */
let dinTxt = '', serieTxt = -1, horaTxt = ''
function placar(dt) {
  alvoDin = E.hoje; mostraDin += (alvoDin - mostraDin) * Math.min(1, dt * 7); if (Math.abs(alvoDin - mostraDin) < 0.6) mostraDin = alvoDin; const s = reais(mostraDin); if (s !== dinTxt) { dinTxt = s; $('din').textContent = s; $('dia').textContent = $t`Dia ${E.dia}`; const m = $('meta'); m.firstChild.style.width = lim(E.hoje / (E.meta * 1.6), 0, 1) * 100 + '%'; [1, 1.3, 1.6].forEach((k, i) => { const u = m.children[i + 1]; u.style.left = k / 1.6 * 100 + '%'; u.classList.toggle('v', E.hoje >= E.meta * k) }) }
  if (E.comb !== serieTxt) { const sobe = E.comb > serieTxt; serieTxt = E.comb; const b = $('serie'); b.hidden = E.comb < 2; b.innerHTML = ''; const n = document.createElement('small'); n.textContent = $t('em série'); b.append(String(E.comb), n); if (sobe) bater(b) }
  const h = 8 + Math.min(1, hora() / DUR) * 11, u = hora() > DUR ? $t('Fechando') : String(Math.floor(h)).padStart(2, '0') + ':' + (Math.floor(h * 6) % 6) + '0'; if (u !== horaTxt) { horaTxt = u; $('hora').textContent = u; $('hora').className = h > 17.5 ? 'fim' : '' }
}
const TITULOS = { cx: [$t('Dedo de ouro no caixa'), $t('Fui o dedo de ouro no caixa')], rep: [$t('Braço do depósito'), $t('Fui o braço do depósito')], maq: [$t('Mestre do ponto'), $t('Fui mestre do ponto')], lim: [$t('Fera do rodo'), $t('Fui fera no rodo')] }
let ofeSig = '', contando = 0
function fechamento() {
  const k = E.hoje / (E.meta || 1), n = k >= 1.6 ? 3 : k >= 1.3 ? 2 : k >= 1 ? 1 : 0, g = E.g[sala.eu] || { cx: 0, rep: 0, lim: 0, maq: 0 }, peso = { cx: g.cx, rep: g.rep * 1.2, maq: g.maq * 1.6, lim: g.lim * 1.5 }, t = Object.keys(peso).sort((a, b) => peso[b] - peso[a])[0]
  $('titulo').textContent = n ? $t`Fechou o dia ${E.dia}!` : $t`Dia ${E.dia} fraquinho`; $('fim').hidden = false; $('fim').querySelector('.folha').scrollTop = 0; ofeSig = ''; const es = [...$('estrelas').children]; es.forEach((e) => { e.className = '' })
  $('resumo').textContent = ''; for (const [a, b] of [[$t('Fregueses atendidos'), E.ok], [$t('Desistiram'), E.foi], [$t('Maior série'), E.maior], [$t('Meta'), reais(E.meta)]]) { const li = document.createElement('li'); li.append(a, document.createElement('span')); li.lastChild.textContent = b; $('resumo').append(li) }
  $('premio').textContent = ''; const b = document.createElement('b'); b.textContent = TITULOS[t][0]; $('premio').append(b, $t`Você: ${g.cx} no caixa, ${g.rep} caixas repostas`); $('premio').hidden = !(g.cx + g.rep + g.lim + g.maq)
  $('amanha').textContent = EVENTOS[E.prev]?.amanha || ''; $('outro').textContent = $t`Abrir o dia ${E.dia + 1}`
  const id = ++contando, t0 = agora(), total = E.hoje; let bipe = 0; const conta = () => { if (id !== contando || $('fim').hidden) return; const u = Math.min(1, (agora() - t0 - 350) / 1100), v = Math.max(0, 1 - (1 - u) ** 3) * total; $('ganho').textContent = reais(v); if (u > 0 && u < 1 && agora() - bipe > 70) { bipe = agora(); Som.efeito('conta', u * 20) } if (u < 1) return requestAnimationFrame(conta); for (let i = 0; i < n; i++) setTimeout(() => { if (id === contando) { es[i].className = 'v'; Som.efeito('carimbo', i); cen.tremer(0.12) } }, 200 + i * 330) }; conta()
  avisar({ tipo: 'recreio:resultado', venceu: n > 0, texto: $t`${TITULOS[t][1]} no dia ${E.dia} do Minibox` })
}
function desenharLoja() {
  const s = E.ofe + '|' + E.din + '|' + JSON.stringify(E.tem); if (s === ofeSig) return; ofeSig = s; $('saldo').textContent = $t`${reais(E.din)} no cofre`; $('encarte').textContent = ''
  for (const k of E.ofe) { const m = MELHORIAS[k], n = E.tem[k] || 0, v = m?.preco[n]; if (!v) continue; const b = document.createElement('button'), t = document.createElement('b'), d = document.createElement('small'), i = new Image(), p = document.createElement('span'); b.className = 'oferta'; t.textContent = m.nome + (m.preco.length > 1 && n ? ' ' + (n + 1) : ''); d.textContent = E.din < v ? $t`Faltam ${reais(v - E.din)}` : m.desc; i.src = cen.retratos[k].toDataURL(); i.alt = ''; p.textContent = v; b.disabled = E.din < v; b.setAttribute('aria-label', `${t.textContent}, ${reais(v)}. ${d.textContent}`); b.append(t, d, i, p); b.onclick = () => { Som.ligar(); agir({ a: 'compra', k }) }; $('encarte').append(b) }
  if (!$('encarte').children.length) $('encarte').textContent = $t('A loja já tem tudo. Agora é bater recorde.')
}
$('abrir').onclick = $('outro').onclick = (e) => { Som.ligar(); e.currentTarget.blur(); contando++; agir({ a: 'abrir' }) }
$('som').onclick = () => { Som.ligar(); const l = Som.alternar(); $('som').textContent = l ? $t('Som ligado') : $t('Sem som'); $('som').setAttribute('aria-pressed', l); $('som').blur() }
$('zero').onclick = (e) => { const b = e.currentTarget; if (b.dataset.certo) { doZero(); delete b.dataset.certo; b.textContent = $t('Começar outra loja do zero'); setTimeout(textoEspera, 120) } else { b.dataset.certo = 1; b.textContent = $t('Apagar esta loja mesmo?') } }
$('b-album').onclick = () => { Som.ligar(); $('b-album').blur(); const g = $('fregueses'); g.textContent = ''; FREGUESES.forEach((f, i) => { const d = document.createElement('div'), v = E?.alb >> i & 1, m = new Image(), b = document.createElement('b'); m.src = FOTOS[i] || ''; m.alt = ''; b.textContent = v ? f.nome : $t('Quem será?'); d.className = v ? '' : 'falta-ver'; d.append(m, b, v ? f.desc : $t`Aparece a partir do dia ${f.dia || 1}`); g.append(d) }); $('album').hidden = !$('album').hidden }
$('fecha').onclick = () => { $('album').hidden = true }; $('album').onclick = (e) => { if (e.target.id === 'album') $('album').hidden = true }

/* ---------- gente da sala ---------- */
const cumprimentar = (para, eco = 0) => mandar({ t: 'oi', eco, nome: NOME, cor: COR, ch: CHAPEU }, para)
sala.aoMudar = () => {
  for (const [id, o] of outras) if (!sala.gente.includes(id)) { o.b.tirar(); o.pilha.tirar(); outras.delete(id) }
  const n = sala.gente.filter((id) => id !== sala.eu && !outras.has(id)); for (const id of n) { const o = { ...corpo(7 + Math.random() * 2, 9), leva: -1, tx: 7.5, tz: 9, ta: 0 }; vestir(o, '…', '#ffffff', 0); outras.set(id, o) } if (n.length) cumprimentar(n); textoEspera()
}
sala.aoRecado = (de, d) => {
  const o = outras.get(de); if (!o) return
  if (d.t === 'oi') { if (!d.eco) cumprimentar([de], 1); vestir(o, curto(d.nome, 14) || $t('Alguém'), /^#[0-9a-f]{6}$/i.test(d.cor) ? d.cor : '#ffffff', lim(d.ch | 0, 0, 17)); textoEspera() }
  if (Array.isArray(d.p) && d.p.length === 5 && d.p.every(Number.isFinite)) { [o.tx, o.tz, o.ta] = d.p; o.leva = d.p[3]; o.tonto = d.p[4] ? 0.3 : 0 }
}
const n2 = (v) => Math.round(v * 100) / 100
setInterval(() => mandar({ p: [n2(eu.x), n2(eu.z), n2(eu.a), eu.leva, eu.tonto > 0 ? 1 : 0] }), 100)

/* ---------- quadro a quadro ---------- */
let antes = agora(), passada = 0
function quadro() {
  requestAnimationFrame(quadro); const n = agora(), dt = Math.min(0.08, Math.max(0.001, (n - antes) / 1000)), t = n / 1000; antes = n; if (!E) return
  passoEu(dt); const ps = [eu]
  for (const o of outras.values()) { seguir(o, o.tx, o.tz, o.ta, dt); ps.push(o) } for (const o of ps) { o.f = o.leva >= 0 ? 1 : 0; o.pilha.por(o.leva >= 0 ? [o.leva] : [], o.leva >= 0) }
  if (E.aj) { if (!ajudante) { ajudante = corpo(E.aj.x, E.aj.z); vestir(ajudante, $t('Ajudante'), '#7fe0c3', 1) } seguir(ajudante, E.aj.x, E.aj.z, E.aj.a, dt); ajudante.f = E.aj.e >= 0 ? 1 : 0; ajudante.pilha.por(E.aj.e >= 0 ? [E.aj.e] : [], E.aj.e >= 0); ps.push(ajudante) } else if (ajudante) { ajudante.b.tirar(); ajudante.pilha.tirar(); ajudante = null }
  const vivos = new Set(); for (const c of E.cl) { vivos.add(c.i); let p = fregueses.get(c.i); if (!p) { p = pegarFregues(c); fregueses.set(c.i, p) } p.tonto = Math.max(0, p.tonto - dt); seguir(p, c.x, c.z, c.a, dt, conduz() ? 16 : 7); const paga = c.f === F.SAI && !c.t; p.pilha.por(paga ? [] : c.m, false); p.f = c.f === F.SAI && c.t ? 1 : 0; if (E.tem.radio && c.f === F.FILA && p.b) p.a += Math.sin(t * 7.6 + c.i) * 0.3; p.ang = p.a; ps.push(p) }
  for (const [i, p] of fregueses) if (!vivos.has(i)) { fregueses.delete(i); devolver(p) }
  for (const p of ps) { p.b.mover(p, dt, t); const k = p.mini ? 0.74 : 1; p.pilha.mover(p, t, dt, k); if (p.k) { p.b.g.position.y *= k } else { const [x, y] = cen.projetar(p.x, -0.12, p.z); p.b.tag.style.transform = `translate(-50%,0) translate(${x}px,${y}px)` } }
  if (eu.vx ** 2 + eu.vs ** 2 > 12 && (passada -= dt) < 0) { passada = 0.16; cen.solta(eu.x, 0.08, eu.z, 1, PO, 0.7, 0.1, 0.5, 0.45) }
  const dia = E.fase === 'dia', luz = E.ev?.k === 'luz'; cen.atualizar(dt, t, { u: dia ? lim(hora() / DUR, 0, 1) : E.fase === 'fim' ? 1 : 0.1, est: E.est, poc: E.poc, luz, toro: E.ev?.k === 'toro', carinho: E.carinho > 0, eu, baixo: eu.caixa >= 0 ? 1.6 : 0 })
  Object.assign(Som.ritmo, { guitarra: !!E.tem.radio, aperto: dia && hora() > DUR * 0.78, abafa: luz, bpm: dia ? 112 : 96 }); if (dia) { placar(dt); painel(dt) } desenharBaloes(); cen.desenhar()
}
sala.aoMudar(); requestAnimationFrame(quadro)
if (!COM_GENTE) window.__minibox = { eu, cen, get E() { return E }, pedir: (id) => pedir(lugar(id)), cx, get fila() { return fila }, info: cen.info }
