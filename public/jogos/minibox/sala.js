// A rede. A primeira pessoa da sala conduz: roda as regras e manda o retrato cinco vezes por segundo.
// Cada um cuida do próprio boneco e conta onde está. O retrato tem tudo, então quem herda a sala continua o mesmo dia.
import { Partida } from './regras.js'
import { COISAS, criarPlanta } from './loja.js'
import * as Rede from '../comum.js'
export { avisar, curto, COM_GENTE, aoVirar } from '../comum.js'
export const NOME = Rede.nome($t('Você')), COR = Rede.COR || '#ffce2e', CHAPEU = Math.max(0, Math.min(17, Rede.params.get('chapeu') | 0))
export const sala = { eu: Rede.COM_GENTE ? null : 'eu', gente: Rede.COM_GENTE ? [] : ['eu'], aoMudar() {}, aoRetrato() {}, aoRecado() {} }
export const conduz = () => sala.eu !== null && sala.gente[0] === sala.eu
export const mandar = (d, para) => { if (sala.gente.length > 1) Rede.enviar(d, para) }
let partida = null, copia = null, minha = false, ultimo = performance.now(), passo = 0, fase = ''
const GUARDA = 'recreioMinibox2'
// a loja fica guardada no aparelho de quem abriu
// só aceita a planta guardada se ela ainda funciona
const planta = (s) => { try { return Array.isArray(s.mov) && s.mov.every((m) => COISAS[m[1]]) && !criarPlanta(s.mov, s.tem.espaco || 0).problema() ? { mov: s.mov, par: s.par | 0, pis: s.pis | 0, cors: s.cors } : {} } catch { return {} } }
const guardado = () => { try { const s = JSON.parse(localStorage[GUARDA]); return s && Number.isInteger(s.dia) && Number.isFinite(s.din) && s.tem && typeof s.tem === 'object' ? { dia: s.dia, din: s.din, tem: s.tem, alb: s.alb | 0, cad: Array.isArray(s.cad) ? s.cad : [], prev: s.prev || null, ...planta(s) } : {} } catch { return {} } }
const guardar = () => { if (minha && partida) try { localStorage[GUARDA] = JSON.stringify(partida.salvar()) } catch {} }
export function doZero() { if (!conduz() || !partida || partida.fase === 'dia') return; partida = new Partida({}, partida.dono); minha = true; guardar() }
export function agir(m) {
  if (conduz()) { if (partida) { partida.agir(sala.eu, m); if (partida.fase !== 'dia') guardar() } } else if (sala.gente.length) Rede.enviar({ g: m }, [sala.gente[0]])
}
function tique() {
  const agora = performance.now(), ms = Math.min(1000, agora - ultimo); ultimo = agora
  if (!conduz()) return
  if (!partida) { partida = copia ? Partida.de(copia) : new Partida(guardado(), Rede.params.has('nome') ? NOME : ''); minha = !copia; copia = null }
  partida.quantos = sala.gente.length
  for (const id of partida.cxs) if (id && !sala.gente.includes(id)) partida.sair(id)     // quem saiu não segura o caixa
  // sozinho na loja, ler o "como jogar" para o relógio
  if (!(sala.gente.length < 2 && document.body.classList.contains('lendo'))) for (let r = ms; r > 0; r -= 50) partida.tique(Math.min(50, r))
  const r = partida.retrato(), virou = r.fase !== fase; if (virou) { fase = r.fase; guardar() }
  sala.aoRetrato(r); if (sala.gente.length > 1 && (virou || ++passo % 4 === 0)) Rede.enviar({ r })
}
Rede.relogio(tique, 50)
Rede.ouvir((eu, gente) => {
  if (partida) for (const id of sala.gente) if (!gente.includes(id)) partida.sair(id)
  sala.eu = eu; sala.gente = gente; if (!conduz()) partida = null; sala.aoMudar()
}, (de, d) => {
  if (d.r && de === sala.gente[0] && !conduz()) { if (typeof d.r === 'object' && Array.isArray(d.r.cl) && d.r.est && d.r.tem) { copia = d.r; sala.aoRetrato(d.r) } }
  else if (d.g && conduz() && partida && typeof d.g === 'object') { partida.agir(de, d.g); passo = 3; if (partida.fase !== 'dia') guardar() } // responde já no próximo tique
  else sala.aoRecado(de, d)
})
if (!Rede.COM_GENTE) window.__partida = () => partida
