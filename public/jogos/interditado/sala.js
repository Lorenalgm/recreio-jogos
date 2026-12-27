// A rede. A primeira pessoa da sala conduz: roda as Regras e manda o retrato dez vezes por segundo.
// Uma cópia da partida fica sempre com a segunda pessoa, que assume se a primeira sair.
// Aberto fora do Recreio, joga sozinho com bots.
import { Partida } from './regras.js'
const q = new URLSearchParams(location.search)
export const COM_GENTE = q.has('sala') && parent !== window
export const NOME = (q.get('nome') || 'Você').slice(0, 14)
const COR = q.get('cor')
const pra = (d) => COM_GENTE && parent.postMessage(d, '*')
const enviar = (para, d) => pra({ tipo: 'sala:enviar', para, d })
export const chat = (aberto) => pra({ tipo: 'recreio:chat', aberto })
export const contar = (texto, venceu) => pra({ tipo: 'recreio:resultado', texto, venceu })

export const sala = { eu: COM_GENTE ? null : 'eu', aoRetrato() {}, aoSegredo() {} }
let gente = COM_GENTE ? [] : ['eu'], partida = null, copia = null, pedacos = [], ultimo = 0, passo = 0, faseAntes = ''
const conduz = () => sala.eu !== null && gente[0] === sala.eu

function segredos(ids) {
  for (const id of ids) {
    const s = partida.segredo(id)
    if (!s) continue
    if (id === sala.eu) sala.aoSegredo(s)
    else if (gente.includes(id)) enviar([id], { s })
  }
}
function receber(de, m) {
  if (m.entrar) { if (!partida.entrar(de, String(m.entrar).trim().slice(0, 14) || 'Alguém', m.cor)) return; return segredos([de]) }
  partida.receber(de, m)
  if (m.foto || m.apronta || m.sino) segredos([de])
}
export function agir(m) {
  if (conduz()) partida && receber(sala.eu, m)
  else if (gente.length) enviar([gente[0]], m)
}
function juntar([seq, i, n, t]) {
  pedacos = pedacos.filter((p) => p[0] === seq); pedacos.push([seq, i, t])
  if (pedacos.length === n) copia = JSON.parse(pedacos.sort((a, b) => a[1] - b[1]).map((p) => p[2]).join(''))
}
function tique() {
  const agora = performance.now(), ms = Math.min(1000, agora - ultimo)
  ultimo = agora
  if (!conduz()) return
  if (!partida) {
    partida = copia ? Partida.de(copia) : new Partida()
    copia = null
  }
  for (const p of partida.gente) if (!p.bot && !gente.includes(p.id)) partida.sair(p.id)
  for (let r = ms; r > 0; r -= 50) partida.tique(Math.min(50, r))
  passo++
  const virou = partida.fase !== faseAntes
  if (virou || passo % 20 === 0) segredos(partida.gente.filter((p) => !p.bot).map((p) => p.id))
  if (passo % 2 && !virou) return
  faseAntes = partida.fase
  const r = partida.retrato()
  sala.aoRetrato(r)
  if (gente.length > 1) {
    enviar(null, { r })
    if (virou || passo % 20 === 10) { // cada recado leva até 4 KB, então a cópia vai em pedaços
      const t = JSON.stringify(partida.copia()), n = Math.ceil(t.length / 2800)
      for (let i = 0; i < n; i++) enviar([gente[1]], { c: [partida.seq, i, n, t.slice(i * 2800, i * 2800 + 2800)] })
    }
  }
}
// o relógio vive num worker porque o navegador segura os timers de aba escondida
new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)']))).onmessage = tique
ultimo = performance.now()

let dentro = false
export const estouDentro = (sim) => (dentro = sim)
setInterval(() => { if (!dentro && sala.eu !== null && (partida || !conduz())) agir({ entrar: NOME, cor: COR }) }, 400)

if (COM_GENTE) {
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data) return
    const m = e.data
    if (m.tipo === 'sala:gente' && Array.isArray(m.gente)) {
      if (sala.eu !== m.eu) dentro = false
      sala.eu = m.eu; gente = m.gente
      if (!conduz()) partida = null
    }
    if (m.tipo === 'sala:msg' && m.d && typeof m.d === 'object') {
      if (conduz()) { if (partida && !m.d.r && !m.d.s && !m.d.c) receber(m.de, m.d) }
      else if (m.de === gente[0]) {
        if (m.d.r) sala.aoRetrato(m.d.r)
        if (m.d.s) sala.aoSegredo(m.d.s)
        if (m.d.c) juntar(m.d.c)
      }
    }
  })
  pra({ tipo: 'sala:oi' })
}
if (!COM_GENTE) window.__partida = () => partida
