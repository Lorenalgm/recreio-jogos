// A rede. A primeira pessoa da sala conduz: sorteia o mapa, toca o relógio, anota quem chegou e manda o retrato.
// O retrato tem tudo, então quem herda a sala continua a mesma rodada. Cada um cuida do próprio esquilo e conta onde está.
//   { r: retrato }        de quem conduz, 4 vezes por segundo e a cada mudança
//   { v, n, c, k }        quero jogar? (0 = está no menu ou no treino), nome, cor e a última rodada em que entrei
//   { p: [k, x, y, vx, vy, jeito] }   onde estou, na rodada k. Umas 15 vezes por segundo
//   { in: [k, tempo] }    entrei na toca. Repete até aparecer na lista
import * as Rede from '../comum.js'
import { MAPAS } from './mapas.js'
export const TEMPO = 90, CONTA = 3, PLACAR = 5
export const ONLINE = Rede.COM_GENTE, avisar = Rede.avisar, aoVirar = Rede.aoVirar
export const NOME = Rede.nome($t('Você')), COR = Math.max(0, BONECOS.findIndex(b => b.cor === (Rede.COR || '#ff9a3d')))
export const sala = { eu: null, gente: [], r: null, outros: new Map(), minha: 0, aoMudar() {} }
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : null
export const sorteia = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l }
export const conduz = () => sala.eu !== null && sala.gente[0] === sala.eu
export const quem = (id) => id === sala.eu ? { nome: NOME, cor: COR } : sala.outros.get(id)

// o próximo mapa: passa por todos antes de repetir, e nunca o mesmo duas vezes seguidas. Depois da primeira volta, às vezes muda de lado ou anoitece
let fila = []
export function sorteiaMapa(k, antes) {
  if (!fila.length) { do sorteia(fila = MAPAS.map((_, i) => i)); while (fila[0] === antes) }
  if (fila[0] === antes) fila.push(fila.shift())
  const varia = k > MAPAS.length
  return { i: fila.shift(), e: varia && Math.random() < .5, n: varia && Math.random() < .25 }
}

let quero = false, chegada = null, ultimo = performance.now(), passo = 0, visto = 0
const conta = () => { if (ONLINE && sala.gente.length > 1) Rede.enviar({ v: quero ? 1 : 0, n: NOME, c: COR, k: sala.minha }) }
export function pronto(v) { quero = v; if (!v) chegada = null; conta(); if (conduz()) tique() }
export const posicao = (p) => { if (sala.gente.length > 1) Rede.enviar({ p }) }
export function cheguei(k, tempo) { chegada = [k, tempo]; conduz() ? anota(sala.eu, chegada) : Rede.enviar({ in: chegada }, [sala.gente[0]]) }
const joga = (id) => id === sala.eu ? quero : !!sala.outros.get(id)?.v

function anota(id, d) {
  const r = sala.r; if (!r || r.f !== 'joga' || !Array.isArray(d) || d[0] !== r.k || !r.d.includes(id) || r.ch.some(c => c[0] === id)) return
  let t = num(d[1], 0, TEMPO); if (t === null || Math.abs(t - r.rel) > 2) t = r.rel                  // tempo que não bate com o relógio da sala não vale
  r.ch.push([id, Math.round(t * 100) / 100]); r.ch.sort((a, b) => a[1] - b[1]); passo = 99
}
const nova = (r) => ({ k: (r?.k || 0) + 1, ...sorteiaMapa((r?.k || 0) + 1, r?.i ?? -1), f: 'conta', tf: 0, rel: 0, lim: TEMPO, d: [], ch: [] })
function conduzir(s) {
  let r = sala.r; if (!r) r = sala.r = { k: 0, i: -1, e: false, n: false, f: 'junta', tf: 0, rel: 0, lim: TEMPO, d: [], ch: [] }
  const querem = sala.gente.filter(joga), era = r.f + r.k
  r.pr = querem.length
  if (!querem.length) { if (r.f !== 'junta' && performance.now() - visto > 4000) { r.f = 'junta'; r.tf = 0 } }       // foi todo mundo pro menu
  else visto = performance.now()
  if (r.f === 'junta') { r.tf = querem.length ? r.tf + s : 0; if (querem.length && (querem.length === sala.gente.length || r.tf > 12)) r = sala.r = nova(r) }
  else if (r.f === 'conta') { r.d = querem; if ((r.tf += s) >= CONTA) { r.f = 'joga'; r.tf = 0 } }
  else if (r.f === 'joga') {
    r.rel += s; r.tf += s
    const falta = r.d.filter(id => sala.gente.includes(id) && joga(id) && !r.ch.some(c => c[0] === id)).length
    if (!r.fim && r.ch.length && r.d.length > 1 && falta <= Math.max(1, r.d.length >> 2)) { r.fim = 1; r.lim = Math.min(r.lim, r.rel + 30) }   // quase todos chegaram: 30 s pros últimos
    if (r.rel >= r.lim || (!falta && performance.now() - herdei > 3000)) { r.f = 'placar'; r.tf = 0 }
  } else if ((r.tf += s) >= PLACAR) r = sala.r = nova(r)
  if (r.f + r.k !== era) passo = 99
}
let herdei = -9999, conduzia = false
function tique() {
  const agora = performance.now(), s = Math.min(1, (agora - ultimo) / 1000); ultimo = agora
  if (sala.eu === null) return
  const c = conduz(); if (c && !conduzia && sala.r) herdei = agora; conduzia = c
  if (c) { conduzir(s); if (sala.gente.length > 1 && ++passo >= 5) { passo = 0; Rede.enviar({ r: sala.r }) } }
  else if (sala.r) { const r = sala.r; r.tf += s; if (r.f === 'joga') r.rel += s }                       // entre um retrato e outro, o relógio anda sozinho
}
// um retrato malfeito não pode quebrar o jogo de ninguém
function confere(r) {
  if (!r || typeof r !== 'object' || !['junta', 'conta', 'joga', 'placar'].includes(r.f) || !Array.isArray(r.d) || !Array.isArray(r.ch)) return null
  const k = num(r.k, 0, 1e6), i = num(r.i, -1, MAPAS.length - 1), tf = num(r.tf, 0, 999), rel = num(r.rel, 0, TEMPO + 5), lim = num(r.lim, 0, TEMPO)
  if ([k, i, tf, rel, lim].includes(null) || (r.f !== 'junta' && i < 0)) return null
  return { k, i: Math.round(i), e: !!r.e, n: !!r.n, f: r.f, tf, rel, lim, fim: r.fim ? 1 : 0, pr: num(r.pr, 0, 99) || 0, d: r.d.slice(0, 60), ch: r.ch.slice(0, 60).filter(c => Array.isArray(c) && num(c[1], 0, 999) !== null) }
}
if (ONLINE) {
  Rede.relogio(tique, 50)
  setInterval(() => { conta(); const r = sala.r; if (chegada && r?.f === 'joga' && r.k === chegada[0] && !r.ch.some(c => c[0] === sala.eu) && !conduz()) Rede.enviar({ in: chegada }, [sala.gente[0]]) }, 1500)
  Rede.ouvir((eu, gente) => {
    if (sala.eu !== null && eu !== sala.eu && sala.r) sala.r.d = sala.r.d.map(id => id === sala.eu ? eu : id)   // a conexão caiu e voltou com outro número
    sala.eu = eu; sala.gente = gente
    for (const id of sala.outros.keys()) if (!gente.includes(id)) sala.outros.delete(id)
    for (const id of gente) if (id !== eu && !sala.outros.has(id)) sala.outros.set(id, { nome: '', cor: 0, v: 0, alvo: null })
    conta(); sala.aoMudar()
  }, (de, d) => {
    const o = sala.outros.get(de); if (!o) return
    if (d.r && de === sala.gente[0] && !conduz()) { const r = confere(d.r); if (r) sala.r = r }
    else if ('v' in d) { o.v = d.v ? 1 : 0; o.nome = Rede.curto(d.n, 14) || $t('Alguém'); o.cor = Math.round(num(d.c, 0, 7) ?? 0)
      const r = sala.r; if (conduz() && o.v && r?.f === 'joga' && d.k === r.k && !r.d.includes(de)) { r.d.push(de); passo = 99 } }   // o site reiniciou e a pessoa voltou com outro número: continua na rodada
    else if (Array.isArray(d.p)) { const p = d.p.slice(0, 6).map(v => num(v, -99, 1e6)); if (!p.includes(null) && p.length === 6) o.alvo = { k: p[0], x: p[1], y: p[2], vx: p[3], vy: p[4], j: p[5] | 0, t: performance.now() } }
    else if (d.in && conduz()) anota(de, d.in)
  })
}
if (new URLSearchParams(location.search).has('teste')) window.__sala = sala
