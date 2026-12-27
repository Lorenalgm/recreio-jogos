// Faz o papel do servidor da corrida, sem servidor: a primeira pessoa da sala conduz a prova
// (largada, placar, chegada) e as outras recebem o retrato dela 20 vezes por segundo.
// O Recreio leva os recados por postMessage. Se quem conduz sai, a próxima continua do último retrato.
// Aberto sozinho, fora do Recreio, vira um treino solo.
import { cars, paints, grid, L, limite, percursos } from './course.js'
const params = new URLSearchParams(location.search)
export const COM_GENTE = params.has('sala') && parent !== window
export const NOME = (params.get('nome') || '').slice(0, 16)
export const COR = params.get('cor')
export const avisar = (d) => COM_GENTE && parent.postMessage(d, '*')

const ESPERA = 8000, PILOTOS = 12, MAXIMO = 18
let eu = COM_GENTE ? null : 'eu',
  gente = COM_GENTE ? [] : ['eu'],
  conduzia = false,
  ultimo = null, // último retrato recebido, para poder assumir a prova
  tomada = null
const conduz = () => eu !== null && gente[0] === eu

const nova = () => ({ people: new Map(), start: 0, end: 0, laps: 2, mapa: 0, seq: 0 })
let r = nova()
const online = (p) => gente.includes(p.dono)
function entregar(dono, msg) {
  if (dono === eu) tomada?.chegou(msg)
  else avisar({ tipo: 'sala:enviar', para: [dono], d: msg })
}
function voltarAoGrid() {
  r.start = r.end = 0
  const ativos = [...r.people.values()].filter(online).sort((a, b) => a.id - b.id)
  r.people.clear()
  ativos.forEach((p, i) => {
    Object.assign(p, grid(i), { id: i, s: null, out: false, watch: i >= PILOTOS })
    r.people.set(i, p)
    entregar(p.dono, { id: i })
  })
}
const anfitria = () => [...r.people.values()].find((p) => online(p))
function receber(dono, m) {
  if (!m || typeof m !== 'object') return
  let p = [...r.people.values()].find((q) => q.dono === dono)
  if (!p) {
    if (!m.entrar) return
    const name = typeof m.name === 'string' ? m.name.trim().slice(0, 16) : ''
    if (!name || !cars[m.car] || !paints[m.paint]) return entregar(dono, { recusa: 4002 })
    // quem caiu e voltou retoma o próprio carro
    p = [...r.people.values()].find((q) => !online(q) && !q.out && q.name === name)
    if (p) p.dono = dono
    else {
      // prova andando: larga atrás do último carro. Se já está no fim, assiste e corre na próxima
      const agora = Date.now(),
        pista = [...r.people.values()].filter((q) => !q.watch && !q.f && !q.out && online(q)),
        tarde = r.start && (r.end || [...r.people.values()].some((q) => q.f) || agora - r.start > limite(r.laps) * 0.6)
      let id = tarde ? PILOTOS : 0
      while (r.people.has(id)) id++
      if (id >= MAXIMO) return entregar(dono, { recusa: 4001 })
      p = { id, name, car: m.car, paint: m.paint, dono, watch: id >= PILOTOS, ...grid(id) }
      if (r.start && !p.watch && agora > r.start && pista.length) Object.assign(p, { d: Math.max(p.d, Math.min(...pista.map((q) => q.d)) - 8), x: 0, b: 2 })
      r.people.set(id, p)
    }
    p.offline = 0
    return entregar(dono, { id: p.id })
  }
  if (m.entrar) return entregar(dono, { id: p.id })
  // cada pessoa dirige o próprio carro na própria tela e conta onde está
  const c = m.eu
  if (c && r.start && !r.end && !p.watch && !p.out && Date.now() >= r.start && [c.d, c.x, c.v, c.dx, c.b, c.hit].every(Number.isFinite)) {
    p.d = Math.min(r.laps * L, Math.max(p.d, c.d))
    p.x = Math.max(-13, Math.min(13, c.x))
    p.v = Math.max(0, Math.min(60, c.v))
    p.dx = Math.max(-20, Math.min(20, c.dx))
    p.b = c.b
    p.hit = c.hit
    p.n = c.n | 0
    p.h = Number.isFinite(c.h) ? Math.max(0, Math.min(6, c.h)) : 0
    p.c = Number.isFinite(c.c) ? c.c : 0
    p.s = Number.isFinite(c.s) ? c.s : null // hora de quem dirige; é por ela que as outras telas desenham
    if (!p.f && c.f > 0 && c.f <= Date.now() - r.start + 1500) {
      p.f = c.f
      p.d = r.laps * L
    }
  }
  if (m.ping) entregar(dono, { pong: m.ping })
  if (m.reset && r.end) {
    // depois da bandeirada qualquer pessoa chama a próxima, e o mapa já vem trocado pra variar
    r.mapa = (r.mapa + 1) % percursos.length
    return voltarAoGrid()
  }
  if (anfitria() !== p) return
  if (!r.start && Number.isInteger(m.laps) && m.laps >= 1 && m.laps <= 5) r.laps = m.laps
  if (!r.start && percursos[m.mapa]) r.mapa = m.mapa
  if (m.start && !r.start) {
    voltarAoGrid()
    r.start = Date.now() + 4200
  }
  if (m.reset && r.start) voltarAoGrid()
}
function tique() {
  const now = Date.now()
  if (!conduz() || !r.people.size) return
  for (const [id, p] of r.people) {
    if (online(p)) { p.offline = 0; continue }
    if (!p.offline) { p.offline = now; p.b = p.v = p.dx = 0 }
    if (now - p.offline >= ESPERA) {
      if (!r.start || p.watch) r.people.delete(id)
      else if (!p.f) p.out = true
    }
  }
  const todos = [...r.people.values()],
    prova = todos.filter((p) => !p.watch),
    acabou = !!r.end
  if (r.start && now >= r.start && !r.end) {
    if (prova.every((p) => p.f || p.out) || now - r.start >= limite(r.laps)) r.end = now
  }
  r.seq++
  if (!((r.start && !r.end) || !!r.end !== acabou || r.seq % 4 === 0)) return
  const msg = {
    seq: r.seq,
    ps: todos.map(({ offline, solto, vh, voo, ...p }) => ({ ...p, online: online(p), d: +p.d.toFixed(2), x: +p.x.toFixed(2), v: +p.v.toFixed(1), dx: +p.dx.toFixed(1), b: +p.b.toFixed(2), hit: +p.hit.toFixed(2) })),
    laps: r.laps,
    mapa: r.mapa,
    fora: gente.filter((id) => !todos.some((p) => p.dono === id)).length, // ainda escolhendo o carro
    host: anfitria()?.id,
    t: r.start ? (r.end || now) - r.start : null,
    end: !!r.end,
  }
  tomada?.chegou(msg)
  if (gente.length > 1) avisar({ tipo: 'sala:enviar', para: null, d: msg })
}
function assumir() {
  if (!ultimo) return
  const now = Date.now()
  r = nova()
  Object.assign(r, { laps: ultimo.laps, mapa: ultimo.mapa || 0, seq: ultimo.seq + 100, start: ultimo.t === null ? 0 : now - ultimo.t, end: ultimo.end ? now : 0 })
  for (const { online, ...p } of ultimo.ps) r.people.set(p.id, { ...p })
}

// o relógio vive num worker porque o navegador segura os timers de aba escondida
new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)']))).onmessage = tique

if (COM_GENTE) {
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data) return
    const m = e.data
    if (m.tipo === 'sala:gente' && Array.isArray(m.gente)) {
      const trocou = eu !== null && eu !== m.eu
      eu = m.eu
      gente = m.gente
      if (conduz() && !conduzia) assumir()
      conduzia = conduz()
      if (trocou) tomada?.cair()
    }
    if (m.tipo === 'sala:msg' && m.d) {
      if (conduz()) receber(m.de, m.d)
      else if (m.de === gente[0]) {
        if (m.d.ps) ultimo = m.d
        tomada?.chegou(m.d)
      }
    }
  })
  avisar({ tipo: 'sala:oi' })
}

// mesma cara de um WebSocket, para o jogo não precisar saber de nada disso
export class Tomada {
  constructor() {
    this.readyState = 0
    tomada = this
    this.abrir = setInterval(() => {
      if (eu === null) return
      clearInterval(this.abrir)
      this.readyState = 1
      this.onopen?.()
    }, 50)
  }
  send(texto) {
    const m = JSON.parse(texto)
    if (m.entrar) {
      // repete até alguém responder: quem conduz pode ainda estar carregando
      this.pedido = texto
      clearInterval(this.insiste)
      const pedir = () => (conduz() ? receber(eu, m) : avisar({ tipo: 'sala:enviar', para: [gente[0]], d: m }))
      this.insiste = setInterval(pedir, 1000)
      return pedir()
    }
    if (conduz()) receber(eu, m)
    else avisar({ tipo: 'sala:enviar', para: [gente[0]], d: m })
  }
  chegou(msg) {
    if (msg.id != null || msg.recusa) clearInterval(this.insiste)
    if (msg.recusa) return this.cair(msg.recusa)
    // se quem conduz mudou e não me conhece, entro de novo em vez de ficar parada na tela
    if (msg.ps && this.pedido) {
      this.faltas = msg.ps.some((p) => p.dono === eu) ? 0 : (this.faltas || 0) + 1
      if (this.faltas === 8) {
        this.faltas = 0
        this.send(this.pedido)
      }
    }
    this.onmessage?.({ data: JSON.stringify(msg) })
  }
  cair(code = 1006) {
    clearInterval(this.insiste)
    clearInterval(this.abrir)
    this.readyState = 3
    if (tomada === this) tomada = null
    this.onclose?.({ code })
  }
  close() {
    this.cair()
  }
}
