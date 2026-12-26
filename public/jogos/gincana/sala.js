// Conversa com o Recreio. Cada pessoa cuida do próprio boneco e conta onde está;
// quem chegou primeiro na sala cuida só do relógio, da lista de chegada e dos bots.
const params = new URLSearchParams(location.search)
export const COM_GENTE = params.has('sala') && parent !== window
export const NOME = (params.get('nome') || 'Você').slice(0, 14)
export const COR = params.get('cor') || '#ffce2e'
export const CHAPEU = Math.max(0, Math.min(6, params.get('chapeu') | 0))
export const sala = { eu: COM_GENTE ? null : 'eu', gente: COM_GENTE ? [] : ['eu'], aoMudar() {}, aoRecado() {} }
export const conduz = () => sala.eu !== null && sala.gente[0] === sala.eu
export const mandar = (d, para = null) => { if (COM_GENTE && sala.gente.length > 1) parent.postMessage({ tipo: 'sala:enviar', para, d }, '*') }
export const avisar = (d) => { if (COM_GENTE) parent.postMessage(d, '*') }
if (COM_GENTE) {
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data) return
    const m = e.data
    if (m.tipo === 'sala:gente' && Array.isArray(m.gente)) { sala.eu = m.eu; sala.gente = m.gente; sala.aoMudar() }
    if (m.tipo === 'sala:msg' && m.d && typeof m.d === 'object' && sala.gente.includes(m.de)) sala.aoRecado(m.de, m.d)
  })
  avisar({ tipo: 'sala:oi' })
}
// relógio que continua com a aba escondida
export const relogio = (fn, ms) => { new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`]))).onmessage = fn }
