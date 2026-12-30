// A conversa com o Recreio, igual em todos os jogos. O formato dos recados está no topo do jogos.js.
export const params = new URLSearchParams(location.search)
export const COM_GENTE = params.has('sala') && parent !== window   // falso: aberto sozinho, fora do Recreio
export const COR = params.get('cor')
export const avisar = (d) => { if (COM_GENTE) parent.postMessage(d, '*') }
export const enviar = (d, para = null) => avisar({ tipo: 'sala:enviar', para, d })
// curto(v, n): texto de outra pessoa, com no máximo n letras. Qualquer coisa que não seja texto vira ''
export const curto = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : ''
export const nome = (padrao, max = 14) => curto(params.get('nome'), max) || padrao

// aoMudar(eu, gente) quando alguém entra ou sai; aoRecado(de, d) só com recado de quem está na partida
export function ouvir(aoMudar, aoRecado) {
  if (!COM_GENTE) return
  let gente = []
  addEventListener('message', (e) => {
    const m = e.data
    if (e.source !== parent || !m) return
    if (m.tipo === 'sala:gente' && Array.isArray(m.gente)) aoMudar(m.eu, (gente = m.gente))
    if (m.tipo === 'sala:msg' && m.d && typeof m.d === 'object' && gente.includes(m.de)) aoRecado(m.de, m.d)
  })
  avisar({ tipo: 'sala:oi' })
}
// Virou o celular: solta o que estava apertado (fn) e mede a tela de novo. O iPhone avisa a virada antes de
// terminar de mudar o tamanho, e quem mede só na hora fica com a imagem esticada
export const aoVirar = (fn) => matchMedia('(orientation:portrait)').addEventListener('change', () => {
  fn(); for (const ms of [120, 400, 900]) setTimeout(() => dispatchEvent(new Event('resize')), ms)
})
// vive num worker porque o navegador segura os timers de aba escondida
export const relogio = (fn, ms) => { new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`]))).onmessage = fn }
