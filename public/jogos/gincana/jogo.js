import * as T from 'three'
import * as K from './pista.js'
import { FASES } from './fases.js'
import { criarCenario } from './cenario.js'
import { criarBoneco } from './boneco.js'
import { criarImpactos } from './impacto.js'
import { sala, conduz, mandar, avisar, relogio, curto, NOME, COR, CHAPEU, COM_GENTE, aoVirar } from './sala.js'
import * as Som from './som.js'
const $ = (id) => document.getElementById(id), agora = () => performance.now()
const TOTAL = 12, CORES_BOT = ['#ffce2e', '#ff8fb1', '#7fe0c3', '#ffffff', '#ff9a3d', '#b59cff', '#8ed0ff', '#3b4a6b']
const BOTS = ['Paçoca', 'Jujuba', 'Farofa', 'Tapioca', 'Pipoca', 'Quindim', 'Cupuaçu', 'Biribinha', 'Bacuri', 'Pamonha', 'Cocada', 'Açaí']
const cen = criarCenario($('c')), { cam } = cen

let mundo = K.criarMundo(1), pista = -1, escolha = -1          // escolha: -1 é a gincana completa
let prova = { id: '', fase: 'espera', sem: 1, t0: 0, vagas: [], fim: null, fi: 0, n: 0, tot: 1, solta: false }
let pontos = {}                                               // só quem conduz soma; vai junto na lista de chegada
function trocarPista(i) { if (pista !== i) { pista = i; cen.montar(i) } }
const eu = { ...K.novoCorpo(0), nome: NOME, cor: COR, ch: CHAPEU }
const outras = new Map(), bots = []          // outras pessoas por id; bots na ordem da lista
const botInfo = (i) => ({ nome: BOTS[i], cor: CORES_BOT[(i * 3 + 1) % 8], ch: [3, 13, 6, 8, 12, 4, 9, 5, 2, 11, 14, 7][i] })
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
const soltar = () => { toque.id = null; toque.x = toque.y = 0; mancha.firstChild.style.transform = '' }
for (const n of ['pointerup', 'pointercancel']) mancha.addEventListener(n, soltar)
aoVirar(soltar)
$('pular').addEventListener('pointerdown', (e) => { e.preventDefault(); Som.ligar(); pulo = true })
const vontade = () => { const e = { x: (teclas.has('d') ? 1 : 0) - (teclas.has('e') ? 1 : 0) + toque.x, s: (teclas.has('f') ? 1 : 0) - (teclas.has('t') ? 1 : 0) - toque.y, pulo }; pulo = false; return e }
$('som').onclick = () => { Som.ligar(); const l = Som.alternar(); $('som').textContent = l ? $t('Som ligado') : $t('Sem som'); $('som').setAttribute('aria-pressed', l); $('som').blur() }
$('largar').onclick = $('denovo').onclick = (e) => { Som.ligar(); e.currentTarget.blur(); conduz() ? largar(escolha) : mandar({ t: 'largar', e: escolha }, [sala.gente[0]]) }

/* ---------- prova ---------- */
const serieAcabou = () => prova.fase === 'espera' || prova.n + 1 >= prova.tot
function largar(e) {
  if (prova.fase === 'jogo') return
  e = Number.isInteger(e) && FASES[e] ? e : -1
  const nova = serieAcabou(), solta = nova ? e >= 0 : false, n = nova ? 0 : prova.n + 1, tot = solta ? 1 : FASES.length
  if (nova) pontos = {}
  const ordem = [...sala.gente, ...bots.map((_, i) => 'b' + i)]
  for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]] }
  comecar({ id: Math.random().toString(36).slice(2, 8), fase: 'jogo', sem: 1 + Math.floor(Math.random() * 1e6), fi: solta ? e : n, n, tot, t0: agora() + 4600, vagas: ordem, fim: null }); prova.t0 = agora() + 4200; retrato()
}
function comecar(p) {
  prova = p; trocarPista(p.fi); mundo = K.criarMundo(p.sem, p.fi); ultimaConta = 9; semFim = 0
  const vaga = (id) => { const i = p.vagas.indexOf(id); return i < 0 ? 12 : i }
  Object.assign(eu, K.novoCorpo(vaga(sala.eu))); eu.v = null; dicaVista = -1; voltaVista = 0; chaoCam = 0; resto = 0
  gritar(p.tot > 1 ? `${p.n + 1}. ${FASES[p.fi].nome}` : FASES[p.fi].nome, 1.1, true); antes = agora()
  for (const [id, o] of outras) Object.assign(o, K.novoCorpo(vaga(id)), { a: null, f: 0, v: null })
  bots.forEach((b, i) => { Object.assign(b, K.novoCorpo(vaga('b' + i)), { a: null, nb: 0, v: null }); b.m = K.novaMente() })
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
  const l = classificar()
  prova.fim = l.map((p, i) => { const id = p === eu ? sala.eu : p.id || 'b' + bots.indexOf(p); pontos[id] = (pontos[id] || 0) + (l.length - i) + (i === 0 ? 3 : 0); return [p.nome, p.cor, p.f, id, pontos[id]] }); prova.fase = 'fim'; mostrarFim(); retrato()
}
const classificar = () => corpos().sort((a, b) => (a.f || 1e9) - (b.f || 1e9) || b.s - a.s)
const fmt = (ms) => ms ? `${Math.floor(ms / 60000)}:${(ms / 1000 % 60).toFixed(1).padStart(4, '0')}` : $t('no caminho')
function mostrarFim() {
  const serie = prova.tot > 1, ultima = prova.n + 1 >= prova.tot, chegada = prova.fim || [], l = serie ? [...chegada].sort((a, b) => b[4] - a[4]) : chegada
  const meu = l.findIndex((x) => x[3] === sala.eu), lugar = chegada.findIndex((x) => x[3] === sala.eu); $('fim').hidden = false; $('dica').hidden = true; document.body.classList.remove('jogo')
  const quem = (i) => i === 0 ? $t('Você') : l[0]?.[0]
  $('titulo').textContent = serie && ultima ? $t`${quem(meu)} venceu a gincana!` : serie ? $t`Você chegou em ${lugar + 1}º` : $t`${quem(meu)} ganhou!`
  $('sub').textContent = serie ? (ultima ? $t`Pontos das ${prova.tot} provas` : $t`${prova.tot - prova.n - 1 > 1 ? $t`Faltam ${prova.tot - prova.n - 1} provas` : $t('Falta 1 prova')}. Pontos até agora:`) : FASES[prova.fi].nome
  $('denovo').textContent = !ultima ? $t`Próxima: ${FASES[prova.fi + 1].nome}` : $t('De novo!'); $('escolhas2').hidden = !ultima; desenharEscolhas()
  $('lista').textContent = ''
  l.forEach(([nome, cor, f, id, pt], i) => { if (i > 4 && i !== meu) return; const li = document.createElement('li'), b = document.createElement('b'), c = document.createElement('i'), s = document.createElement('span'); b.textContent = $ord(i + 1); c.style.background = /^#[0-9a-f]{6}$/i.test(cor) ? cor : '#fff'; s.textContent = serie ? `${pt} pts` : fmt(f); li.append(b, c, String(nome), s); if (i === meu) li.className = 'eu'; $('lista').append(li) })
  if (serie && ultima && meu === 0) { cen.estourar(eu.x, eu.y + 2, eu.s, 200, cen.LISTA, 14); Som.efeito('chegou') }
  if (meu >= 0) avisar({ tipo: 'recreio:resultado', lugar: serie ? (ultima ? meu + 1 : null) : chegada[lugar][2] ? lugar + 1 : 0, texto: serie && ultima ? (meu === 0 ? $t('Venci a Gincana!') : $t`Fiquei em ${meu + 1}º na Gincana`) : chegada[lugar][2] ? $t`Cheguei em ${lugar + 1}º na ${FASES[prova.fi].nome}`.replace('na Espaço', 'no Espaço').replace('na Vulcão', 'no Vulcão') : $t('Fiquei pelo caminho') })
}

function desenharEscolhas() {
  for (const id of ['escolhas', 'escolhas2']) { $(id).textContent = ''; [$t`As ${FASES.length} provas`, ...FASES.map((f) => f.nome)].forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', escolha === i - 1); b.onclick = () => { escolha = i - 1; desenharEscolhas(); if (prova.fase === 'espera') { trocarPista(Math.max(0, escolha)); mundo = K.criarMundo(1, Math.max(0, escolha)) } }; $(id).append(b) }) }
}

/* ---------- rede ---------- */
const n2 = (v) => Math.round(v * 100) / 100
const bandeira = (p) => (p.chao ? 1 : 0) | (p.tonto > 0 ? 2 : 0) | (p.peixe > 0 ? 4 : 0) | (p.morto > 0 ? 8 : 0)
const compacto = (p) => [n2(p.x), n2(p.s), n2(p.y), n2(p.vx), n2(p.vs), n2(p.ang), bandeira(p), p.f]
function receberCorpo(o, a, pessoa) {
  if (!o || !Array.isArray(a) || a.length < 8 || !a.every(Number.isFinite)) return
  const [x, s, y, vx, vs, ang, b, f] = a, novo = !o.a
  if (pessoa && f && !o.f && (f < 0 || f > tempo() * 1000 + 1500 || s < mundo.f.chegada - 5)) return   // chegada que não aconteceu
  o.a = { x, s, y, t: agora() }; o.vx = vx; o.vs = vs; o.ang = ang; const chao = !!(b & 1); if (o.chao && !chao) o.vy = 6; o.chao = chao; o.tonto = b & 2 ? 0.3 : 0; o.peixe = b & 4 ? 0.3 : 0; o.morto = b & 8 ? 1 : 0; o.f = f
  if (novo || Math.hypot(x - o.x, s - o.s) > 9) { o.x = x; o.s = s; o.y = y }
}
function retrato() {
  if (!conduz()) return
  mandar({ t: 'm', p: prova.id, sem: prova.sem, fi: prova.fi, n: prova.n, tot: prova.tot, fase: prova.fase, tp: Math.round(agora() - prova.t0), v: prova.fase === 'jogo' && tempo() < 1 ? prova.vagas : 0, fim: prova.fim, b: bots.map(compacto) })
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
    if (!conduzia) for (const b of bots) { b.a = null; b.m ||= K.novaMente(); for (let i = 0; i < mundo.f.voltas.length; i++) if (b.s > mundo.f.voltas[i][0]) b.volta = i }
    if (!conduzia && prova.fim) for (const x of prova.fim) pontos[x[3]] = x[4]
    if (prova.fase !== 'jogo') ajustarBots(Math.max(0, TOTAL - sala.gente.length))
  }
  conduzia = conduz(); textoEspera()
}
sala.aoRecado = (de, d) => {
  const o = outras.get(de); if (!o) return
  if (d.t === 'oi') { if (!d.eco) cumprimentar([de], 1); o.nome = curto(d.nome, 14) || $t('Alguém'); o.cor = /^#[0-9a-f]{6}$/i.test(d.cor) ? d.cor : '#ffffff'; o.ch = Math.max(0, Math.min(17, d.ch | 0)); o.b3.tirar(); o.b3 = criarBoneco(cen.cena, { nome: o.nome, cor: o.cor, chapeu: o.ch }); textoEspera() }
  if (d.t === 'eu' && d.p === prova.id) receberCorpo(o, d.d, true)
  if (d.t === 'porta' && d.p === prova.id && Number.isInteger(d.id)) mundo.quebradas.add(d.id)
  if (d.t === 'bisc' && d.p === prova.id && Number.isInteger(d.id) && Number.isFinite(d.q)) { const q = mundo.pisados.get(d.id); if (q === undefined || d.q > q + K.SUMIDO || d.q < q) mundo.pisados.set(d.id, d.q) }
  if (d.t === 'largar' && conduz()) largar(d.e)
  if (d.t === 'm' && de === sala.gente[0] && !conduz()) {
    const t0 = agora() - d.tp
    if (d.fase !== 'espera' && d.p !== prova.id) { if (!FASES[d.fi]) return; comecar({ id: d.p, fase: 'jogo', sem: d.sem | 0, fi: d.fi, n: d.n | 0, tot: d.tot | 0, t0, vagas: Array.isArray(d.v) ? d.v : [], fim: null }) }
    prova.t0 = t0 < prova.t0 ? t0 : prova.t0 + (t0 - prova.t0) * 0.03
    if (Array.isArray(d.b)) { ajustarBots(Math.min(TOTAL, d.b.length)); d.b.forEach((a, i) => receberCorpo(bots[i], a)) }
    if (d.fase === 'fim' && prova.fase === 'jogo') { prova.fase = 'fim'; prova.fim = Array.isArray(d.fim) ? d.fim : []; mostrarFim() }
  }
}
function textoEspera() {
  if (prova.fase !== 'espera' || !sala.eu) return
  const l = [...outras.values()].map((o) => o.nome); $('largar').hidden = false
  $('texto').textContent = l.length ? $t`Na piscina com você: ${l.join(', ')}. O resto é bot.` : $t('Só você e os bots por enquanto. Corre, pula e não cai!')
}
relogio(() => {
  mandar({ t: 'eu', p: prova.id, d: compacto(eu) })
  if (!conduz()) return
  if (document.hidden) simular(0.08, false)      // aba escondida não desenha, mas os bots não podem parar
  arbitrar(); retrato()
}, 80)

/* ---------- simulação ---------- */
function eventos(p, meu) {
  for (const v of p.ev) {
    if (v.startsWith('porta:')) { mandar({ t: 'porta', p: prova.id, id: +v.slice(6) }); if (meu) Som.efeito('porta'); continue }
    if (v.startsWith('biscoito:')) { const id = +v.slice(9); mandar({ t: 'bisc', p: prova.id, id, q: n2(mundo.pisados.get(id)) }); if (meu) Som.efeito('pisa'); continue }
    const alto = p.vy, perto = meu || Math.abs(p.s - eu.s) < 30
    if (v === 'amassa') { p.b3.pulso(0.35); if (perto) { imp.onda(p.x, p.y, p.s, 1.6); imp.poeira(p.x, p.y, p.s, 9, 4) } continue }
    if (v.startsWith('pino:')) { cen.rebater(+v.slice(5)); p.b3.pulso(0.62); p.b3.tomar(); if (perto) imp.estalo(p.x, p.y + 0.9, p.s, 0.8); if (meu) { Som.efeito('pino'); treme = 0.2; soco = 0.5 } continue }
    if (v === 'queima') { cen.estourar(p.x, p.y + 0.3, p.s, 10, ['#ff7a14', '#ffd84a'], 5); continue }
    if (v === 'geiser') { p.b3.pulso(1.6); if (meu) Som.efeito('molha') }
    if (v === 'turbo') { p.b3.pulso(1.7); cen.estourar(p.x, p.y, p.s, meu ? 30 : 8, cen.LISTA, 8); if (meu) gritar($t('Uhuuu!'), 0.9) }
    if (v === 'molha') { cen.estourar(p.x, p.y + 1, p.s, 10, ['#ffffff', '#9fefff'], 5); if (meu) gritar($t('Splash!'), 0.6) }
    if (v === 'bate') { p.nb = (p.nb || 0) + 1; p.b3.pulso(0.6); p.b3.tomar(); if (perto) { imp.estalo(p.x - p.vx * 0.04, p.y + 1, p.s - p.vs * 0.04, meu ? 1.5 : 1.1); cen.estourar(p.x, p.y + 1, p.s, meu ? 14 : 7, ['#ffffff', '#ffe14d', '#ff8a1f'], 7) } }
    if (v === 'quica') { p.b3.pulso(0.55); cen.quicar(p.s); if (perto) imp.onda(p.x, p.y, p.s, 1.3) } if (v === 'pousa' && perto) { const f = Math.min(1, (p.caiu || 0) / 16); imp.poeira(p.x, p.y, p.s, 4 + Math.round(f * 7), 1.8 + f * 3, 0.13 + f * 0.1); if (f > 0.55) { imp.onda(p.x, p.y, p.s, 0.8 + f * 0.7); if (meu) { treme = 0.12 + f * 0.12; soco = Math.max(soco, f * 0.35) } } } if (v === 'pulo') { p.b3.pulso(0.74); if (perto) imp.poeira(p.x, p.y, p.s, 4, 1.6, 0.11) } if (v === 'peixe') { p.b3.pulso(1.35); if (perto) imp.poeira(p.x, p.y + 0.3, p.s, 5, 2, 0.12) }
    if (v === 'volta') p.v = null
    if (v === 'cai' && perto) imp.onda(p.x, -5.9, p.s, 2.4)
    if (v === 'cai') cen.estourar(p.x, -6, p.s, 26, { piscina: ['#ffffff', '#9ff3f5', '#28cfd8'], doceria: ['#8f4f33', '#b87850', '#e0a070'], espaco: ['#ffffff', '#ffe680', '#b58bff'], vulcao: ['#ffd84a', '#ff7a14', '#e8320f'] }[mundo.f.tema], 10)
    if (v === 'chegou') cen.estourar(p.x, p.y + 2, p.s, meu ? 140 : 26, cen.LISTA, meu ? 12 : 8)
    if (meu) { Som.efeito(v); if (v === 'bate') { treme = 0.45; soco = 1 } const g = { bate: [$t('Eita!'), $t('Ai!'), $t('Opa!')], cai: [{ piscina: $t('Tchibum!'), doceria: $t('Glub!'), espaco: $t('Fuuui!'), vulcao: $t('Tssss!') }[mundo.f.tema]], chegou: [$t('Chegou!')] }[v]; if (g) gritar(g[Math.floor(Math.random() * g.length)], v === 'chegou' ? 2 : 0.7) }
  }
  p.ev.length = 0
}
let resto = 0, treme = 0, soco = 0, passada = 0
const imp = criarImpactos(cen.cena, cam)
function simular(dt, comigo = true) {
  resto = Math.min(resto + dt, 0.12); const h = 1 / 60, ab = aberto()
  while (resto >= h) {
    for (const p of [eu, ...bots]) { p.ax = p.x; p.as = p.s; p.ay = p.y }
    resto -= h; const t = prova.fase === 'espera' ? agora() / 1000 : tempo() - resto, todos = corpos()
    if (comigo) { K.passo(eu, vontade(), h, t, mundo, ab); K.esbarrar(eu, todos, h) }
    if (conduz()) for (const b of bots) { const e = K.pensar(b, b.m, h, t, mundo); if (!ab) { e.s = Math.sin(t * 1.3 + b.m.x * 3) * 0.6; e.x = Math.cos(t * 1.1 + b.m.x * 5) * 0.6; e.pulo = b.chao && Math.random() < 0.008 } K.passo(b, e, h, t, mundo, ab); K.esbarrar(b, todos, h) }
  }
  // desenha entre dois passos da física: sem isso o boneco treme em tela de 60, 120 ou 144 Hz
  const k = resto / h; for (const p of conduz() ? [eu, ...bots] : [eu]) if (p.ax !== undefined) { const pula = Math.abs(p.s - p.as) + Math.abs(p.y - p.ay) > 3 || p.morto > 0; p.v = pula ? { x: p.x, s: p.s, y: p.y } : { x: p.ax + (p.x - p.ax) * k, s: p.as + (p.s - p.as) * k, y: p.ay + (p.y - p.ay) * k } }
  eventos(eu, true); if (conduz()) for (const b of bots) eventos(b)
}
function seguir(o, dt) {
  if (!o.a) return
  const i = Math.min(0.25, (agora() - o.a.t) / 1000), k = 1 - Math.exp(-13 * dt)
  o.v = o; o.x += (o.a.x + o.vx * i - o.x) * k; o.s += (o.a.s + o.vs * i - o.s) * k; o.y += (o.a.y - o.y) * k
}

/* ---------- tela ---------- */
let ultimaConta = 9, gritoAte = 0
function gritar(txt, seg, nome) { const g = $('grito'); g.textContent = txt; g.classList.remove('p'); g.classList.toggle('leve', !nome && !/^\d$|Já/.test(txt)); g.classList.toggle('nome', !!nome); void g.offsetWidth; g.classList.add('p'); gritoAte = agora() + seg * 1000 }
const v = new T.Vector3(), olha = new T.Vector3(0, 1, -10); let antes = agora(), hud = 0
cam.position.set(0, 7, 6)
let dicaVista = -1, dicaAte = 0, voltaVista = 0
let chaoCam = 0   // altura do último chão pisado: na queda a câmera para aí
function camera(dt) {
  if (eu.chao) chaoCam = eu.y
  const q = eu.v || eu
  const alto = cam.aspect < 0.8 ? 1.25 : 1, y = Math.max(q.y, chaoCam - 3)
  let px = q.x * 0.75, py = y + 5.4 * alto, pz = -q.s + 9.2 * alto, ox = q.x * 0.85, oy = y + 1.3, oz = -q.s - 5
  if (mundo.f.paredes.some((w) => q.s > w - 6 && q.s < w + 11)) { py = y + 8.4; pz = -q.s + 6.6; oz = -q.s - 4 }   // por cima das paredes de porta
  if (mundo.f.prensas.some((w) => q.s > w.s - 8 && q.s < w.s + 5)) { py = y + 7.2; pz = -q.s + 8.4 }
  // sempre atrás do boneco, na espera e na chegada também: se a câmera vira, os comandos parecem invertidos
  if (mundo.f.chao.some((c) => c.trilha && q.s > c.s0 - 5 && q.s < c.s1 + 1)) { py = y + 8; pz = -q.s + 7.4 }   // de cima, pra ver o caminho
  if (mundo.f.bolas.some((b) => b.s1 > b.s0 && q.s > b.s0 - 2 && q.s < b.s1)) { py = y + 9.5 * alto; pz = -q.s + 11.5 * alto; oz = -q.s - 1.5 }   // mais longe, pra ver a pedra chegando por trás
  if (eu.lanca) { py = y + 4.2; pz = -q.s + 11 }
  if (prova.fase === 'espera') { py = y + 7; pz = -q.s + 11.5; oy = innerWidth < 560 ? y - 2.2 : y - 0.6 }
  if (eu.f && prova.fase !== 'espera') { py = y + 2.9; pz = -q.s + 7.5; oy = y + 1.4 }
  // na descida a lente abre: dá sensação de velocidade
  const lente = (cam.aspect < 0.8 ? 74 : 60) + Math.max(0, Math.min(12, (Math.hypot(eu.vx, eu.vs) - 9) * 1.6)) * (eu.f ? 0 : 1); soco *= Math.exp(-dt * 7); if (Math.abs(cam.fov - lente + soco * 7) > 0.05) { cam.fov += (lente - soco * 7 - cam.fov) * Math.min(1, dt * (soco > 0.15 ? 22 : 5)); cam.updateProjectionMatrix() }
  const k = 1 - Math.exp(-dt * 7); cam.position.x += (px - cam.position.x) * k; cam.position.y += (py - cam.position.y) * k; cam.position.z += (pz - cam.position.z) * k
  olha.x += (ox - olha.x) * k * 1.2; olha.y += (oy - olha.y) * k * 1.2; olha.z += (oz - olha.z) * Math.min(1, k * 1.2)
  cam.up.set(0, 1, 0); cam.lookAt(olha); if (treme > 0) { treme -= dt; cam.position.x += (Math.random() - 0.5) * treme * 0.7; cam.position.y += (Math.random() - 0.5) * treme * 0.7 }
}
function etiquetas() {
  for (const p of corpos()) {
    const d = Math.abs(p.s - eu.s), el = p.b3.tag; const w = p.v || p; v.set(w.x, w.y + 2.35, -w.s).project(cam)
    el.hidden = !(d < (p.id || p === eu ? 45 : 13)) || p.morto > 0 || v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05; if (!el.hidden) el.style.transform = `translate(-50%,-100%) translate(${((v.x + 1) * innerWidth) / 2}px,${((1 - v.y) * innerHeight) / 2}px)`
  }
}
function placar() {
  const l = classificar(); $('lugar').textContent = $t`${l.indexOf(eu) + 1}º de ${l.length}`; $('tempo').textContent = fmt(eu.f || Math.max(1, tempo() * 1000))
  const tr = $('trilho'); while (tr.children.length < l.length) tr.append(document.createElement('i')); while (tr.children.length > l.length) tr.lastChild.remove()
  if ($('marcos').dataset.f !== String(prova.fi)) { $('marcos').dataset.f = prova.fi; $('marcos').textContent = ''; for (const [s] of mundo.f.voltas.slice(1)) { const m = document.createElement('u'); m.style.left = `${(s / mundo.f.chegada) * 100}%`; $('marcos').append(m) } }
  corpos().forEach((p, i) => { const e = tr.children[i]; e.style.left = `${Math.min(1, Math.max(0, p.s / mundo.f.chegada)) * 100}%`; e.style.background = p.cor; e.className = p === eu ? 'eu' : '' })
}
function quadro() {
  requestAnimationFrame(quadro)
  const n = agora(), dt = Math.min(0.1, Math.max(0.001, (n - antes) / 1000)); antes = n
  simular(dt); for (const o of outras.values()) seguir(o, dt); if (!conduz()) for (const b of bots) seguir(b, dt)
  const t = prova.fase === 'espera' ? n / 1000 : tempo()
  if (prova.fase === 'jogo') { const c = Math.ceil(-tempo()); if (c !== ultimaConta && c <= 3 && c >= 0 && ultimaConta > 0) { ultimaConta = c; gritar(c ? String(c) : $t('Já!'), c ? 0.9 : 0.8); Som.efeito(c ? 'conta' : 'ja') } }
  Som.ritmo.bpm = prova.fase === 'jogo' && tempo() > 0 ? (eu.s > mundo.f.chegada * 0.8 ? 168 : 150) : 118; Som.ritmo.tom = [0, 3, -4, -2][prova.fi]
  if (gritoAte && n > gritoAte) { $('grito').textContent = ''; gritoAte = 0 }
  // quem vem pela rede não traz o evento da pancada: o próprio boneco avisa
  for (const p of corpos()) { p.b3.mover(p, dt, t, Math.abs(p.s - eu.s)); if (p.b3.apanhou() && p.a && Math.abs(p.s - eu.s) < 30) imp.estalo(p.x, p.y + 1, p.s, 1.1) }
  // poeirinha de quem está correndo de verdade
  if (eu.chao && !eu.f && Math.hypot(eu.vx, eu.vs) > 6.5 && (passada -= dt) < 0) { passada = 0.17; const w = eu.v || eu; imp.poeira(w.x - eu.vx * 0.05, w.y, w.s - eu.vs * 0.05, 1, 0.5, 0.12) }
  if (eu.chao && eu.peixe > 0 && (passada -= dt) < 0) { passada = 0.05; const w = eu.v || eu; imp.poeira(w.x, w.y, w.s, 2, 1.4, 0.13) }
  imp.mover(dt)
  let h = null; for (const c of mundo.f.chao) { const q = K.topo(c, eu.x, eu.s, t, 0.2, mundo); if (q !== null && q < eu.y + 0.3 && (h === null || q > h)) h = q }
  cen.alvo.visible = !eu.chao && h !== null && !(eu.morto > 0); if (h !== null) cen.alvo.position.set((eu.v || eu).x, h + 0.05, -(eu.v || eu).s)
  camera(dt); cen.atualizar(t - (1 / 60), dt, mundo, aberto(), { volta: eu.volta, s: (eu.v || eu).s, y: Math.max(0, (eu.v || eu).y) }); etiquetas()
  // cada trecho diz o que fazer, uma vez por prova
  if (prova.fase === 'jogo') { const d = mundo.f.dicas, i = d.findLastIndex(([s]) => eu.s >= s); if (i > dicaVista) { dicaVista = i; dicaAte = n + 2600; $('trecho').textContent = d[i][1]; $('trecho').classList.add('v') } if (eu.volta > voltaVista) { voltaVista = eu.volta; Som.efeito('volta'); cen.estourar(eu.x, eu.y + 1.5, eu.s, 24, cen.LISTA, 7) } }
  if (dicaAte && (n > dicaAte || prova.fase !== 'jogo')) { dicaAte = 0; $('trecho').classList.remove('v') }
  if ((hud -= dt) < 0) { hud = 0.12; if (prova.fase !== 'espera') placar() }
  cen.desenhar(dt)
}
try { await document.fonts.load('150px "Bagel Fat One"', $t('Largada')) } catch {}
trocarPista(0); desenharEscolhas()
eu.b3 = criarBoneco(cen.cena, { nome: NOME, cor: COR, chapeu: CHAPEU, eu: true })
sala.aoMudar(); if (!COM_GENTE) textoEspera()
requestAnimationFrame(quadro)
