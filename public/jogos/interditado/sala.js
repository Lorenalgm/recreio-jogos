// A rede. A primeira pessoa da sala conduz: roda as Regras e manda o retrato dez vezes por segundo.
// Uma cópia da partida fica sempre com a segunda pessoa, que assume se a primeira sair.
// Aberto fora do Recreio, joga sozinho com bots.
import { Partida } from './regras.js'
import { COM_GENTE, COR, avisar, enviar, ouvir, relogio, curto, nome, aoVirar } from '../comum.js'
const NOME = nome($t('Você'))
export { aoVirar }
export const chat = (aberto) => avisar({ tipo: 'recreio:chat', aberto })
export const contar = (texto, venceu) => avisar({ tipo: 'recreio:resultado', texto, venceu })

export const sala = { eu: COM_GENTE ? null : 'eu', aoRetrato() {}, aoSegredo() {} }
let gente = COM_GENTE ? [] : ['eu'], partida = null, copia = null, pedacos = [], ultimo = 0, passo = 0, faseAntes = ''
const conduz = () => sala.eu !== null && gente[0] === sala.eu

function segredos(ids) {
  for (const id of ids) {
    const s = partida.segredo(id)
    if (!s) continue
    if (id === sala.eu) sala.aoSegredo(s)
    else if (gente.includes(id)) enviar({ s }, [id])
  }
}
function receber(de, m) {
  if (m.entrar) { if (!partida.entrar(de, curto(m.entrar, 14) || $t('Alguém'), m.cor)) return; return segredos([de]) }
  partida.receber(de, m)
  if (m.foto || m.apronta || m.sino) segredos([de])
}
export function agir(m) {
  if (conduz()) partida && receber(sala.eu, m)
  else if (gente.length) enviar(m, [gente[0]])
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
    enviar({ r })
    if (virou || passo % 20 === 10) { // cada recado leva até 4 KB, então a cópia vai em pedaços
      const t = JSON.stringify(partida.copia()), n = Math.ceil(t.length / 2800)
      for (let i = 0; i < n; i++) enviar({ c: [partida.seq, i, n, t.slice(i * 2800, i * 2800 + 2800)] }, [gente[1]])
    }
  }
}
relogio(tique, 50)
ultimo = performance.now()

let dentro = false
export const estouDentro = (sim) => (dentro = sim)
setInterval(() => { if (!dentro && sala.eu !== null && (partida || !conduz())) agir({ entrar: NOME, cor: COR }) }, 400)

ouvir((eu, lista) => {
  if (sala.eu !== eu) dentro = false
  sala.eu = eu; gente = lista
  if (!conduz()) partida = null
}, (de, d) => {
  if (conduz()) { if (partida && !d.r && !d.s && !d.c) receber(de, d) }
  else if (de === gente[0]) {
    if (d.r) sala.aoRetrato(d.r)
    if (d.s) sala.aoSegredo(d.s)
    if (d.c) juntar(d.c)
  }
})
if (!COM_GENTE) window.__partida = () => partida
