// A forma de cada produto e as ferramentas de modelar. Tudo que é parado vira uma peça só, com a cor no vértice;
// os rótulos saem de uma folha de adesivos desenhada na hora.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const LADO = 1024, BRANCO = [8, 8, 8, 8]
// onde cada adesivo fica na folha: x, y, largura, altura
export const ADESIVO = { acucar: [64, 0, 300, 220], refri: [380, 0, 360, 150], sabao: [760, 0, 250, 200], acai: [64, 240, 300, 180], picole: [380, 170, 420, 170], pao: [380, 360, 420, 150], leite: [64, 440, 220, 170], frio: [64, 630, 460, 130], cafe: [820, 220, 200, 200], perigo: [560, 540, 120, 120], caixa: [820, 440, 200, 90], ovos: [560, 680, 340, 130], frutas: [64, 780, 340, 130], limpo: [560, 830, 340, 130], bemvindo: [700, 550, 320, 110] }
const PINCEL = '"Bagel Fat One",sans-serif'
export function folha() {
  const c = document.createElement('canvas'); c.width = c.height = LADO; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, LADO, LADO)
  g.textAlign = 'center'; g.textBaseline = 'middle'
  const cola = (k, fundo, f) => { const [x, y, w, h] = ADESIVO[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.fillStyle = fundo; g.fillRect(0, 0, w, h); f(w, h); g.restore() }
  const letra = (t, x, y, corpo, cor, max, borda, bc) => { g.font = `${corpo}px ${PINCEL}`; while (g.measureText(t).width > max && corpo > 12) g.font = `${corpo -= 2}px ${PINCEL}`; if (borda) { g.lineJoin = 'round'; g.lineWidth = borda; g.strokeStyle = bc; g.strokeText(t, x, y) } g.fillStyle = cor; g.fillText(t, x, y) }
  const bola = (x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill() }
  cola('acucar', '#fff5e2', (w, h) => { g.fillStyle = '#5ba0dd'; g.fillRect(0, h * 0.2, w, h * 0.6); letra($t('Açúcar'), w / 2, h * 0.52, 84, '#fffaf0', w * 0.84) })
  cola('refri', '#f84930', (w, h) => { g.fillStyle = '#fdeccf'; g.beginPath(); g.moveTo(0, h * 0.72); g.quadraticCurveTo(w * 0.3, h * 0.55, w * 0.55, h * 0.78); g.quadraticCurveTo(w * 0.8, h, w, h * 0.7); g.lineTo(w, h); g.lineTo(0, h); g.fill(); letra($t('Soda'), w / 2, h * 0.38, 80, '#fffaf0', w * 0.7) })
  cola('sabao', '#4caec8', (w, h) => { bola(w / 2, h / 2, 82, 70, '#fffaf0'); for (const [x, y, q] of [[104, 108, 30], [146, 92, 22], [132, 132, 15]]) { bola(x, y, q, q, '#91d8ea'); bola(x - q * 0.3, y - q * 0.35, q * 0.24, q * 0.24, '#fff') } })
  cola('acai', '#612b6a', (w, h) => { letra($t('Açaí'), w / 2, h * 0.52, 120, '#fff6e4', w * 0.84) })
  cola('picole', '#fffaf0', (w, h) => { for (const [x, c, d] of [[100, '#f87c8d', '#98533c'], [210, '#ffca56', '#ff8550'], [320, '#96d297', '#fff5e2']]) { g.fillStyle = '#f0ad5d'; g.fillRect(x - 7, 100, 14, 50); g.fillStyle = c; g.beginPath(); g.roundRect(x - 30, 24, 60, 88, 28); g.fill(); g.fillStyle = d; g.beginPath(); g.roundRect(x - 30, 24, 60, 40, [28, 28, 8, 8]); g.fill() } })
  cola('pao', '#ffe0a4', (w, h) => { for (const x of [110, 210, 310]) { bola(x, h / 2 + 4, 48, 36, '#e6832d'); bola(x, h / 2 - 2, 45, 31, '#fca241'); g.strokeStyle = '#ffe1ac'; g.lineWidth = 7; g.lineCap = 'round'; for (const k of [-16, 2, 20]) { g.beginPath(); g.moveTo(x + k - 4, h / 2 + 8); g.lineTo(x + k + 4, h / 2 - 14); g.stroke() } } })
  cola('leite', '#fffaf0', (w, h) => { for (const [x, y, a, b] of [[22, 26, 34, 22], [196, 40, 30, 26], [180, 152, 44, 24], [40, 150, 26, 18]]) bola(x, y, a, b, '#58506d', 0.4); letra($t('Leite'), w / 2, h * 0.52, 76, '#3787d0', w * 0.8, 14, '#fffaf0') })
  cola('frio', '#82c3d8', (w, h) => { g.strokeStyle = '#fffaf0'; g.lineWidth = 9; g.lineCap = 'round'; for (const x of [110, 230, 350]) for (let i = 0; i < 6; i++) { const a = i * 1.047, X = (q, o = 0) => x + Math.cos(a + o) * q, Y = (q, o = 0) => h / 2 + Math.sin(a + o) * q; g.beginPath(); g.moveTo(x, h / 2); g.lineTo(X(40), Y(40)); g.moveTo(X(24), Y(24)); g.lineTo(X(38, 0.42), Y(38, 0.42)); g.moveTo(X(24), Y(24)); g.lineTo(X(38, -0.42), Y(38, -0.42)); g.stroke() } })
  cola('cafe', '#995339', (w, h) => { g.save(); g.translate(w / 2, h * 0.34); g.rotate(0.5); bola(0, 0, 50, 36, '#ffd595'); g.strokeStyle = '#995339'; g.lineWidth = 8; g.beginPath(); g.moveTo(-46, 6); g.bezierCurveTo(-16, -22, 16, 22, 46, -6); g.stroke(); g.restore(); letra($t('Café'), w / 2, h * 0.76, 74, '#fff6e4', w * 0.84) })
  cola('perigo', '#ffca56', (w, h) => { g.fillStyle = '#48405d'; g.beginPath(); g.moveTo(66, 12); g.lineTo(34, 66); g.lineTo(58, 66); g.lineTo(48, 108); g.lineTo(88, 50); g.lineTo(62, 50); g.closePath(); g.fill() })
  cola('caixa', '#df9b52', (w, h) => { g.strokeStyle = '#ac722b'; g.lineWidth = 6; for (const x of [50, 100, 150]) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 26); g.moveTo(x - 14, 40); g.lineTo(x, 24); g.lineTo(x + 14, 40); g.stroke() } })
  cola('ovos', '#fffaf0', (w, h) => { for (const [x, c] of [[96, '#ffd195'], [170, '#ffe4bb'], [244, '#f8b472']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, h / 2 + 8, 31, 32, 0, 0, Math.PI); g.ellipse(x, h / 2 + 8, 31, 48, 0, Math.PI, 6.284); g.fill() } })
  cola('frutas', '#fffaf0', (w, h) => { g.strokeStyle = '#ffc734'; g.lineWidth = 25; g.lineCap = 'round'; for (const x of [90, 170, 250]) { g.beginPath(); g.arc(x, h / 2 - 26, 46, 0.5, 2.65); g.stroke() } g.fillStyle = '#885a2c'; for (const x of [90, 170, 250]) bola(x + 41, h / 2 - 7, 6, 9, '#885a2c', 0.6) })
  cola('limpo', '#fffaf0', (w, h) => { for (const [x, y, q] of [[90, 72, 34], [142, 46, 20], [160, 88, 26], [212, 60, 32], [256, 92, 18], [270, 48, 14]]) { bola(x, y, q, q, '#80cfe2'); bola(x - q * 0.32, y - q * 0.34, q * 0.24, q * 0.24, '#fff') } })
  cola('bemvindo', '#f0725b', (w, h) => { g.strokeStyle = '#ffeed0'; g.lineWidth = 7; g.strokeRect(12, 12, w - 24, h - 24); for (const x of [70, 160, 250]) { for (let i = 0; i < 6; i++) bola(x + Math.cos(i * 1.047) * 15, h / 2 + Math.sin(i * 1.047) * 15, 9, 9, '#ffeed0'); bola(x, h / 2, 9, 9, '#ffc54c') } })
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return m
}
export function tinge(g, cor, adesivo) {
  g = g.index ? g.toNonIndexed() : g; const c = new T.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3), uv = g.attributes.uv, [x, y, w, h] = adesivo ? ADESIVO[adesivo] : BRANCO, u2 = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; u2[i * 2] = (x + (adesivo ? 1 + uv.getX(i) * (w - 2) : w / 2)) / LADO; u2[i * 2 + 1] = 1 - (y + (adesivo ? 1 + (1 - uv.getY(i)) * (h - 2) : h / 2)) / LADO }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); g.setAttribute('uv', new T.BufferAttribute(u2, 2)); return g
}
// monta peças e devolve uma geometria só
export class Molde {
  p = []
  geo(g, cor, ad) { this.p.push(tinge(g, cor, ad)); return this }
  caixa(w, h, d, x, y, z, cor, r = 0.05) { return this.geo(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)).translate(x, y, z), cor) }
  tubo(r1, r2, h, x, y, z, cor, n = 16) { return this.geo(new T.CylinderGeometry(r1, r2, h, n).translate(x, y, z), cor) }
  bola(r, x, y, z, cor, sx = 1, sy = 1, sz = 1, n = 14) { return this.geo(new T.SphereGeometry(r, n, Math.round(n * 0.7)).scale(sx, sy, sz).translate(x, y, z), cor) }
  cola(ad, w, h, x, y, z, ry = 0, rx = 0) { return this.geo(new T.PlaneGeometry(w, h).rotateX(rx).rotateY(ry).translate(x, y, z), '#ffffff', ad) }
  torno(pts, cor, x = 0, y = 0, z = 0, n = 16) { return this.geo(new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n).translate(x, y, z), cor) }
  junta() { return mergeGeometries(this.p) }
}
const curva = (pts, r, n = 14, m = 7) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n, r, m)

// cada um tem o pé em y = 0 e a frente em +z
const FORMAS = [
  () => { // pacote de açúcar
    const m = new Molde(); m.geo(new RoundedBoxGeometry(0.4, 0.46, 0.24, 3, 0.07).translate(0, 0.23, 0), '#ffffff'); m.caixa(0.34, 0.07, 0.12, 0, 0.47, 0, '#eaf3ff', 0.03); m.caixa(0.36, 0.03, 0.14, 0, 0.5, 0, '#3f8fe0', 0.012); return m.cola('acucar', 0.37, 0.3, 0, 0.22, 0.124).junta()
  },
  () => { // caixinha de leite
    const m = new Molde(); m.caixa(0.3, 0.42, 0.28, 0, 0.21, 0, '#ffffff', 0.02); const t = new T.CylinderGeometry(0.001, 0.205, 0.16, 4).rotateY(0.785).scale(1.02, 1, 0.96).translate(0, 0.49, 0); m.geo(t, '#5aa9ee'); m.caixa(0.3, 0.07, 0.03, 0, 0.57, 0, '#2f7fd8', 0.01); m.tubo(0.045, 0.045, 0.04, 0, 0.5, 0.09, '#e8503f', 10); m.p.at(-1).rotateX(0); return m.cola('leite', 0.28, 0.27, 0, 0.2, 0.143).junta()
  },
  () => { // bandeja de ovos
    const m = new Molde(); m.caixa(0.44, 0.1, 0.32, 0, 0.06, 0, '#9dbfd8', 0.04); for (let i = 0; i < 6; i++) { const x = -0.14 + (i % 3) * 0.14, z = i < 3 ? -0.075 : 0.075; m.tubo(0.068, 0.05, 0.05, x, 0.12, z, '#88adc9', 10); m.bola(0.066, x, 0.19, z, i % 2 ? '#fff1de' : '#f3c9a0', 1, 1.28, 1, 12) } return m.junta()
  },
  () => { // açaí no copo
    const m = new Molde(); m.tubo(0.17, 0.12, 0.34, 0, 0.17, 0, '#5a1c54', 18); m.bola(0.165, 0, 0.35, 0, '#6d2a66', 1, 0.55, 1, 14); for (let i = 0; i < 3; i++) m.tubo(0.05, 0.05, 0.02, Math.cos(i * 2.1) * 0.07, 0.44, Math.sin(i * 2.1) * 0.07, '#ffe9a3', 10); m.geo(new T.CapsuleGeometry(0.018, 0.3, 4, 8).rotateZ(-0.4).translate(0.12, 0.5, 0), '#ff8fb8'); return m.geo(new T.CylinderGeometry(0.168, 0.137, 0.2, 18, 1, true, -0.9, 1.8).translate(0, 0.18, 0), '#ffffff', 'acai').junta()
  },
  () => { // picolé
    const m = new Molde(); m.geo(new T.CapsuleGeometry(0.13, 0.2, 6, 16).scale(1, 1, 0.52).translate(0, 0.38, 0), '#ff8fb8'); m.geo(new T.SphereGeometry(0.133, 16, 8, 0, 6.3, 0, 1.5).scale(1, 1, 0.54).translate(0, 0.48, 0), '#8a4a35'); for (const [x, y] of [[-0.05, 0.55], [0.05, 0.53], [0, 0.585]]) m.bola(0.013, x, y, 0.05, '#fff6d6', 1, 1, 1, 6); m.caixa(0.055, 0.2, 0.03, 0, 0.1, 0, '#edc48e', 0.012); return m.junta()
  },
  () => { // três pãezinhos
    const m = new Molde(); for (const [x, y, z, r] of [[-0.13, 0.1, 0.02, 0.3], [0.13, 0.1, 0.03, -0.2], [0, 0.26, 0, 0.1]]) { const g = new Molde(); g.bola(0.15, 0, 0, 0, '#e59a45', 1.15, 0.72, 0.9, 14); g.bola(0.135, 0, 0.028, 0, '#f3bf6e', 1.1, 0.7, 0.85, 12); for (const q of g.p) m.p.push(q.rotateY(r).translate(x, y, z)) } return m.junta()
  },
  () => { // penca de banana
    const m = new Molde(); for (let i = 0; i < 5; i++) { const g = curva([[0, 0.5, 0], [0.05, 0.4, 0.09], [0.06, 0.24, 0.15], [0, 0.08, 0.13]], 0.055, 12, 9).rotateY((i - 2) * 0.42); m.geo(g, i % 2 ? '#ffd83d' : '#ffe566'); const p = new T.Vector3(0, 0.07, 0.125).applyAxisAngle(new T.Vector3(0, 1, 0), (i - 2) * 0.42); m.bola(0.03, p.x, p.y, p.z, '#7a5a2a', 1, 1, 1, 8) } m.tubo(0.05, 0.07, 0.1, 0, 0.52, 0, '#a08a3a', 8); return m.junta()
  },
  () => { // caixa de sabão
    const m = new Molde(); m.caixa(0.34, 0.46, 0.18, 0, 0.23, 0, '#2aa7c9', 0.03); m.caixa(0.345, 0.06, 0.185, 0, 0.44, 0, '#ffd23f', 0.02); return m.cola('sabao', 0.31, 0.27, 0, 0.21, 0.092).junta()
  },
  () => { // pacote de café a vácuo
    const m = new Molde(); m.caixa(0.32, 0.42, 0.22, 0, 0.21, 0, '#7a4a35', 0.05); m.caixa(0.3, 0.05, 0.1, 0, 0.44, 0, '#5c3424', 0.02); m.caixa(0.325, 0.05, 0.225, 0, 0.07, 0, '#ef7f3d', 0.02); return m.cola('cafe', 0.27, 0.27, 0, 0.25, 0.113).junta()
  },
  () => { // refrigerante
    const m = new Molde(); m.torno([[0.001, 0], [0.12, 0], [0.13, 0.03], [0.13, 0.32], [0.1, 0.42], [0.05, 0.5], [0.045, 0.58], [0.001, 0.58]], '#ff9a4a'); m.tubo(0.056, 0.056, 0.05, 0, 0.6, 0, '#ffffff', 12)
    return m.geo(new T.CylinderGeometry(0.133, 0.133, 0.16, 18, 1, true, -1.25, 2.5).translate(0, 0.2, 0), '#ffffff', 'refri').geo(new T.CylinderGeometry(0.133, 0.133, 0.16, 18, 1, true, 1.25, 3.78).translate(0, 0.2, 0), '#e8503f').junta()
  },
]
// bolo com cobertura e cereja
FORMAS.push(() => { const m = new Molde(); m.tubo(0.25, 0.25, 0.06, 0, 0.03, 0, '#fffaf0', 18); m.tubo(0.21, 0.22, 0.17, 0, 0.14, 0, '#f3b65c', 18); m.tubo(0.22, 0.22, 0.06, 0, 0.25, 0, '#ff8fb8', 18); for (let i = 0; i < 7; i++) m.bola(0.045, Math.cos(i * 0.9) * 0.19, 0.23, Math.sin(i * 0.9) * 0.19, '#ff8fb8', 1, 1.5, 1, 8); m.bola(0.065, 0, 0.32, 0, '#d9261c', 1, 1, 1, 10); return m.junta() })
// garrafão de água
FORMAS.push(() => { const m = new Molde(); m.torno([[0.001, 0], [0.17, 0], [0.2, 0.04], [0.2, 0.15], [0.18, 0.18], [0.2, 0.21], [0.2, 0.36], [0.16, 0.44], [0.07, 0.49], [0.065, 0.54], [0.001, 0.54]], '#5fc0f2', 0, 0, 0, 20); m.tubo(0.085, 0.085, 0.06, 0, 0.57, 0, '#1746a2', 14); m.tubo(0.204, 0.204, 0.1, 0, 0.285, 0, '#ffffff', 20); return m.junta() })
// saco de gelo
FORMAS.push(() => { const m = new Molde(); m.caixa(0.38, 0.34, 0.24, 0, 0.17, 0, '#cdeffc', 0.1); m.caixa(0.22, 0.08, 0.1, 0, 0.37, 0, '#8fd4f2', 0.03); m.caixa(0.26, 0.12, 0.02, 0, 0.17, 0.125, '#2f78d0', 0.005); for (const [x, y] of [[-0.09, 0.45], [0.07, 0.47], [0, 0.43]]) m.caixa(0.09, 0.09, 0.09, x, y, 0.02, '#f1fcff', 0.02); return m.junta() })
export const balde = () => { const m = new Molde(); m.torno([[0.001, 0], [0.2, 0], [0.27, 0.36], [0.29, 0.37], [0.25, 0.37], [0.19, 0.04], [0.001, 0.04]], '#ef6a5a', 0, 0, 0, 20); for (let i = 0; i < 7; i++) m.caixa(0.11, 0.11, 0.11, Math.cos(i * 2.4) * 0.11, 0.33 + (i % 3) * 0.04, Math.sin(i * 2.4) * 0.11, '#e4f8ff', 0.025); m.geo(curva([[-0.27, 0.35, 0], [-0.18, 0.58, 0], [0.18, 0.58, 0], [0.27, 0.35, 0]], 0.016, 14, 6), '#5b7fae'); return m.junta() }
// o carro que espera o garrafão
export const carro = () => { const m = new Molde(); m.caixa(2.3, 0.55, 1.15, 0, 0.5, 0, '#3fae9a', 0.22); m.caixa(1.3, 0.52, 1.05, -0.1, 0.96, 0, '#3fae9a', 0.22); for (const z of [-0.535, 0.535]) for (const x of [-0.42, 0.18]) m.caixa(0.5, 0.3, 0.02, x, 1, z, '#cdeffc', 0.005); for (const x of [-0.75, 0.75]) for (const z of [-0.55, 0.55]) m.geo(new T.CylinderGeometry(0.25, 0.25, 0.18, 16).rotateX(1.571).translate(x, 0.25, z), '#2b2a55'); m.caixa(0.06, 0.14, 0.24, 1.15, 0.55, 0.35, '#ffe27a', 0.02); m.caixa(0.06, 0.14, 0.24, 1.15, 0.55, -0.35, '#ffe27a', 0.02); return m.junta() }
let feitos; export const formas = () => (feitos ||= FORMAS.map((f) => f()))
export const caixote = () => { const m = new Molde(); m.caixa(0.66, 0.4, 0.5, 0, 0.2, 0, '#c99a63', 0.03); m.caixa(0.58, 0.05, 0.42, 0, 0.39, 0, '#7a5230', 0.02); for (const s of [-1, 1]) m.geo(new RoundedBoxGeometry(0.64, 0.025, 0.2, 1, 0.01).rotateX(s * 0.9).translate(0, 0.45, s * 0.3), '#dcb07a'); return m.cola('caixa', 0.4, 0.18, 0, 0.2, 0.253).junta() }
export { curva }
// o que se leva na mão: cestinha de compras, sacola de quem já pagou e rodo
export const cestinha = () => { const m = new Molde(); m.geo(new T.CylinderGeometry(0.3, 0.23, 0.26, 4, 1, true).rotateY(0.785).scale(1.12, 1, 0.82).translate(0, 0.13, 0), '#ef6a5a'); m.geo(new T.CylinderGeometry(0.225, 0.295, 0.25, 4, 1, true).rotateY(0.785).scale(1.1, 1, 0.8).translate(0, 0.135, 0).scale(-1, 1, 1), '#c94a40'); m.caixa(0.36, 0.03, 0.26, 0, 0.02, 0, '#c94a40', 0.01); for (const z of [-0.175, 0.175]) m.caixa(0.5, 0.045, 0.035, 0, 0.26, z, '#ff8f7f', 0.012); for (const x of [-0.24, 0.24]) m.caixa(0.035, 0.045, 0.37, x, 0.26, 0, '#ff8f7f', 0.012); return m.geo(curva([[-0.24, 0.26, 0], [-0.2, 0.5, 0], [0, 0.58, 0], [0.2, 0.5, 0], [0.24, 0.26, 0]], 0.022, 14, 7), '#fff4df').junta() }
export const sacola = () => { const m = new Molde(); m.caixa(0.42, 0.44, 0.26, 0, 0.22, 0, '#e8bd84', 0.03); m.caixa(0.36, 0.02, 0.2, 0, 0.435, 0, '#a57843', 0.005); m.bola(0.07, 0, 0.23, 0.13, '#ef6a5a', 1, 1, 0.1, 14); for (const z of [-0.1, 0.1]) m.geo(curva([[-0.1, 0.43, z], [-0.08, 0.58, z], [0.08, 0.58, z], [0.1, 0.43, z]], 0.015, 10, 6), '#c08a4e'); m.p.push(tinge(new T.ConeGeometry(0.07, 0.24, 7).rotateZ(-0.3).translate(-0.1, 0.52, 0), '#5fbf6a')); return m.junta() }
export const rodo = () => { const m = new Molde(); m.tubo(0.025, 0.025, 1.3, 0, 0.7, 0, '#ffce2e', 8); m.caixa(0.62, 0.07, 0.09, 0, 0.09, 0, '#ef6a5a', 0.02); m.caixa(0.62, 0.06, 0.03, 0, 0.03, 0, '#2b3a55', 0.01); return m.junta() }
