// Faz o papel do servidor da corrida, sem servidor: a primeira pessoa da sala conduz a prova
// (física, placar, largada) e as outras recebem o retrato dela 20 vezes por segundo.
// O Recreio leva os recados por postMessage. Se quem conduz sai, a próxima continua do último retrato.
// Aberto sozinho, fora do Recreio, vira um treino solo.
import { drive, cars, paints, grid, L } from './course.js'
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

const nova = () => ({ people: new Map(), start: 0, end: 0, laps: 2, seq: 0 })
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
    Object.assign(p, grid(i), { id: i, out: false, watch: i >= PILOTOS })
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
      let id = r.start ? PILOTOS : 0
      while (r.people.has(id)) id++
      if (id >= MAXIMO) return entregar(dono, { recusa: 4001 })
      p = { id, name, car: m.car, paint: m.paint, dono, watch: id >= PILOTOS, ...grid(id) }
      r.people.set(id, p)
    }
    p.offline = 0
    p.k = p.ack = 0
    return entregar(dono, { id: p.id })
  }
  if (m.entrar) return entregar(dono, { id: p.id })
  if (Number.isSafeInteger(m.seq) && m.seq > p.ack && Number.isInteger(m.k)) {
    p.k = m.k & 15
    p.ack = m.seq
    p.inputAt = Date.now()
  }
  if (m.ping) entregar(dono, { pong: m.ping })
  if (anfitria() !== p) return
  if (!r.start && Number.isInteger(m.laps) && m.laps >= 1 && m.laps <= 5) r.laps = m.laps
  if (m.start && !r.start) {
    voltarAoGrid()
    r.start = Date.now() + 3500
  }
  if (m.reset && r.start) voltarAoGrid()
}
let antes = Date.now()
function tique() {
  const now = Date.now(),
    passou = Math.min(250, now - antes)
  antes = now
  if (!conduz() || !r.people.size) return
  for (const [id, p] of r.people) {
    if (online(p)) { p.offline = 0; continue }
    if (!p.offline) { p.offline = now; p.k = p.b = p.v = p.dx = 0 }
    if (now - p.offline >= ESPERA) {
      if (!r.start || p.watch) r.people.delete(id)
      else if (!p.f) p.out = true
    }
  }
  const todos = [...r.people.values()],
    prova = todos.filter((p) => !p.watch),
    acabou = !!r.end
  if (r.start && now >= r.start && !r.end) {
    for (const p of prova) {
      if (!online(p) || p.out || p.f) continue
      if (now - (p.inputAt || 0) > 900) p.k = 0
      for (let falta = Math.min(passou, now - r.start); falta > 0 && !p.f; falta -= 25) {
        const ms = Math.min(falta, 25)
        drive(p, ms / 1000, r.laps)
        if (p.d >= L * r.laps) p.f = now - r.start - falta + ms
      }
    }
    if (prova.every((p) => p.f || p.out) || now - r.start >= r.laps * 75000) r.end = now
  }
  r.seq++
  if (!((r.start && !r.end) || !!r.end !== acabou || r.seq % 4 === 0)) return
  const msg = {
    seq: r.seq,
    ps: todos.map(({ offline, inputAt, crashes, ...p }) => ({ ...p, online: online(p), d: +p.d.toFixed(2), x: +p.x.toFixed(2), v: +p.v.toFixed(1), dx: +p.dx.toFixed(1), b: +p.b.toFixed(2), hit: +p.hit.toFixed(2) })),
    laps: r.laps,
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
  Object.assign(r, { laps: ultimo.laps, seq: ultimo.seq + 100, start: ultimo.t === null ? 0 : now - ultimo.t, end: ultimo.end ? now : 0 })
  for (const { online, ...p } of ultimo.ps) r.people.set(p.id, { ...p, crashes: 0, inputAt: now })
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
