import { DT, H, nasce, passo, passoRota, esbarra } from './fisica.js'
import { ABERTURA, TREINO, MAPAS, monta, ventando } from './mapas.js'
import { pose, anima, esquilo, desenhaNoz } from './esquilo.js'
import { pintaFundo, pintaMapa, pintaToca, TEMAS } from './cenario.js'
import { ROTAS } from './rotas.js'
import { som } from './som.js'
import { sala, ONLINE, COR, TEMPO, avisar, aoVirar, quem, sorteia, sorteiaMapa, pronto, posicao, cheguei } from './sala.js'

const $ = (id) => document.getElementById(id), tela = $('tela'), g = tela.getContext('2d')
const params = new URLSearchParams(location.search)
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches
const num = (v, n = 1) => $idioma === 'en' ? v.toFixed(n) : v.toFixed(n).replace('.', ',')

// ---------- controles: com as duas setas apertadas, vale a última; soltou, volta a valer a outra ----------
const lados = [], ctl = { pulo: false, segura: 0, rapido: 0 }
const poe = (d) => { if (!lados.includes(d)) { lados.push(d); ctl.rapido = d } }, tira = (d) => { const i = lados.indexOf(d); if (i >= 0) lados.splice(i, 1) }
const TECLAS = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: 0, KeyW: 0, Space: 0 }, baixas = new Set()
addEventListener('keydown', (e) => {
  if (modo === 'menu' || !(e.code in TECLAS) || e.ctrlKey || e.metaKey || e.target.matches('input')) return
  if (e.target.matches('button') && e.code === 'Space') e.target.blur()
  e.preventDefault(); if (e.repeat || baixas.has(e.code)) return
  baixas.add(e.code); const d = TECLAS[e.code]; if (d) poe(d); else { ctl.pulo = true; ctl.segura = 1 }
})
addEventListener('keyup', (e) => {
  if (!baixas.delete(e.code)) return
  const d = TECLAS[e.code], outra = [...baixas].some(k => TECLAS[k] === d); if (outra) return
  if (d) tira(d); else ctl.segura = 0
})
const solta = () => { baixas.clear(); dedos.clear(); lados.length = 0; ctl.pulo = false; ctl.segura = 0; acende() }
addEventListener('blur', solta); document.addEventListener('visibilitychange', solta)
// No celular cada polegar tem uma seta e um pular em cima dela, e vale qualquer ponto daquele canto da tela.
// Pra escalar, um segura a seta do tronco e o outro desliza do pular pra seta de fora, num movimento só
const dedos = new Map(), BOT = { esq: -1, puE: 0, dir: 1, puD: 0 }; let doisLados = 0
const acende = () => { for (const id in BOT) $(id).classList.toggle('sim', [...dedos.values()].includes(id)) }
function dedo(e, lado, fim) {
  const era = dedos.get(e.pointerId), seta = lado < 0 ? 'esq' : 'dir', id = fim ? null : e.clientY < $(seta).getBoundingClientRect().top - 4 ? (lado < 0 ? 'puE' : 'puD') : seta
  if (id === era) return
  dedos.delete(e.pointerId)
  if (era && ![...dedos.values()].some(o => BOT[o] === BOT[era])) BOT[era] ? tira(BOT[era]) : ctl.segura = 0
  if (id) { dedos.set(e.pointerId, id); if (BOT[id]) { poe(BOT[id]); doisLados = t } else { ctl.pulo = true; ctl.segura = 1 } }
  acende()
}
for (const [id, lado] of [['cantoE', -1], ['cantoD', 1]]) {
  const z = $(id)
  z.addEventListener('pointerdown', (e) => { e.preventDefault(); try { z.setPointerCapture(e.pointerId) } catch {} dedo(e, lado) })
  z.addEventListener('pointermove', (e) => { if (dedos.has(e.pointerId)) dedo(e, lado) })
  for (const ev of ['pointerup', 'pointercancel']) z.addEventListener(ev, (e) => dedo(e, lado, true))
  z.addEventListener('contextmenu', (e) => e.preventDefault())
}
function le() {
  // no vidro o dedo demora mais a levantar que na tecla: no tronco, o toque pra fora conta no máximo 0,14 s se a outra seta continua apertada
  const volta = dedos.size > 1 && lados.length > 1 && eu.casca && !eu.chao && t - doisLados > .14
  const d = ctl.rapido || (volta ? lados[0] : lados.at(-1)) || 0, c = { d, pulo: ctl.pulo, segura: !!ctl.segura }
  ctl.rapido = 0; ctl.pulo = false; return c
}

// ---------- estado ----------
let modo = 'menu', pausa = 0, fim = false, mapa, eu, p, fase = 'joga', tFase = 0, relogio = 0, t = 0, rodada = 0, seguidos = 0, noite = false
let voltou = -9, seq = 0, contato = null, pegas = new Set(), textos = [], po = [], folhas = [], aviso = 0
const recordes = {}
let ultimo = -1, bots = [], chegou = []
// com gente: a rodada que estou vendo, se estou nela, se já cheguei, e quem eu acompanho quando só assisto
let rodadaVista = -1, dentro = true, naToca = false, entrando = false, olho = 0, listaVista = ''
const NOMES = ['Pipoca', 'Paçoca', 'Canela', 'Farofa', 'Jujuba', 'Cacau', 'Amendoim', 'Bolota']
const demo = { liga: true, e: null, p: null, t: 0, q: 0, mostra: [0, 0, 0] }

function comeca(m, nova) {
  mapa = m; eu = nasce(...m.ini); eu.lado = m.espelho ? -1 : 1; if (ONLINE && modo === 'mapas' && sala.gente.length > 1) eu.x += (sala.gente.indexOf(sala.eu) % 5 - 2) * .6; p = pose(); contato = null; seq = 0; textos = []; po = []; relogio = 0; cam.pronta = false
  chegou = []; if (modo === 'mapas') quadro_()
  // nos mapas comuns cada um segue um caminho gravado, no seu passo; onde se esbarra, eles pensam na hora
  const livres = sorteia([0, 1, 2, 3, 5, 6, 7].filter(c => c !== COR)), R = ROTAS[m.id + (m.espelho ? '-e' : '')]
  bots = modo === 'treino' || modo === 'mapas' && ONLINE && sala.gente.length > 1 ? [] : livres.slice(0, modo === 'menu' ? 4 : 5).map((cor, i) => ({ cor, nome: NOMES[cor], e: nasce(m.ini[0] + (m.espelho ? 1 : -1) * (i * .5 - .8), m.ini[1]), p: pose(), f: .62 + Math.random() * .3, pausa: .2 + i * (R ? 1.1 : .55) + Math.random(), rota: R && (R[Math.random() < .4 ? 1 : 0] || R[0]), n: -1, quadro: 0, passo: .74 + Math.random() * .2, conta: 0 }))
  som.ambiente(m.tema); if (nova) pinta()
}
function menu() { if (ONLINE) pronto(false); entrando = false; modo = 'menu'; noite = false; fase = 'joga'; diz(''); comeca(monta(ABERTURA), false); nasceDemo(); demo.liga = true; hud(); pinta() }
function treino() { if (ONLINE) pronto(false); entrando = false; modo = 'treino'; noite = false; fase = 'joga'; pegas = new Set(); comeca(monta(TREINO), true); nasceDemo(); demo.liga = true; hud(); diz('') }
function proximo(forca) {
  modo = 'mapas'; dentro = true; naToca = false
  const m = forca || sorteiaMapa(++rodada, ultimo); ultimo = m.i; noite = !!m.n
  comeca(monta(MAPAS[m.i], !!m.e), true); fase = 'conta'; tFase = 0; aviso = 0; hud()
}
// com gente, quem manda no mapa, na fase e no relógio é o retrato da sala
function sincroniza() {
  const r = sala.r
  if (entrando) {
    if (!r || r.f === 'junta') { $('jogar').textContent = sala.gente.length > 1 && r ? $t`Esperando ${r.pr} de ${sala.gente.length}` : $t('Jogar'); return }
    entrando = false; modo = 'mapas'; rodadaVista = -1
  }
  if (modo !== 'mapas' || !r) return
  if (r.f === 'junta') { menu(); return }
  if (r.k !== rodadaVista) {
    rodadaVista = r.k; naToca = false; listaVista = ''; noite = r.n; ultimo = r.i; olho = 0; diz(''); comeca(monta(MAPAS[r.i], r.e), true); fase = r.f; tFase = r.tf; aviso = 0
    dentro = r.f === 'conta' || r.d.includes(sala.eu); hud()
  }
  if (r.f !== 'conta') dentro = r.d.includes(sala.eu)
  sala.minha = dentro ? r.k : sala.minha
  const f = r.f === 'conta' && r.tf >= 3 ? 'joga' : r.f, com = r.d.length > 1 || !dentro
  if (Math.abs(relogio - r.rel) > .25) relogio = r.rel
  if (f !== fase) {
    if (fase === 'conta') diz('')
    fase = f; tFase = r.tf; if (f === 'joga' && ctl.segura) ctl.pulo = false
    if (f === 'placar' && dentro) { const l = r.ch.findIndex(c => c[0] === sala.eu) + 1; if (!l) { seguidos = 0; diz($t('Tempo!'), mapa.nome, $t('Próximo mapa chegando')) } else if (r.d.length > 1) diz(l === 1 ? $t('1º lugar!') : $t`${$ord(l)} lugar`, `${num(r.ch[l - 1][1])} s`, $t('Próximo mapa chegando')); if (r.d.length > 1) avisar({ tipo: 'recreio:resultado', lugar: l }) }
    if (f === 'placar' && !dentro) diz($t('Próximo mapa chegando'))
  } else if (Math.abs(tFase - r.tf) > .3) tFase = r.tf
  if (com) {
    const marca = JSON.stringify(r.ch); if (marca === listaVista) return
    const antes = chegou.length; listaVista = marca; chegou = r.ch.map(([id, tempo]) => ({ ...(quem(id) || { nome: $t('Alguém'), cor: 0 }), tempo, eu: id === sala.eu })); quadro_()
    if (chegou.length > antes) { const u = r.ch.find(c => !vistosCh.has(r.k + c[0])); for (const c of r.ch) vistosCh.add(r.k + c[0]); if (u && u[0] !== sala.eu) { som.outro(); solo(12, mapa.toca[0], mapa.toca[1] + 1, '#ffce2e') } }
    const l = r.ch.findIndex(c => c[0] === sala.eu) + 1; if (l && naToca) diz(l === 1 ? $t('1º lugar!') : $t`${$ord(l)} lugar`, `${num(r.ch[l - 1][1])} s`, r.f === 'joga' ? $t('Agora é torcer pra quem falta') : $t('Próximo mapa chegando'))
  }
}
const vistosCh = new Set()
const naRodada = () => { const r = sala.r, l = []; if (ONLINE && modo === 'mapas' && r) for (const [id, o] of sala.outros) if (o.e && o.vivo && r.d.includes(id) && !r.ch.some(c => c[0] === id)) l.push(o); return l }
// os esquilos das outras pessoas: andam até onde elas disseram que estão, adiantando o atraso da rede
function outros() {
  const agora = performance.now(), r = sala.r
  for (const o of sala.outros.values()) {
    const a = o.alvo, idade = a ? (agora - a.t) / 1000 : 9; o.vivo = a && a.k === r?.k && idade < 4; if (!o.vivo) { o.e = null; continue }
    const q = Math.min(.18, idade), x = a.x + a.vx * q, y = a.y + (a.j & 1 ? 0 : a.vy * q - 20 * q * q), antes = o.e
    if (!o.e || Math.hypot(x - o.e.x, y - o.e.y) > 5) { o.e = { ...nasce(x, y), ar: 0 }; o.p ||= pose() }
    const e = o.e, chao = a.j & 1, par = (a.j >> 1 & 3) - 1, fez = []
    if (antes && e.chao && !chao && a.vy > 3) fez.push('pulo'); if (antes && !e.chao && chao) fez.push('chao'); if (e.par && !par && a.vy > 3) fez.push('chute')
    e.x += (x - e.x) * .34; e.y += (y - e.y) * .4; e.vx = a.vx; e.vy = a.vy
    e.chao = chao; e.par = par; e.tipo = 'casca'; e.tem = a.j >> 3 & 1; e.noz = a.j >> 4 & 1; e.plana = a.j >> 5 & 1; e.lado = a.j >> 6 & 1 ? 1 : -1
    anima(o.p, e, fez, DT)
  }
}
let vez = 0
function conto() {
  if (++vez % 4 || sala.gente.length < 2 || !dentro || naToca || fase === 'placar') return
  const c = (v) => Math.round(v * 100) / 100
  posicao([sala.r.k, c(eu.x), c(eu.y), c(eu.vx), c(eu.vy), (eu.chao ? 1 : 0) | (eu.par + 1) << 1 | (eu.tem ? 8 : 0) | (eu.noz ? 16 : 0) | (eu.plana ? 32 : 0) | (eu.lado > 0 ? 64 : 0)])
}
const nasceDemo = () => { demo.e = nasce((mapa.muro || 20) - 3.2, 2.5); demo.p = pose(); demo.t = -1 }

// ---------- tela e câmera ----------
let w, h, dpr, s, M, pad, fundo, chapa, cam = { x: 20, y: 0, pronta: false }
let teto = 21
const ALTO = 18, toque = matchMedia('(pointer:coarse)').matches || params.has('toque')
document.body.classList.toggle('toque', toque)
function pinta() {
  w = innerWidth; h = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); tela.width = w * dpr; tela.height = h * dpr
  pad = toque && h > w ? 196 : 0
  const cabe = Math.min(w / 40, (h - pad) / ALTO); s = cabe < 22 ? Math.max(cabe, Math.min(30, Math.max(21, (h - pad) / 14))) : cabe
  if (modo === 'menu') { pad = h > w ? h * .2 : h * .06; s = h > w ? Math.max(23, h / 30) : Math.max(w / 31, h / 15) }
  M = Math.ceil(Math.max(0, (w / s - 40) / 2)) ; cam.pronta = false
  fundo = pintaFundo(w * dpr, h * dpr, mapa.tema, noite, mapa.id); chapa = pintaMapa(mapa, s * dpr, M, teto = modo === 'menu' ? 27 : ALTO + 3, noite)
}
addEventListener('resize', () => { pinta() }); aoVirar(() => solta())
// quem está assistindo acompanha alguém que ainda corre
const alvoCam = () => { const l = ONLINE && modo === 'mapas' && (!dentro || naToca) ? naRodada() : []; return l.length ? l[((olho % l.length) + l.length) % l.length].e : eu }
function camera(dt) {
  const quemVejo = alvoCam()
  const vw = w / s, vh = (h - pad) / s, ax = vw >= 40 ? 20 : Math.max(vw / 2, Math.min(40 - vw / 2, modo === 'menu' ? (h > w ? 27 : 19.5) : quemVejo.x + quemVejo.lado * 1.5)), ay = vh >= ALTO ? 0 : Math.max(0, Math.min(ALTO - vh, (modo === 'menu' ? 0 : quemVejo.y) - vh * .45))
  const k = cam.pronta ? 1 - Math.exp(-dt * 5) : 1; cam.x += (ax - cam.x) * k; cam.y += (ay - cam.y) * k; cam.pronta = true
}
const X = (x) => (x - cam.x) * s + w / 2, Y = (y) => h - pad - (y - cam.y) * s

// ---------- regras ----------
const perto = (a, q, r = .95) => Math.abs(a.x - q[0]) < r && Math.abs(a.y - q[1]) < r
const solo = (n, x, y, cor = '#e8c79a') => { if (!calmo) for (let i = 0; i < n; i++) po.push({ x, y, vx: (Math.random() - .5) * 4, vy: Math.random() * 3, t: 0, r: .07 + Math.random() * .12, cor }) }
const letra = (txt, cor, x = eu.x, y = eu.y + 1.5) => { textos = textos.filter(o => o.y > y + .9 || o.t > .25 && o.y < y - .9); textos.push({ txt, cor, x, y, t: 0 }) }

const emMadeira = () => mapa.R.some(r => !r.terra && Math.abs(r.y + r.h - (eu.y - H)) < .05 && eu.x > r.x - .4 && eu.x < r.x + r.w + .4)
let andou = 0, olhou = 0
function aconteceu(fez, c) {
  for (const f of fez) {
    if (f === 'pulo') { som.pulo(); solo(4, eu.x, eu.y - H) }
    if (f === 'chute') { som.chute(seq, eu.folha); solo(5, eu.x + eu.casca * .4, eu.y - .3); contato ??= { y: eu.y } }
    if (f === 'gruda') {
      som.gruda(eu.folha); solo(3, eu.x + eu.par * .4, eu.y)
      if (contato) { const g = eu.y - contato.y; if (g > .1) seq++; if (modo === 'treino') letra(g > .1 ? `+${num(g)}` : $t('volte antes'), g > .1 ? '#fff' : '#ffd0bd')
        if (seq === 4 && modo === 'treino' && demo.liga) { demo.liga = false; hud(); letra($t('Pegou o jeito!'), '#ffce2e', eu.x, eu.y + 3) } }
      contato = { y: eu.y }
    }
    if (f === 'raspa' || f === 'cedo') { seq = 0; contato = null; som.arranha(); solo(3, eu.x + eu.par * .4, eu.y); if (modo === 'treino') letra(f === 'cedo' ? $t('↑ cedo demais') : $t('saia mais da parede'), '#ffd0bd') }
    if (f === 'plana') som.plana()
    if (f === 'mola') { som.mola(); solo(8, eu.x, eu.y - H, '#fff3d0'); seq = 0; contato = null }
    if (f === 'chao') { som.chao(emMadeira()); if (eu.vy <= 0) solo(3, eu.x, eu.y - H); seq = 0; contato = null }
  }
}
function tique() {
  t += DT; tFase += DT; if (ONLINE) { sincroniza(); outros() }
  const c = le(), rede = ONLINE && modo === 'mapas', vale = !rede || dentro && !naToca, anda = fase === 'joga' && modo !== 'menu' && vale, corre = fase === 'joga' && modo !== 'menu' || fase === 'placar' && fim
  if (fase === 'conta') {
    const n = 3 - Math.floor(tFase); if (n !== aviso) { aviso = n; som.conta(n <= 0); diz(n > 0 ? String(n) : '', n > 0 ? mapa.nome : '', n > 0 ? mapa.dica : '') }
    if (tFase >= 3 && !rede) { fase = 'joga'; tFase = 0; if (ctl.segura) ctl.pulo = false }
  }
  if (fase === 'placar' && tFase > 4.5 && !rede) { diz(''); proximo(); return }
  const sopra = mapa.vento && ventando(relogio), antes = eu.noz
  const fez = vale ? passo(eu, anda ? c : { d: 0 }, mapa.R, sopra ? mapa.vento : null) : []
  if (!vale && c.d && c.d !== olhou) olho += c.d
  olhou = c.d
  for (const b of bots) if (!b.fim) b.rota ? segue(b, corre) : anima(b.p, b.e, passo(b.e, corre || modo === 'menu' ? pensa(b) : { d: 0 }, mapa.R), DT)
  if (mapa.colide) esbarra([...(fase === 'placar' || !vale ? [] : [eu]), ...bots.filter(b => !b.fim).map(b => b.e), ...naRodada().map(o => ({ ...o.e }))])   // com gente, cada um resolve só o próprio empurrão
  aconteceu(fez, c); anima(p, eu, fez, DT); if (rede) conto()
  if (anda && eu.chao && (andou += Math.abs(eu.vx) * DT) > 1.9) { andou = 0; som.passo(emMadeira()) }
  eu.x = Math.max(.4, Math.min(39.6, eu.x))
  som.vento(sopra ? .16 : 0)
  if (eu.par && eu.tipo === 'casca' && eu.vy < -2 && !calmo && Math.random() < .3) solo(1, eu.x + eu.par * .4, eu.y - .3)

  if (anda && eu.y < -2) { som.cai(mapa.tema === 'lago' || mapa.tema === 'mata'); const r = relogio; eu = nasce(...mapa.ini); p = pose(); seq = 0; contato = null; relogio = r; voltou = t; if (modo === 'mapas') { seguidos = 0; letra($t('De volta à largada'), '#fff') } }
  if (modo === 'menu') { if (++demo.q % 2 === 0) demonstra() }
  else if (modo === 'treino') {
    mapa.nozes.forEach((q, i) => { if (!pegas.has(i) && perto(eu, q)) { pegas.add(i); som.noz(); pausa = .06; solo(10, ...q, '#ffce2e'); letra(pegas.size === 3 ? $t('As três! Vá para os mapas') : $t`${pegas.size} de 3 nozes`, '#ffce2e', q[0], q[1] + 1); hud() } })
    if (demo.liga && ++demo.q % 2 === 0) { demonstra() }
  }
  if (modo === 'mapas' && corre) relogio += DT
  if (modo === 'mapas' && anda) {
    if (!eu.noz && perto(eu, mapa.noz)) { eu.noz = 1; som.noz(); pausa = .06; solo(10, ...mapa.noz, '#ffce2e'); letra($t('Agora leve até a toca'), '#ffce2e') }
    if (eu.noz && antes && perto(eu, [mapa.toca[0], mapa.toca[1] + .5])) {
      const k = mapa.id + mapa.espelho, novo = !recordes[k] || relogio < recordes[k]; if (novo) recordes[k] = relogio
      seguidos++; if (rede) { naToca = true; cheguei(sala.r.k, relogio) } else { fase = 'placar'; tFase = 0 }
      fim = true; if (!rede || sala.r.d.length === 1) chega({ cor: COR, nome: $t('Você'), eu: true }); som.toca(); solo(24, mapa.toca[0], mapa.toca[1] + 1, '#ffce2e'); eu.noz = 0
      if (!rede || sala.r.d.length === 1) diz(chegou.length === 1 ? $t('1º lugar!') : $t`${$ord(chegou.length)} lugar`, `${num(relogio)} s`, seguidos > 1 ? $t`${seguidos} mapas seguidos. O rabo cresceu!` : novo ? $t('Seu melhor tempo aqui') : $t`Seu melhor aqui: ${num(recordes[k])} s`)
    } else if (!rede && relogio >= TEMPO) { seguidos = 0; fase = 'placar'; fim = false; tFase = 0; diz($t('Tempo!'), mapa.nome, $t('Próximo mapa chegando')) }
  }
  for (const o of po) { o.t += DT; o.x += o.vx * DT; o.y += o.vy * DT; o.vy -= 9 * DT } po = po.filter(o => o.t < .5)
  for (const o of textos) { o.t += DT; o.y += DT * .9 } textos = textos.filter(o => o.t < 1.1)
  if (mapa.vento && !calmo) { if (sopra && folhas.length < 46) folhas.push({ x: mapa.vento.x0 + Math.random() * (mapa.vento.x1 - mapa.vento.x0), y: -1 - Math.random() * 3, v: 6 + Math.random() * 5, a: Math.random() * 6 }); for (const f of folhas) { f.y += f.v * DT * (sopra ? 1 : .5); f.a += DT * 4 } folhas = folhas.filter(f => f.y < mapa.vento.topo + 1.5) } else folhas = []
}
// anota quem entrou na toca: ordem e tempo
function chega(q) { chegou.push({ ...q, tempo: relogio }); quadro_() }
function quadro_() {
  $('chegada').hidden = modo !== 'mapas' || !chegou.length
  $('lista').replaceChildren(...chegou.map((q, i) => { const li = document.createElement('li'), n = document.createElement('b'), c = document.createElement('i'), o = document.createElement('span'), s = document.createElement('time'); if (q.eu) li.className = 'eu'; n.textContent = i + 1; c.style.background = BONECOS[q.cor].cor; o.textContent = q.nome; s.textContent = num(q.tempo); li.append(n, c, o, s); return li }))
}
// o caminho gravado, um quadro por vez; o passo de cada um deixa uns mais lentos
function segue(b, anda) {
  if (!anda || (b.pausa -= DT) > 0) { anima(b.p, b.e, passo(b.e, { d: 0 }, mapa.R), DT); return }
  if (b.n < 0) { b.n = 0; b.e = nasce(...mapa.ini) }
  if ((b.conta += b.passo) < 1) return
  b.conta -= 1; const k = +b.rota.s[b.n]; if (!b.quadro && k % 3 === 2) { b.e.espera = 1; b.e.buf = 0 }
  anima(b.p, b.e, passo(b.e, { d: Math.floor(k / 3) - 1, pulo: k % 3 === 1 && !b.quadro, segura: k % 3 === 2 }, mapa.R, b.rota.vento ? mapa.vento : null), DT)
  if (++b.quadro === 4) { b.quadro = 0; b.n++; if (perto(b.e, mapa.noz, .9)) b.e.noz = 1; if (b.n >= b.rota.s.length) entra(b) }
}
function entra(b) { b.fim = true; solo(12, mapa.toca[0], mapa.toca[1] + 1, '#ffce2e'); chega({ cor: b.cor, nome: b.nome }); som.outro() }
// quem atravessa a ponte com você: vai até a noz, volta, pula buraco e o que estiver na frente
function pensa(b) {
  const e = b.e; if ((b.pausa -= DT) > 0) return { d: 0 }
  if (e.y < -2) { Object.assign(e, nasce(...mapa.ini)); b.pausa = .8; return { d: 0 } }
  const q = e.noz ? [mapa.toca[0], mapa.toca[1] + .5] : mapa.noz
  if (perto(e, q)) { if (e.noz && modo === 'mapas') { entra(b); return { d: 0 } } e.noz = e.noz ? 0 : 1; b.pausa = .3 + Math.random() * .8; b.f = .62 + Math.random() * .3 }
  const d = Math.sign(q[0] - e.x), x = e.x + d * .75, firme = mapa.R.some(r => x > r.x && x < r.x + r.w && r.y + r.h < e.y && r.y + r.h > e.y - 1.2)
  const pulo = e.chao && (!firme || e.par || Math.random() < .004)
  return { d: Math.abs(e.vx) < 8 * b.f || !e.chao ? d : 0, pulo, segura: false }
}
// o esquilo que ensina: na metade da velocidade, com as teclas à mostra
function demonstra() {
  const e = demo.e, k = demo.t; let c = { d: 1, pulo: false, segura: false }
  if (k < 0) { if (e.chao && e.x > (mapa.muro || 20) - 1.6) { c.pulo = true } if (e.par && e.tem && !e.chao) demo.t = 0 }
  else { if (k === 16) c.pulo = true; if (k >= 16 && k < 24) c.segura = true; if (k >= 19 && k < 27) c.d = -1; demo.t++; if (k > 27 && e.par && e.tem) demo.t = 0 }
  const fez = passo(e, c, mapa.R); anima(demo.p, e, fez, DT)
  demo.mostra = [c.d < 0 ? 1 : 0, c.pulo || c.segura ? 1 : 0, c.d > 0 ? 1 : 0]
  if (e.y > 14 || e.x > (mapa.muro || 20) + .6 || k > 120) nasceDemo()
}

// ---------- desenho ----------
function desenha(dt) {
  camera(dt); g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const par = (cam.x - 20) * s * .12; g.drawImage(fundo, 0, 0, fundo.width, fundo.height, -Math.abs(w * .03) - par * .3, 0, w * 1.06, h)
  vida(dt)
  if (mapa.toca) pintaToca(g, X(mapa.toca[0]), Y(mapa.toca[1]), s, eu.noz, mapa.tema)
  g.drawImage(chapa, X(-M), Y(teto), chapa.width / dpr, chapa.height / dpr)
  const baixo = Y(-4); if (baixo < h) { g.fillStyle = TEMAS[mapa.tema].terra[0]; for (const b of mapa.R) if (b.terra && b.y <= 0) { const x0 = b.x <= 0 ? -5 : X(b.x), x1 = b.x + b.w >= 40 ? w + 5 : X(b.x + b.w); g.fillRect(x0, baixo - 2, x1 - x0, h - baixo + 4) } }
  const k = s * 1.1 / 67
  if (mapa.vento) { const x0 = X(mapa.vento.x0), x1 = X(mapa.vento.x1), q = g.createLinearGradient(x0, 0, x1, 0), a = ventando(relogio) ? .26 : .08; q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x0, 0, x1 - x0, h); for (const f of folhas) { g.save(); g.translate(X(f.x + Math.sin(f.a) * .3), Y(f.y)); g.rotate(f.a); g.fillStyle = ['#96c45b', '#ffce2e', '#ef8a40'][Math.floor(f.v * 7) % 3]; g.beginPath(); g.ellipse(0, 0, s * .18, s * .09, 0, 0, 7); g.fill(); g.restore() } }
  const bal = Math.sin(t * 2.4) * .08
  if (mapa.noz && !eu.noz && fase !== 'placar') brilho(mapa.noz, bal)
  mapa.nozes?.forEach((q, i) => { if (!pegas.has(i)) brilho(q, bal) })
  if (mapa.placas) for (const [x, n] of mapa.placas) placa(X(x), Y(0) - s * .95, n)
  if (modo !== 'mapas' && demo.liga) {
    g.globalAlpha = modo === 'menu' ? 1 : .62; esquilo(g, demo.e, demo.p, X(demo.e.x), Y(demo.e.y - H), k, { cor: modo === 'menu' ? COR : 5, t }); g.globalAlpha = 1
    const q = Math.max(22, s * .86), bx = X(demo.e.x) - q * 5, by = Y(demo.e.y) - q * .6;
    ['←', '↑', '→'].forEach((n, i) => tecla(bx + i * (q + 7), by, q, n, demo.mostra[i]))
  }
  for (const b of bots) if (!b.fim) { g.globalAlpha = apaga(b.e); esquilo(g, b.e, b.p, X(b.e.x), Y(b.e.y - H), k, { cor: b.cor, t: t + b.cor }); if (modo === 'mapas' && !colado(b.e)) apelido(b.nome, X(b.e.x), Y(b.e.y + 1.15)) } g.globalAlpha = 1
  for (const o of naRodada()) { g.globalAlpha = apaga(o.e); esquilo(g, o.e, o.p, X(o.e.x), Y(o.e.y - H), k, { cor: o.cor, t: t + o.cor }); if (!colado(o.e)) apelido(o.nome, X(o.e.x), Y(o.e.y + 1.15)) } g.globalAlpha = 1
  for (const o of po) { g.globalAlpha = .8 * (1 - o.t / .5); g.fillStyle = o.cor; g.beginPath(); g.arc(X(o.x), Y(o.y), o.r * s * (1 + o.t), 0, 7); g.fill() } g.globalAlpha = 1
  const some = ONLINE && modo === 'mapas' && (!dentro || naToca) ? 0 : fase === 'placar' && mapa.toca && seguidos ? Math.max(0, 1 - tFase * 2.5) : 1
  if (some > 0 && modo !== 'menu') { g.globalAlpha = some; esquilo(g, eu, p, X(eu.x), Y(eu.y - H), k, { cor: COR, t, cauda: Math.min(1.5, 1 + seguidos * .06) }); g.globalAlpha = 1 }
  const marca = some > 0 && modo === 'mapas' && fase !== 'placar'
  if (noite) escuro()
  if (marca) souEu()
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'
  for (const o of textos) { g.globalAlpha = Math.min(1, (1.1 - o.t) * 3); g.font = `${Math.max(19, s * .8)}px "Lilita One",sans-serif`; const mw = g.measureText(o.txt).width / 2 + 10, x = Math.max(mw, Math.min(w - mw, X(o.x))); g.strokeStyle = '#2a140b'; g.lineWidth = Math.max(5, s * .18); g.strokeText(o.txt, x, Y(o.y)); g.fillStyle = o.cor; g.fillText(o.txt, x, Y(o.y)) } g.globalAlpha = 1
  anuncia()
  // noz fora da tela: seta na beirada
  const alvo = mapa.noz && (eu.noz ? [mapa.toca[0], mapa.toca[1] + 1] : mapa.noz)
  if (alvo && fase !== 'placar' && dentro && !naToca) { const x = X(alvo[0]), y = Y(alvo[1]); if (x < 0 || x > w || y < 0) { const ax = Math.max(30, Math.min(w - 30, x)), ay = Math.max(104, Math.min(h - pad - 60, y)), a = Math.atan2(y - ay, x - ax); g.save(); g.translate(ax, ay); g.fillStyle = '#ffce2e'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.rotate(a); g.fillStyle = '#3a1d10'; g.beginPath(); g.moveTo(10, 0); g.lineTo(-5, -8); g.lineTo(-5, 8); g.fill(); g.restore() } }
}
// o que passa voando em cada lugar
let ares = [], aresDe = ''
function vida(dt) {
  if (calmo) return
  const T = mapa.tema, n = { campo: 7, outono: 26, caverna: 34, montanha: 4, lago: 6, cidade: 5, mata: 20, inverno: 60 }[T]; if (aresDe !== T) { aresDe = T; ares = Array.from({ length: n }, (_, i) => ({ x: Math.random(), y: Math.random(), f: Math.random() * 6, k: .6 + Math.random() * .8, i })) }
  for (const o of ares) {
    o.f += dt * o.k; const x = ((o.x + 2) % 1.2 - .1) * w, y = ((o.y + 2) % 1.1 - .05) * h
    if (T === 'outono') { o.y += dt * .05 * o.k; o.x += Math.sin(o.f) * dt * .03 + dt * .01; g.save(); g.translate(x, y); g.rotate(o.f * 1.4); g.scale(1, .55 + .45 * Math.sin(o.f * 2)); g.fillStyle = ['#d9572f', '#f0a030', '#96525a'][o.i % 3]; g.beginPath(); g.moveTo(0, -8 * o.k); g.quadraticCurveTo(8 * o.k, -1, 0, 9 * o.k); g.quadraticCurveTo(-8 * o.k, -1, 0, -8 * o.k); g.fill(); g.restore() }
    else if (T === 'caverna') { o.y -= dt * .018 * o.k; o.x += Math.sin(o.f) * dt * .01; const a = .35 + .35 * Math.sin(o.f * 2); g.fillStyle = ['#7df0cf', '#ffe9b0', '#9fd4ff'][o.i % 3]; g.globalAlpha = a * .3; g.beginPath(); g.arc(x, y, 8 * o.k, 0, 7); g.fill(); g.globalAlpha = a + .2; g.beginPath(); g.arc(x, y, 2.4 * o.k, 0, 7); g.fill(); g.globalAlpha = 1 }
    else if (T === 'inverno') { o.y += dt * .07 * o.k; o.x += Math.sin(o.f) * dt * .02; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, y, 2.6 * o.k, 0, 7); g.fill() }
    else if (T === 'mata') { o.x += Math.sin(o.f * .7) * dt * .03; o.y += Math.cos(o.f * .9) * dt * .03; const a = .5 + .5 * Math.sin(o.f * 2.2); g.fillStyle = '#ffe98a'; g.globalAlpha = a * .25; g.beginPath(); g.arc(x, y, 8 * o.k, 0, 7); g.fill(); g.globalAlpha = a; g.beginPath(); g.arc(x, y, 2.3 * o.k, 0, 7); g.fill(); g.globalAlpha = 1 }
    else if (T === 'cidade') { o.x += dt * .025 * o.k; const yy = h * (.1 + .07 * o.i) + Math.sin(o.f) * 6, q = 9 * o.k, b = Math.sin(o.f * 6) * q * .5; g.strokeStyle = '#4a3050'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - q, yy - b); g.quadraticCurveTo(x - q * .4, yy - q * .3, x, yy); g.quadraticCurveTo(x + q * .4, yy - q * .3, x + q, yy - b); g.stroke() }
    else if (T === 'montanha') { o.x += dt * .012 * o.k; const q = 20 * o.k, yy = h * (.12 + .13 * o.i); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); for (const [a, b, k] of [[-1.2, .1, .5], [-.4, -.2, .75], [.5, -.1, .85], [1.3, .15, .5]]) { g.moveTo(x + a * q + k * q, yy + b * q); g.arc(x + a * q, yy + b * q, k * q, 0, 7) } g.fill() }
    else { o.x += dt * .02 * o.k; const yy = h * (.45 + .3 * o.y) + Math.sin(o.f * 1.7) * 16, b = Math.abs(Math.sin(o.f * 9)); g.fillStyle = ['#ffce2e', '#fff', '#ff8fb1'][o.i % 3]; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 4 * b, yy, 4.5 * b + .6, 6, s * .5, 0, 7); g.fill() } g.fillStyle = '#3a1d10'; g.fillRect(x - .8, yy - 4, 1.6, 9) }
  }
}
// os outros ficam mais claros, e quase somem quando passam na frente do seu. Onde se esbarra, todos contam, então aparecem mais
const colado = (e) => dentro && !naToca && Math.hypot(e.x - eu.x, e.y - eu.y) < 1.6
const apaga = (e) => modo === 'menu' ? 1 : mapa.colide ? .85 : colado(e) ? .35 : .62
// a seta amarela em cima do seu esquilo, com "Você" na largada e quando volta pra ela
function souEu() {
  const x = X(eu.x), y = Y(eu.y + 1.18) - (calmo ? 0 : Math.abs(Math.sin(t * 3.4)) * s * .16), q = Math.max(8, s * .36)
  g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - q, y - q * 1.15); g.lineTo(x + q, y - q * 1.15); g.lineTo(x, y); g.closePath()
  g.strokeStyle = '#2a140b'; g.lineWidth = Math.max(4, s * .16); g.stroke(); g.fillStyle = '#ffce2e'; g.fill()
  if (fase === 'conta' || relogio < 4 || t - voltou < 2.5) { g.font = `${Math.max(16, s * .66)}px "Lilita One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = Math.max(4, s * .16); g.strokeText($t('Você'), x, y - q * 2.1); g.fillText($t('Você'), x, y - q * 2.1) }
}
function brilho(q, bal) { const x = X(q[0]), y = Y(q[1] + bal); g.fillStyle = 'rgba(255,240,180,.35)'; g.beginPath(); g.arc(x, y, s * (.95 + bal), 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,180,.5)'; g.beginPath(); g.arc(x, y, s * .68, 0, 7); g.fill(); desenhaNoz(g, x, y, s * .42) }
function apelido(n, x, y) { g.font = `${Math.max(12, s * .42)}px "Lilita One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#2a140b'; g.strokeText(n, x, y); g.fillStyle = '#fff'; g.fillText(n, x, y) }
function placa(x, y, n) { g.font = `${Math.max(14, s * .56)}px "Lilita One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const l = g.measureText(n).width + s * .7, a = Math.max(22, s * .85); g.fillStyle = '#3a1d10'; g.beginPath(); g.roundRect(x - l / 2, y - a / 2 + 3, l, a, 5); g.fill(); g.fillStyle = '#b57a48'; g.beginPath(); g.roundRect(x - l / 2, y - a / 2, l, a, 5); g.fill(); g.fillStyle = '#fff6e2'; g.fillText(n, x, y + a * .07) }
function tecla(x, y, q, n, sim) {
  g.fillStyle = '#2a140b'; g.beginPath(); g.roundRect(x - 2, y - 2, q + 4, q + 8, q * .28); g.fill(); const d = sim ? 4 : 0
  g.fillStyle = sim ? '#d98a12' : '#b9a894'; g.beginPath(); g.roundRect(x, y, q, q + 4, q * .22); g.fill(); g.fillStyle = sim ? '#ffce2e' : '#fff'; g.beginPath(); g.roundRect(x, y + d, q, q, q * .22); g.fill()
  g.save(); g.translate(x + q / 2, y + q / 2 + d); g.rotate({ '←': Math.PI, '↑': -Math.PI / 2, '→': 0 }[n]); const u = q * .3; g.fillStyle = '#2a140b'; g.beginPath(); g.moveTo(u, 0); g.lineTo(0, -u); g.lineTo(0, -u * .4); g.lineTo(-u, -u * .4); g.lineTo(-u, u * .4); g.lineTo(0, u * .4); g.lineTo(0, u); g.fill(); g.restore()
}
let breu
function escuro() {
  const e = 4, W2 = Math.ceil(w / e), H2 = Math.ceil(h / e); breu ||= document.createElement('canvas'); if (breu.width !== W2 || breu.height !== H2) { breu.width = W2; breu.height = H2 }
  const b = breu.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W2, H2); b.fillStyle = 'rgba(8,12,34,.72)'; b.fillRect(0, 0, W2, H2); b.globalCompositeOperation = 'destination-out'
  const luz = (x, y, r) => { const q = b.createRadialGradient(x / e, y / e, 0, x / e, y / e, r / e); q.addColorStop(0, '#000'); q.addColorStop(.55, 'rgba(0,0,0,.85)'); q.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = q; b.fillRect(0, 0, W2, H2) }
  luz(X(alvoCam().x), Y(alvoCam().y), s * 8); if (!eu.noz) luz(X(mapa.noz[0]), Y(mapa.noz[1]), s * 2.6); luz(X(mapa.toca[0]), Y(mapa.toca[1] + 1), s * 2.6)
  g.drawImage(breu, 0, 0, w, h)
}

// ---------- o que fica em volta ----------
let dito = ['', '', '']
function diz(a, b = '', c = '') { dito = [a, b, c]; const l = [b, c].filter(Boolean).join('. '); if ($('aviso').textContent !== l) $('aviso').textContent = l }
function anuncia() {
  const [a, b, c] = dito; if (!a && !b) return
  const q = Math.min(w * .2, h * .2, 120), linha = (txt, y, tam, cor) => { g.font = `${tam}px "Lilita One",sans-serif`; g.lineWidth = Math.max(5, tam * .17); g.strokeStyle = '#2a140b'; g.strokeText(txt, w / 2, y + tam * .06); g.strokeText(txt, w / 2, y); g.fillStyle = cor; g.fillText(txt, w / 2, y) }
  const sobe = calmo ? 1 : 1 + Math.max(0, .25 - (tFase % 1)) * .8; let y = h * (h < 480 ? .34 : .3)
  linha(a, y, q * (fase === 'conta' ? sobe : 1), '#ffd23a'); y += q * .82; linha(b, y, Math.max(22, q * .36), '#fff'); y += Math.max(28, q * .36)
  const tam = Math.max(16, Math.min(21, w * .03)); g.font = `${tam}px "Lilita One",sans-serif`; let l = ''; const L = []; for (const p of c.split(' ')) { if (l && g.measureText(l + ' ' + p).width > Math.min(w - 40, 520)) { L.push(l); l = p } else l = l ? l + ' ' + p : p } L.push(l)
  for (const t of L) { linha(t, y, tam, '#fff'); y += tam * 1.35 }
}
function hud() {
  const tr = modo === 'treino', mn = modo === 'menu'
  $('menu').hidden = !mn; $('jogar').textContent = $t('Jogar'); if (modo !== 'mapas') $('assiste').hidden = true; for (const i of ['placa', 'esquerda', 'botoes']) $(i).hidden = mn; if (modo !== 'mapas') $('chegada').hidden = true
  $('onde').textContent = tr ? $t`${pegas.size} de 3 nozes` : mapa.nome + (noite && mapa.espelho ? $t(', espelhado à noite') : noite ? $t(', de noite') : mapa.espelho ? $t(', espelhado') : '')
  $('esbarra').hidden = !mapa.colide; $('tempo').hidden = $('tecnica').hidden = tr; $('tecnica').hidden = !tr || demo.liga; $('ajuda').hidden = !tr || !demo.liga; $('irMapas').hidden = !tr
}
const joga = () => { if (ONLINE) { if (modo !== 'menu') menu(); entrando = true; seguidos = 0; pronto(true); return } rodada = 0; seguidos = 0; proximo() }
for (const [id, f] of [['jogar', joga], ['treinar', treino], ['irMenu', menu], ['irMapas', joga], ['tecnica', () => { demo.liga = true; nasceDemo(); hud() }]]) $(id).onclick = (e) => { e.currentTarget.blur(); som.clique(); f() }
addEventListener('keydown', (e) => { if (e.code === 'Escape' && modo !== 'menu') menu(); else if (e.code === 'Enter' && modo === 'menu' && e.target === document.body) joga() })
$('mudo').onclick = (e) => { e.currentTarget.blur(); const m = som.muda(); $('mudo').setAttribute('aria-pressed', m); $('mudo').setAttribute('aria-label', m ? $t('Ligar o som') : $t('Desligar o som')) }

let ult = 0, resto = 0, seg = -1
function quadro(agora) {
  requestAnimationFrame(quadro); const dt = Math.min(.1, (agora - ult) / 1000 || 0); ult = agora
  if (pausa > 0) { pausa -= dt; desenha(0); return }          // hit stop: um tranco curto ao pegar a noz
  resto += dt; while (resto >= DT) { tique(); resto -= DT }
  const fora = ONLINE && modo === 'mapas' && !dentro && fase === 'joga'; if ($('assiste').hidden === fora) $('assiste').hidden = !fora
  const falta = Math.max(0, Math.ceil((ONLINE && sala.r ? sala.r.lim : TEMPO) - relogio)); if (falta !== seg) { seg = falta; $('tempo').textContent = `${Math.floor(falta / 60)}:${String(falta % 60).padStart(2, '0')}`; $('tempo').classList.toggle('pouco', falta <= 15) }
  desenha(dt)
}
// o logo muda com o idioma; a noz entra no lugar do O, ou do ponto de exclamação
if ($idioma === 'en') {
  $('logo').setAttribute('aria-label', 'Nuts!')
  for (const l of $('logo').children) { const noz = l.querySelector('svg'), em = document.createElement('em'); [['N', -4, .01], ['U', 2, .02], ['T', -2, 0], ['S', 3, .02], [noz, 7, 0]].forEach(([c, r, y]) => { const i = document.createElement('i'); i.style.cssText = `--r:${r}deg;--y:${y}em`; i.append(c); em.append(i) }); l.replaceChildren(em) }
}
menu(); document.fonts?.ready.then(() => pinta())
if (params.has('teste')) window.__nozes = { get eu() { return eu }, get mapa() { return mapa }, get fase() { return fase }, get modo() { return modo }, get dentro() { return dentro }, get naToca() { return naToca }, get relogio() { return relogio }, naRodada, get seq() { return seq }, demo, pula: (i, e = false, n = false) => proximo({ i, e, n }), get chegou() { return chegou }, get bots() { return bots }, tique }
requestAnimationFrame(quadro)
