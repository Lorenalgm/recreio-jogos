// Todos os sons e a musiquinha são feitos na hora, sem arquivo.
let ctx, geral, musica, ligado = true, passoM = 0, prox = 0
export function ligar() {
  if (ctx) return ctx.resume()
  try { ctx = new (window.AudioContext || window.webkitAudioContext)() } catch { return }
  geral = ctx.createGain(); geral.gain.value = ligado ? 0.5 : 0; geral.connect(ctx.destination)
  musica = ctx.createGain(); musica.gain.value = 0.32; musica.connect(geral)
  setInterval(tocar, 60)
}
export function alternar() { ligado = !ligado; if (geral) geral.gain.value = ligado ? 0.5 : 0; return ligado }
function nota(f, t, d, v, tipo = 'square', para = geral, f2) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d)
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(para); o.start(t); o.stop(t + d + 0.02)
}
function chiado(t, d, v, f, para = geral) {
  const n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n)
  const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(para); s.start(t)
}
export const ritmo = { bpm: 128, toca: true, tom: 0 }
const BAIXO = [0, 0, 7, 0, 5, 5, 0, 5, 9, 9, 4, 9, 7, 7, 2, 7], CANTO = [12, null, 16, 19, null, 16, 12, null, 17, null, 21, 17, 24, null, 21, null, 16, null, 21, 16, 24, null, 21, 16, 19, 23, 19, null, 14, 19, 23, 26]
function tocar() {
  if (!ritmo.toca || ctx.state !== 'running') { prox = 0; return }
  if (!prox || prox < ctx.currentTime - 0.3) prox = ctx.currentTime + 0.05
  const p = 60 / ritmo.bpm / 2, hz = (n) => 130.8 * 2 ** ((n + ritmo.tom) / 12)
  while (prox < ctx.currentTime + 0.18) {
    const i = passoM++ % 32
    if (i % 2 === 0) nota(hz(BAIXO[i / 2]), prox, p * 1.5, 0.28, 'triangle', musica)
    if (CANTO[i] !== null) nota(hz(CANTO[i] + 12), prox, p * 0.9, 0.09, 'square', musica)
    if (i % 4 === 0) nota(150, prox, 0.12, 0.5, 'sine', musica, 45)
    if (i % 4 === 2) chiado(prox, 0.09, 0.28, 1900, musica)
    chiado(prox, 0.03, 0.1, 8000, musica)
    prox += p
  }
}
export function efeito(k) {
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime
  if (k === 'pulo') nota(330, t, 0.16, 0.16, 'sine', geral, 660)
  if (k === 'peixe') nota(700, t, 0.25, 0.14, 'sine', geral, 240)
  if (k === 'quica') nota(180, t, 0.32, 0.3, 'sine', geral, 760)
  if (k === 'bate') { nota(190, t, 0.22, 0.4, 'triangle', geral, 60); chiado(t, 0.12, 0.35, 700) }
  if (k === 'porta') { chiado(t, 0.16, 0.5, 1200); nota(520, t, 0.1, 0.16) }
  if (k === 'pino') { nota(880, t, 0.14, 0.2, 'triangle', geral, 1500); nota(300, t, 0.1, 0.2) }
  if (k === 'turbo') nota(220, t, 0.7, 0.26, 'sawtooth', geral, 1300)
  if (k === 'molha') chiado(t, 0.3, 0.5, 1400)
  if (k === 'pisa') nota(620 + Math.random() * 200, t, 0.06, 0.1, 'triangle')
  if (k === 'pousa') nota(120, t, 0.09, 0.2, 'sine', geral, 60)
  if (k === 'cai') { chiado(t, 0.5, 0.6, 900); nota(420, t, 0.4, 0.14, 'sine', geral, 90) }
  if (k === 'volta') [392, 523].forEach((f, i) => nota(f, t + i * 0.08, 0.12, 0.12))
  if (k === 'conta') nota(440, t, 0.16, 0.25)
  if (k === 'ja') nota(880, t, 0.5, 0.28)
  if (k === 'chegou') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, t + i * 0.1, 0.22, 0.2))
}
