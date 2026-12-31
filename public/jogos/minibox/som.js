// Sons e música feitos na hora. A música é uma guitarrada: baixo e batida sempre, e a guitarra entra quando a loja compra o radinho.
let ctx, geral, musica, ligado = true, passo = 0, prox = 0, eco
export const ritmo = { bpm: 116, toca: true, guitarra: false, aperto: false, abafa: false }
export function ligar() {
  if (ctx) return ctx.state === 'suspended' && ctx.resume()
  try { ctx = new (window.AudioContext || window.webkitAudioContext)() } catch { return }
  geral = ctx.createGain(); geral.gain.value = ligado ? 0.5 : 0; const c = ctx.createDynamicsCompressor(); geral.connect(c).connect(ctx.destination)
  musica = ctx.createBiquadFilter(); musica.type = 'lowpass'; musica.frequency.value = 9000; const v = ctx.createGain(); v.gain.value = 0.34; musica.connect(v).connect(geral)
  eco = ctx.createDelay(0.5); eco.delayTime.value = 0.19; const g = ctx.createGain(); g.gain.value = 0.24; eco.connect(g).connect(musica); setInterval(tocar, 60)
}
export function alternar() { ligado = !ligado; if (geral) geral.gain.value = ligado ? 0.5 : 0; return ligado }
function nota(f, t, d, v, tipo = 'square', para = geral, f2) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(para); o.start(t); o.stop(t + d + 0.02); return g }
let areia; function chiado(t, d, v, f, para = geral, q = 1) { if (!areia) { areia = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const a = areia.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 } const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = areia; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(b).connect(g).connect(para); s.start(t, Math.random() * 0.4); s.stop(t + d + 0.02) }
const corda = (f, t, d, v) => { nota(f, t, d, v, 'sawtooth', musica); const g = nota(f * 2.003, t, d * 0.6, v * 0.35, 'triangle', musica); g.connect(eco) }
// lá menor, ré menor, mi, lá menor; depois fá, sol, mi, lá menor
const BAIXO = [[0, 7, 12], [5, 12, 17], [7, 14, 19], [0, 7, 12], [8, 15, 20], [10, 17, 22], [7, 14, 19], [0, 7, 12]], ACORDE = [[12, 15, 19], [12, 17, 20], [11, 16, 19], [12, 15, 19], [12, 15, 20], [14, 17, 22], [11, 14, 19], [12, 15, 19]], _ = null
const CANTO = [24, _, 24, 27, _, 26, _, 24, _, 19, _, 22, 24, _, _, _, 29, _, 29, 32, _, 31, _, 29, _, 24, _, 27, 29, _, _, _, 31, _, 28, _, 31, _, 34, 33, _, 31, _, 28, 26, _, 28, _, 27, 26, 24, _, 19, _, 24, _, 27, _, 24, _, _, _, 22, 23,
  24, _, 27, _, 32, _, 31, 32, _, 27, _, 24, 27, _, _, _, 26, _, 29, _, 34, _, 32, 34, _, 29, _, 26, 29, _, _, _, 31, 31, _, 28, _, 26, 28, _, 31, _, 34, _, 35, _, 34, 31, 36, _, 34, 31, _, 27, _, 24, _, 22, 19, _, 24, _, _, _]
function tocar() {
  if (!ritmo.toca || ctx.state !== 'running' || document.hidden) { prox = 0; return }
  musica.frequency.setTargetAtTime(ritmo.abafa ? 380 : 9000, ctx.currentTime, 0.1); if (!prox || prox < ctx.currentTime - 0.3) prox = ctx.currentTime + 0.05
  const p = 60 / (ritmo.bpm + (ritmo.aperto ? 18 : 0)) / 4, hz = (n) => 110 * 2 ** (n / 12)
  while (prox < ctx.currentTime + 0.18) {
    const i = passo++ % 128, c = i >> 4, k = i % 16, t = prox + (i % 2 ? p * 0.12 : 0)
    if ([0, 3, 6, 8, 11, 14].includes(k)) nota(hz(BAIXO[c][[0, 0, 1, 0, 2, 1][[0, 3, 6, 8, 11, 14].indexOf(k)]] - 12), t, p * 2.6, 0.42, 'triangle', musica)
    if ([4, 12, 7, 15].includes(k)) for (const n of ACORDE[c]) nota(hz(n), t, p * 0.8, 0.055, 'square', musica)
    if (k % 8 === 0) nota(130, t, 0.13, 0.6, 'sine', musica, 42); if (k === 4 || k === 12) chiado(t, 0.1, 0.4, 1700, musica); if (k === 11 || k === 14) nota(260, t, 0.09, 0.24, 'sine', musica, 170); if (k === 6) nota(390, t, 0.07, 0.18, 'sine', musica, 260); chiado(t, 0.035, k % 4 === 2 ? 0.2 : 0.09, 7400, musica, 0.7)
    if (ritmo.guitarra && CANTO[i] !== _ && CANTO[i] !== undefined) corda(hz(CANTO[i]), t, p * 2.4, 0.13)
    prox += p
  }
}
export function efeito(k, n = 0) {
  if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime, tom = (i) => 2 ** (i / 12), L = (l, d, v, tipo, passo = 0.07) => l.forEach((f, i) => nota(f, t + i * passo, d, v, tipo))
  const ESC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
  if (k === 'bip') { nota(880 * tom(ESC[Math.min(10, n)]), t, 0.09, 0.2, 'square'); nota(1760 * tom(ESC[Math.min(10, n)]), t + 0.02, 0.12, 0.07, 'sine') }
  if (k === 'otimo') { const b = 880 * tom(ESC[Math.min(10, n)]); nota(b, t, 0.1, 0.2, 'square'); nota(b * 1.5, t + 0.05, 0.22, 0.16, 'triangle'); nota(b * 2, t + 0.1, 0.3, 0.1, 'sine') }
  if (k === 'lento') nota(520, t, 0.07, 0.1, 'square'); if (k === 'erra') { nota(150, t, 0.18, 0.22, 'sawtooth', geral, 90) }
  if (k === 'dinheiro') { chiado(t, 0.05, 0.4, 5200); [1319, 1760, 2637].forEach((f, i) => nota(f * tom(Math.min(7, n * 0.5)), t + 0.04 + i * 0.055, 0.34 - i * 0.04, 0.13, 'triangle')); chiado(t + 0.05, 0.16, 0.16, 8200) }
  if (k === 'pega') { nota(300, t, 0.07, 0.14, 'triangle', geral, 520); chiado(t, 0.06, 0.2, 1200) }
  if (k === 'grade') nota(900, t, 0.025, 0.05, 'triangle'); if (k === 'larga') { nota(150, t, 0.1, 0.26, 'sine', geral, 70); chiado(t, 0.05, 0.2, 700) }
  if (k === 'repor') for (let i = 0; i < 6; i++) { nota(330 * tom(ESC[i]), t + i * 0.055, 0.07, 0.14, 'triangle'); chiado(t + i * 0.055, 0.03, 0.2, 2400) }
  if (k === 'toque') nota(620, t, 0.045, 0.09, 'triangle', geral, 760); if (k === 'cheio') nota(240, t, 0.1, 0.14, 'triangle', geral, 200)
  if (k === 'liga') { nota(70, t, 0.6, 0.3, 'sawtooth', geral, 170); chiado(t, 0.5, 0.2, 700) } if (k === 'pronto') L([1047, 1319, 1047, 1319], 0.12, 0.16, 'triangle', 0.1)
  if (k === 'ponto') L([659, 880, 1109, 1319, 1760], 0.26, 0.15, 'triangle', 0.06); if (k === 'passou') { nota(300, t, 0.5, 0.2, 'sawtooth', geral, 80); chiado(t, 0.5, 0.24, 500) }
  if (k === 'limpa') { chiado(t, 0.2, 0.34, 2400); chiado(t + 0.16, 0.2, 0.34, 3400); nota(1200, t + 0.28, 0.16, 0.1, 'sine', geral, 1800) }
  if (k === 'triste') L([392, 330, 262], 0.2, 0.12, 'triangle', 0.13); if (k === 'cai') { nota(700, t, 0.3, 0.18, 'sine', geral, 120); chiado(t + 0.24, 0.16, 0.5, 420) }
  if (k === 'estrela') L([784, 988, 1175, 1568], 0.36, 0.17, 'triangle', 0.08); if (k === 'novo') L([523, 659, 784, 659, 1047], 0.2, 0.14, 'square', 0.085)
  if (k === 'evento') L([440, 440, 587], 0.22, 0.2, 'square', 0.13); if (k === 'trovao') { chiado(t, 1.6, 0.9, 130, geral, 0.5); nota(52, t, 1.2, 0.5, 'sine', geral, 30) } if (k === 'apaga') nota(420, t, 0.8, 0.26, 'sawtooth', geral, 34); if (k === 'acende') nota(110, t, 0.4, 0.2, 'sawtooth', geral, 660)
  if (k === 'gato') { nota(520, t, 0.16, 0.12, 'triangle', geral, 830); nota(830, t + 0.15, 0.3, 0.12, 'triangle', geral, 470); for (let i = 0; i < 12; i++) nota(48, t + 0.5 + i * 0.05, 0.05, 0.2, 'sawtooth') }
  if (k === 'compra') { L([523, 784, 1047], 0.25, 0.16, 'triangle', 0.07); chiado(t, 0.06, 0.4, 5000) } if (k === 'conta') nota(660 + n * 12, t, 0.03, 0.07, 'square'); if (k === 'carimbo') { nota(110, t, 0.13, 0.5, 'sine', geral, 50); chiado(t, 0.08, 0.5, 900); nota(988 * tom(n * 4), t + 0.06, 0.4, 0.15, 'triangle') }
  if (k === 'abre') { chiado(t, 0.5, 0.3, 900, geral, 0.6); L([523, 659, 784, 1047], 0.3, 0.15, 'triangle', 0.1) } if (k === 'fecha') L([1047, 784, 880, 659, 523], 0.32, 0.14, 'triangle', 0.13); if (k === 'risca') chiado(t, 0.22, 0.3, 3000)
  if (k === 'sino') { nota(1568, t, 0.4, 0.06, 'sine'); nota(1976, t + 0.09, 0.5, 0.05, 'sine') }
}
