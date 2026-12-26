import * as T from 'three'
import * as K from './pista.js'
import { criarCenario } from './cenario.js'
import { criarBoneco } from './boneco.js'
import { sala, conduz, mandar, avisar, relogio, NOME, COR, CHAPEU, COM_GENTE } from './sala.js'
import * as Som from './som.js'
const $ = (id) => document.getElementById(id), agora = () => performance.now()
const TOTAL = 12, CORES_BOT = ['#ffce2e', '#ff8fb1', '#7fe0c3', '#ffffff', '#ff9a3d', '#b59cff', '#8ed0ff', '#3b4a6b']
const BOTS = ['Paçoca', 'Jujuba', 'Farofa', 'Tapioca', 'Pipoca', 'Quindim', 'Cupuaçu', 'Biribinha', 'Bacuri', 'Pamonha', 'Cocada', 'Açaí']
const cen = criarCenario($('c')), { cam } = cen

let mundo = K.criarMundo(1), prova = { id: '', fase: 'espera', sem: 1, t0: 0, vagas: [], fim: null }
const eu = { ...K.novoCorpo(0), nome: NOME, cor: COR, ch: CHAPEU }
const outras = new Map(), bots = []          // outras pessoas por id; bots na ordem da lista
const botInfo = (i) => ({ nome: BOTS[i], cor: CORES_BOT[(i * 3 + 1) % 8], ch: [3, 2, 6, 5, 1, 4, 3, 5, 2, 6, 1, 4][i] })
const corpos = () => [eu, ...outras.values(), ...bots]
const tempo = () => (agora() - prova.t0) / 1000
const aberto = () => prova.fase !== 'espera' && tempo() >= 0

/* ---------- controles ---------- */
const teclas = new Set(), toque = { x: 0, y: 0, id: null }; let pulo = false
const MAPA = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 't', KeyS: 't', ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd' }
addEventListener('keydown', (e) => { Som.ligar(); if (MAPA[e.code]) { teclas.add(MAPA[e.code]); e.preventDefault() } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) pulo = true } })
addEventListener('keyup', (e) => teclas.delete(MAPA[e.code])); addEventListener('blur', () => teclas.clear())
$('c').addEventListener('pointerdown', () => { Som.ligar(); focus() })
const mancha = $('mancha'), move = (e) => { const b = mancha.getBoundingClientRect(); let x = (e.clientX - b.left - 65) / 46, y = (e.clientY - b.top - 65) / 46; const l = Math.max(1, Math.hypot(x, y)); toque.x = x / l; toque.y = y / l; mancha.firstChild.style.transform = `translate(${toque.x * 36}px,${toque.y * 36}px)` }
mancha.addEventListener('pointerdown', (e) => { Som.ligar(); mancha.setPointerCapture(e.pointerId); toque.id = e.pointerId; move(e) }); mancha.addEventListener('pointermove', (e) => { if (e.pointerId === toque.id) move(e) })
for (const n of ['pointerup', 'pointercancel']) mancha.addEventListener(n, () => { toque.id = null; toque.x = toque.y = 0; mancha.firstChild.style.transform = '' })
$('pular').addEventListener('pointerdown', (e) => { e.preventDefault(); Som.ligar(); pulo = true })
const vontade = () => { const e = { x: (teclas.has('d') ? 1 : 0) - (teclas.has('e') ? 1 : 0) + toque.x, s: (teclas.has('f') ? 1 : 0) - (teclas.has('t') ? 1 : 0) - toque.y, pulo }; pulo = false; return e }
$('som').onclick = () => { Som.ligar(); const l = Som.alternar(); $('som').textContent = l ? 'Som ligado' : 'Sem som'; $('som').setAttribute('aria-pressed', l); $('som').blur() }
$('largar').onclick = $('denovo').onclick = (e) => { Som.ligar(); e.currentTarget.blur(); conduz() ? largar() : mandar({ t: 'largar' }, [sala.gente[0]]) }

/* ---------- prova ---------- */
function largar() {
  if (prova.fase === 'jogo') return
  const ordem = [...sala.gente, ...bots.map((_, i) => 'b' + i)]
  for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]] }
  comecar({ id: Math.random().toString(36).slice(2, 8), fase: 'jogo', sem: 1 + Math.floor(Math.random() * 1e6), t0: agora() + 3900, vagas: ordem, fim: null }); retrato()
}
function comecar(p) {
  prova = p; mundo = K.criarMundo(p.sem); ultimaConta = 9; semFim = 0
  const vaga = (id) => { const i = p.vagas.indexOf(id); return i < 0 ? 12 : i }
  Object.assign(eu, K.novoCorpo(vaga(sala.eu)))
  for (const [id, o] of outras) Object.assign(o, K.novoCorpo(vaga(id)), { a: null, f: 0 })
  bots.forEach((b, i) => { Object.assign(b, K.novoCorpo(vaga('b' + i)), { a: null, nb: 0 }); b.m = K.novaMente() })
  $('espera').hidden = $('fim').hidden = true; $('topo').hidden = false; document.body.classList.add('jogo'); $('dica').hidden = false; setTimeout(() => { $('dica').hidden = true }, 9000)
}
let semFim = 0
// só quem conduz: junta as chegadas e decide a hora de acabar
function arbitrar() {
  if (prova.fase !== 'jogo') return
  const t = tempo(), gente = [eu, ...outras.values()], chegou = gente.filter((p) => p.f)
  if (chegou.length && !semFim) semFim = t
  const todos = chegou.length === gente.length
  if (!(todos && t - Math.max(...chegou.map((p) => p.f / 1000)) > 3.5) && !(semFim && t - semFim > 40) && t < 210) return
  prova.fim = classificar().map((p) => [p.nome, p.cor, p.f, p === eu ? sala.eu : p.id || 0]); prova.fase = 'fim'; mostrarFim(); retrato()
}
const classificar = () => corpos().sort((a, b) => (a.f || 1e9) - (b.f || 1e9) || b.s - a.s)
const fmt = (ms) => ms ? `${Math.floor(ms / 60000)}:${(ms / 1000 % 60).toFixed(1).padStart(4, '0')}` : 'no caminho'
function mostrarFim() {
  const l = prova.fim || [], meu = l.findIndex((x) => x[3] === sala.eu); $('fim').hidden = false; $('dica').hidden = true; document.body.classList.remove('jogo')
  $('titulo').textContent = meu === 0 ? 'Você ganhou!' : l[0] ? `${l[0][0]} ganhou!` : 'Acabou!'
  $('lista').textContent = ''
  l.forEach(([nome, cor, f, id], i) => { if (i > 7 && i !== meu) return; const li = document.createElement('li'), b = document.createElement('b'), c = document.createElement('i'), s = document.createElement('span'); b.textContent = i + 1 + 'º'; c.style.background = cor; s.textContent = fmt(f); li.append(b, c, nome, s); if (i === meu) li.className = 'eu'; $('lista').append(li) })
  if (meu >= 0) avisar({ tipo: 'recreio:resultado', texto: l[meu][2] ? `Cheguei em ${meu + 1}º na Gincana!` : 'Fiquei pelo caminho na Gincana' })
}

/* ---------- rede ---------- */
const n2 = (v) => Math.round(v * 100) / 100
const bandeira = (p) => (p.chao ? 1 : 0) | (p.tonto > 0 ? 2 : 0) | (p.peixe > 0 ? 4 : 0) | (p.morto > 0 ? 8 : 0)
const compacto = (p) => [n2(p.x), n2(p.s), n2(p.y), n2(p.vx), n2(p.vs), n2(p.ang), bandeira(p), p.f]
function receberCorpo(o, a) {
  if (!Array.isArray(a) || a.length < 8 || !a.every(Number.isFinite)) return
  const [x, s, y, vx, vs, ang, b, f] = a, novo = !o.a
  o.a = { x, s, y, t: agora() }; o.vx = vx; o.vs = vs; o.ang = ang; const chao = !!(b & 1); if (o.chao && !chao) o.vy = 6; o.chao = chao; o.tonto = b & 2 ? 0.3 : 0; o.peixe = b & 4 ? 0.3 : 0; o.morto = b & 8 ? 1 : 0; o.f = f
  if (novo || Math.hypot(x - o.x, s - o.s) > 9) { o.x = x; o.s = s; o.y = y }
}
function retrato() {
  if (!conduz()) return
  mandar({ t: 'm', p: prova.id, sem: prova.sem, fase: prova.fase, tp: Math.round(agora() - prova.t0), v: prova.fase === 'jogo' && tempo() < 1 ? prova.vagas : 0, fim: prova.fim, b: bots.map(compacto) })
}
const cumprimentar = (para, eco = 0) => mandar({ t: 'oi', eco, nome: NOME, cor: COR, ch: CHAPEU }, para)
function ajustarBots(n) {
  while (bots.length > n) bots.pop().b3.tirar()
  while (bots.length < n) { const i = bots.length, b = { ...K.novoCorpo(i + 6), ...botInfo(i), m: K.novaMente(), nb: 0 }; b.b3 = criarBoneco(cen.cena, { nome: b.nome, cor: b.cor, chapeu: b.ch }); if (prova.fase === 'jogo') b.s = 4; bots.push(b) }
}
let conduzia = false
sala.aoMudar = () => {
  for (const [id, o] of outras) if (!sala.gente.includes(id)) { o.b3.tirar(); outras.delete(id) }
  const novas = sala.gente.filter((id) => id !== sala.eu && !outras.has(id))
  for (const id of novas) { const o = { ...K.novoCorpo(outras.size + 1), id, nome: '…', cor: '#ffffff', ch: 0 }; o.b3 = criarBoneco(cen.cena, { nome: '…', cor: '#ffffff' }); outras.set(id, o) }
  if (novas.length) cumprimentar(novas)
  if (conduz()) {
    if (!conduzia) for (const b of bots) { b.a = null; b.m ||= K.novaMente(); for (let i = 0; i < K.VOLTAS.length; i++) if (b.s > K.VOLTAS[i][0]) b.volta = i }
    if (prova.fase !== 'jogo') ajustarBots(Math.max(0, TOTAL - sala.gente.length))
  }
  conduzia = conduz(); textoEspera()
}
sala.aoRecado = (de, d) => {
  const o = outras.get(de); if (!o) return
  if (d.t === 'oi') { if (!d.eco) cumprimentar([de], 1); o.nome = String(d.nome).slice(0, 14); o.cor = /^#[0-9a-f]{6}$/i.test(d.cor) ? d.cor : '#ffffff'; o.ch = Math.max(0, Math.min(6, d.ch | 0)); o.b3.tirar(); o.b3 = criarBoneco(cen.cena, { nome: o.nome, cor: o.cor, chapeu: o.ch }); textoEspera() }
  if (d.t === 'eu' && d.p === prova.id) receberCorpo(o, d.d)
  if (d.t === 'porta' && d.p === prova.id && Number.isInteger(d.id)) mundo.quebradas.add(d.id)
  if (d.t === 'largar' && conduz()) largar()
  if (d.t === 'm' && de === sala.gente[0] && !conduz()) {
    const t0 = agora() - d.tp
    if (d.fase !== 'espera' && d.p !== prova.id) { comecar({ id: d.p, fase: 'jogo', sem: d.sem | 0, t0, vagas: Array.isArray(d.v) ? d.v : [], fim: null }) }
    prova.t0 = t0 < prova.t0 ? t0 : prova.t0 + (t0 - prova.t0) * 0.03
    if (Array.isArray(d.b)) { ajustarBots(Math.min(TOTAL, d.b.length)); d.b.forEach((a, i) => receberCorpo(bots[i], a)) }
    if (d.fase === 'fim' && prova.fase === 'jogo') { prova.fase = 'fim'; prova.fim = Array.isArray(d.fim) ? d.fim : []; mostrarFim() }
  }
}
function textoEspera() {
  if (prova.fase !== 'espera' || !sala.eu) return
  const l = [...outras.values()].map((o) => o.nome); $('largar').hidden = false
  $('texto').textContent = l.length ? `Na piscina com você: ${l.join(', ')}. O resto é bot.` : 'Só você e os bots por enquanto. Corre, pula e não cai na água!'
}
let quantos = 0
relogio(() => {
  quantos++; mandar({ t: 'eu', p: prova.id, d: compacto(eu) })
  if (!conduz()) return
  if (document.hidden) simular(0.08, false)      // aba escondida não desenha, mas os bots não podem parar
  arbitrar(); retrato()
}, 80)

/* ---------- simulação ---------- */
function eventos(p, meu) {
  for (const v of p.ev) {
    if (v.startsWith('porta:')) { mandar({ t: 'porta', p: prova.id, id: +v.slice(6) }); if (meu) Som.efeito('porta'); continue }
    if (v === 'bate') { p.nb = (p.nb || 0) + 1; cen.estourar(p.x, p.y + 1, p.s, 8, ['#ffffff', '#ffe14d'], 5) }
    if (v === 'quica') { p.b3.pulso(1.5); cen.quicar(p.s) } if (v === 'pousa') { p.b3.pulso(0.68); if (meu) cen.estourar(p.x, p.y, p.s, 5, ['#ffffff'], 2.4) } if (v === 'pulo') p.b3.pulso(1.35)
    if (v === 'cai') cen.estourar(p.x, -6, p.s, 26, ['#ffffff', '#9ff3f5', '#28cfd8'], 10)
    if (v === 'chegou') cen.estourar(p.x, p.y + 2, p.s, meu ? 140 : 26, cen.LISTA, meu ? 12 : 8)
    if (meu) { Som.efeito(v); if (v === 'bate') treme = 0.45; const g = { bate: ['Eita!', 'Ai!', 'Opa!'], cai: ['Tchibum!'], chegou: ['Chegou!'] }[v]; if (g) gritar(g[Math.floor(Math.random() * g.length)], v === 'chegou' ? 2 : 0.7) }
  }
  p.ev.length = 0
}
let resto = 0, treme = 0
function simular(dt, comigo = true) {
  resto = Math.min(resto + dt, 0.12); const h = 1 / 60, ab = aberto()
  while (resto >= h) {
    resto -= h; const t = prova.fase === 'espera' ? agora() / 1000 : tempo() - resto, todos = corpos()
    if (comigo) { K.passo(eu, vontade(), h, t, mundo, ab); K.esbarrar(eu, todos, h) }
    if (conduz()) for (const b of bots) { const e = K.pensar(b, b.m, h, t, mundo); if (!ab) { e.s = Math.sin(t * 1.3 + b.m.x * 3) * 0.6; e.x = Math.cos(t * 1.1 + b.m.x * 5) * 0.6; e.pulo = b.chao && Math.random() < 0.008 } K.passo(b, e, h, t, mundo, ab); K.esbarrar(b, todos, h) }
  }
  eventos(eu, true); if (conduz()) for (const b of bots) eventos(b)
}
function seguir(o, dt) {
  if (!o.a) return
  const i = Math.min(0.25, (agora() - o.a.t) / 1000), k = 1 - Math.exp(-13 * dt)
  o.x += (o.a.x + o.vx * i - o.x) * k; o.s += (o.a.s + o.vs * i - o.s) * k; o.y += (o.a.y - o.y) * k
}

/* ---------- tela ---------- */
let ultimaConta = 9, gritoAte = 0
function gritar(txt, seg) { const g = $('grito'); g.textContent = txt; g.classList.remove('p'); g.classList.toggle('leve', !/^\d$|Já/.test(txt)); void g.offsetWidth; g.classList.add('p'); gritoAte = agora() + seg * 1000 }
const v = new T.Vector3(), olha = new T.Vector3(0, 1, -10); let antes = agora(), hud = 0
cam.position.set(0, 7, 6)
function camera(dt) {
  const alto = cam.aspect < 0.8 ? 1.25 : 1, y = Math.max(eu.y, K.VOLTAS[eu.volta][1] - 3)
  let px = eu.x * 0.75, py = y + 5.4 * alto, pz = -eu.s + 9.2 * alto, ox = eu.x * 0.85, oy = y + 1.3, oz = -eu.s - 5
  if (eu.s > 56 && eu.s < 88) { py = y + 8.4; pz = -eu.s + 6.6; oz = -eu.s - 4 }   // por cima das paredes de porta
  if (prova.fase === 'espera') { const a = Math.sin(agora() / 4200) * 0.5; px = Math.sin(a) * 15; py = 6.4; pz = -26 + (1 - Math.cos(a)) * 4; ox = 0; oy = innerWidth < 560 ? -1 : 0.2; oz = -8; if (teclas.size || toque.id !== null) { px = eu.x * 0.75; py = y + 5.4; pz = -eu.s + 9; ox = eu.x; oy = y + 1.2; oz = -eu.s - 5 } }
  if (eu.f && prova.fase !== 'espera') { px = eu.x + 3; py = y + 3.2; pz = -eu.s - 7.5; ox = eu.x; oy = y + 1.5; oz = -eu.s }
  const k = 1 - Math.exp(-dt * 7); cam.position.x += (px - cam.position.x) * k; cam.position.y += (py - cam.position.y) * k; cam.position.z += (pz - cam.position.z) * k
  olha.x += (ox - olha.x) * k * 1.2; olha.y += (oy - olha.y) * k * 1.2; olha.z += (oz - olha.z) * Math.min(1, k * 1.2)
  cam.up.set(0, 1, 0); cam.lookAt(olha); if (treme > 0) { treme -= dt; cam.position.x += (Math.random() - 0.5) * treme * 0.7; cam.position.y += (Math.random() - 0.5) * treme * 0.7 }
}
function etiquetas() {
  for (const p of corpos()) {
    const d = Math.abs(p.s - eu.s), el = p.b3.tag; v.set(p.x, p.y + 2.35, -p.s).project(cam)
    el.hidden = !(d < (p.id || p === eu ? 45 : 13)) || p.morto > 0 || v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05; if (!el.hidden) el.style.transform = `translate(-50%,-100%) translate(${((v.x + 1) * innerWidth) / 2}px,${((1 - v.y) * innerHeight) / 2}px)`
  }
}
function placar() {
  const l = classificar(); $('lugar').textContent = `${l.indexOf(eu) + 1}º de ${l.length}`; $('tempo').textContent = fmt(eu.f || Math.max(1, tempo() * 1000))
  const tr = $('trilho'); while (tr.children.length < l.length) tr.append(document.createElement('i')); while (tr.children.length > l.length) tr.lastChild.remove()
  corpos().forEach((p, i) => { const e = tr.children[i]; e.style.left = `${Math.min(1, Math.max(0, p.s / K.CHEGADA)) * 100}%`; e.style.background = p.cor; e.className = p === eu ? 'eu' : '' })
}
function quadro() {
  requestAnimationFrame(quadro)
  const n = agora(), dt = Math.min(0.1, Math.max(0.001, (n - antes) / 1000)); antes = n
  simular(dt); for (const o of outras.values()) seguir(o, dt); if (!conduz()) for (const b of bots) seguir(b, dt)
  const t = prova.fase === 'espera' ? n / 1000 : tempo()
  if (prova.fase === 'jogo') { const c = Math.ceil(-tempo()); if (c !== ultimaConta && c <= 3 && c >= 0 && ultimaConta > 0) { ultimaConta = c; gritar(c ? String(c) : 'Já!', c ? 0.9 : 0.8); Som.efeito(c ? 'conta' : 'ja') } }
  Som.ritmo.bpm = prova.fase === 'jogo' && tempo() > 0 ? (eu.s > 226 ? 168 : 150) : 118
  if (gritoAte && n > gritoAte) { $('grito').textContent = ''; gritoAte = 0 }
  for (const p of corpos()) p.b3.mover(p, dt, t)
  let h = null; for (const c of K.CHAO) { const q = K.topo(c, eu.x, eu.s, t); if (q !== null && q < eu.y + 0.3 && (h === null || q > h)) h = q }
  cen.alvo.visible = !eu.chao && h !== null && !(eu.morto > 0); if (h !== null) cen.alvo.position.set(eu.x, h + 0.05, -eu.s)
  camera(dt); cen.atualizar(t, dt, mundo, aberto(), { s: eu.s, y: Math.max(0, eu.y) }); etiquetas()
  if ((hud -= dt) < 0) { hud = 0.12; if (prova.fase !== 'espera') placar() }
  cen.desenhar(dt)
}
eu.b3 = criarBoneco(cen.cena, { nome: NOME, cor: COR, chapeu: CHAPEU, eu: true })
sala.aoMudar(); if (!COM_GENTE) textoEspera()
requestAnimationFrame(quadro)
