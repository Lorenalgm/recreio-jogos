// Passar a cesta no leitor: ela cruza a esteira e o toque na hora da luz vale mais.
// Quem não toca não trava a fila, só vai no ritmo lento.
import * as Som from './som.js'
const TINTA = '#15233f'
export function criarCaixa(tela, { icones, aoPassar }) {
  const g = tela.getContext('2d'); let W = 520, H = 132, c = null, feitos = 0, x = 0, pausa = 0, luz = 0, voa = [], aviso = null, serie = 0, q = 1
  const medir = () => { const b = tela.getBoundingClientRect(); if (!b.width) return; q = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; tela.width = W * q; tela.height = H * q }
  addEventListener('resize', medir)
  const desvio = (i) => (i - (c.m.length - 1) / 2) * H * 0.24
  const lx = () => W * 0.6, item = () => c && feitos < c.m.length ? c.m[feitos] : -1
  function valer(v) {
    if (item() < 0) return; c.m.forEach((e, i) => voa.push({ e, x: x * W + desvio(i), u: -i * 0.12 })); feitos = c.m.length; aoPassar(c.i, v); pausa = v === 2 ? 0.1 : v === 1 ? 0.16 : 0.3; x = -0.12; luz = v ? 1 : 0.5
    if (v) { serie++; Som.efeito(v === 2 ? 'otimo' : 'bip', serie) } else { serie = 0; Som.efeito('lento') } aviso = v === 2 ? { t: 0.6, s: $t('Na mosca!') } : v ? { t: 0.45, s: $t('Bip!') } : null
  }
  return {
    medir, zerar() { c = null; feitos = 0; serie = 0; voa = [] },
    get serie() { return serie },
    tocar() { if (item() < 0 || pausa > 0) return false; const d = Math.abs(x * W - lx()) / W; if (d < 0.05) valer(2); else if (d < 0.14) valer(1); else { serie = 0; aviso = { t: 0.5, s: x * W < lx() ? $t('Cedo demais') : $t('Tarde demais') }; Som.efeito('erra'); pausa = 0.22 } return true },
    quadro(dt, freg, parado) {   // freg: quem está pagando
      if (!freg) { if (c) { c = null; x = -0.12 } } else if (!c || c.i !== freg.i) { c = freg; feitos = freg.s; x = -0.12; pausa = 0.15 } else { c = freg; feitos = Math.max(feitos, freg.s) }
      pausa -= dt; luz = Math.max(0, luz - dt * 3.4); if (c && item() >= 0 && pausa <= 0 && !parado) { x += dt * (0.72 + Math.min(0.5, serie * 0.035)); if (x > 0.93) valer(0) }
      g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); const y = H * 0.72, T = H * 0.62, t = performance.now() / 1000
      g.fillStyle = '#2b3a55'; g.beginPath(); g.roundRect(0, y - 6, W, H - y + 6, [0, 0, 18, 18]); g.fill(); g.fillStyle = '#46587a'; const o = c && pausa <= 0 ? (t * W * 0.72) % 26 : 0; for (let i = -1; i < W / 26 + 1; i++) { g.beginPath(); g.moveTo(i * 26 + o + 8, y - 2); g.lineTo(i * 26 + o + 12, y - 2); g.lineTo(i * 26 + o + 4, H - 4); g.lineTo(i * 26 + o, H - 4); g.fill() }
      const L = lx(), larg = W * 0.14, z = g.createLinearGradient(L - larg, 0, L + larg, 0); z.addColorStop(0, 'rgba(255,60,50,0)'); z.addColorStop(0.32, 'rgba(255,60,50,.2)'); z.addColorStop(0.5, `rgba(255,${60 + luz * 170 | 0},${50 + luz * 120 | 0},${0.62 + luz * 0.38})`); z.addColorStop(0.68, 'rgba(255,60,50,.2)'); z.addColorStop(1, 'rgba(255,60,50,0)'); g.fillStyle = z; g.fillRect(L - larg, 0, larg * 2, H); g.fillStyle = '#e2312f'; g.beginPath(); g.roundRect(L - 30, -8, 60, 20, 8); g.fill(); g.fillStyle = '#fff'; g.fillRect(L - 14, 4, 28, 3)
      if (c && item() >= 0) { const s = T * (0.82 + Math.max(0, 0.13 - Math.abs(x - 0.6))); c.m.forEach((e, i) => g.drawImage(icones[e], x * W + desvio(i) - s / 2, y - s * 0.86 - (i % 2) * 6 + Math.sin(t * 20 + i) * (pausa > 0 ? 0 : 1), s, s)) }
      for (const v of voa) { v.u += dt * 2.7; const s = T * (1 - v.u * 0.45); if (v.u < 0) { g.drawImage(icones[v.e], v.x - T * 0.4, y - T * 0.7, T * 0.8, T * 0.8); continue } g.globalAlpha = Math.max(0, 1 - v.u * v.u); g.save(); g.translate(v.x + (W * 0.93 - v.x) * v.u, y - s * 0.4 - Math.sin(v.u * Math.PI) * H * 0.4); g.rotate(v.u * 2.4); g.drawImage(icones[v.e], -s / 2, -s / 2, s, s); g.restore() } voa = voa.filter((v) => v.u < 1); g.globalAlpha = 1
      if (aviso) { aviso.t -= dt; if (aviso.t <= 0) aviso = null; else { g.font = '34px "Bagel Fat One",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = TINTA; const k = Math.min(1, (0.6 - aviso.t) * 9 + 0.5); g.save(); g.translate(L, 46); g.scale(k, k); g.strokeText(aviso.s, 0, 0); g.fillStyle = '#ffce2e'; g.fillText(aviso.s, 0, 0); g.restore() } }
      if (!c) { g.font = '600 16px Onest,sans-serif'; g.textAlign = 'center'; g.fillStyle = TINTA; g.fillText($t('Esperando freguês'), W * 0.3, H * 0.4) }
    },
  }
}
