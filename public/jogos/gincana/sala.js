// Conversa com o Recreio. Cada pessoa cuida do próprio boneco e conta onde está;
// quem chegou primeiro na sala cuida só do relógio, da lista de chegada e dos bots.
import * as Rede from '../comum.js'
export { avisar, relogio, curto, COM_GENTE, aoVirar } from '../comum.js'
export const NOME = Rede.nome($t('Você'))
export const COR = Rede.COR || '#ffce2e'
export const CHAPEU = Math.max(0, Math.min(17, Rede.params.get('chapeu') | 0))
export const sala = { eu: Rede.COM_GENTE ? null : 'eu', gente: Rede.COM_GENTE ? [] : ['eu'], aoMudar() {}, aoRecado() {} }
export const conduz = () => sala.eu !== null && sala.gente[0] === sala.eu
export const mandar = (d, para) => { if (sala.gente.length > 1) Rede.enviar(d, para) }
Rede.ouvir((eu, gente) => { sala.eu = eu; sala.gente = gente; sala.aoMudar() }, (de, d) => sala.aoRecado(de, d))
