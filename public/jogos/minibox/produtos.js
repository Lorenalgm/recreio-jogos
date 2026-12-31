// A forma de cada produto e as ferramentas de modelar. Tudo que é parado vira uma peça só, com a cor no vértice;
// os rótulos saem de uma folha de adesivos desenhada na hora.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const LADO = 1024, BRANCO = [8, 8, 8, 8]
// onde cada adesivo fica na folha: x, y, largura, altura
export const ADESIVO = { farinha: [64, 0, 300, 220], refri: [380, 0, 360, 150], sabao: [760, 0, 250, 200], acai: [64, 240, 300, 180], chopp: [380, 170, 420, 170], pao: [380, 360, 420, 150], camarao: [64, 440, 300, 170], frio: [64, 630, 460, 130], jornal: [820, 220, 200, 200], perigo: [560, 540, 120, 120], sul: [700, 540, 300, 110], caixa: [820, 440, 200, 90], saco: [560, 680, 260, 200] }
const PINCEL = 'Knewave,"Bagel Fat One",sans-serif'
export function folha() {
  const c = document.createElement('canvas'); c.width = c.height = LADO; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, LADO, LADO)
  g.textAlign = 'center'; g.textBaseline = 'middle'
  const cola = (k, fundo, f) => { const [x, y, w, h] = ADESIVO[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.fillStyle = fundo; g.fillRect(0, 0, w, h); f(w, h); g.restore() }
  const letra = (t, x, y, corpo, cor, max, borda, bc) => { g.font = `${corpo}px ${PINCEL}`; while (g.measureText(t).width > max && corpo > 12) g.font = `${corpo -= 2}px ${PINCEL}`; if (borda) { g.lineJoin = 'round'; g.lineWidth = borda; g.strokeStyle = bc; g.strokeText(t, x, y) } g.fillStyle = cor; g.fillText(t, x, y) }
  cola('farinha', '#f7e2a4', (w, h) => { g.fillStyle = '#e2453b'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.43, h * 0.36, 0, 0, 7); g.fill(); letra($t('Farinha'), w / 2, h * 0.44, 70, '#fff3c4', w * 0.74); letra($t('do Pacuí'), w / 2, h * 0.68, 32, '#ffd23f', w * 0.6) })
  cola('refri', '#e2312f', (w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, h * 0.8, w, h * 0.2); g.fillStyle = '#1f8a4c'; g.fillRect(0, 0, w, h * 0.12); letra($t('Guaraná'), w / 2, h * 0.47, 78, '#fff', w * 0.8) })
  cola('sabao', '#2aa7c9', (w, h) => { g.fillStyle = '#fff'; for (const [x, y, r] of [[30, 34, 16], [66, 22, 9], [214, 168, 18], [184, 182, 9], [222, 34, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } letra($t('Sabão'), w / 2, h / 2, 74, '#fff', w * 0.84, 12, '#165f8a') })
  cola('acai', '#4a1746', (w, h) => { letra($t('Açaí'), w / 2, h * 0.42, 96, '#ffffff', w * 0.84); letra($t('batido agora'), w / 2, h * 0.79, 38, '#ffd23f', w * 0.84) })
  cola('chopp', '#fff', (w, h) => { g.fillStyle = '#e9487f'; g.fillRect(0, h - 22, w, 22); letra($t('Chopp'), w * 0.36, h * 0.44, 92, '#2467bb', w * 0.6); letra($t('de cupuaçu'), w * 0.76, h * 0.46, 40, '#e2453b', w * 0.36) })
  cola('pao', '#ffd23f', (w, h) => { letra($t('Pão quentinho'), w / 2, h / 2, 74, '#c02d2a', w * 0.9) })
  cola('camarao', '#ffffff', (w, h) => { letra($t('Camarão'), w / 2, h * 0.4, 74, '#e2453b', w * 0.86); letra($t('do Bailique'), w / 2, h * 0.76, 38, '#2467bb', w * 0.7) })
  cola('frio', '#e2312f', (w, h) => { letra($t('Bem gelado'), w / 2, h / 2, 78, '#fff', w * 0.86) })
  cola('jornal', '#ece7da', (w, h) => { g.fillStyle = '#8d8a84'; for (let y = 10; y < h; y += 14) for (let x = 8; x < w; x += 66) g.fillRect(x, y, 40 + (y * 7 % 18), 5); g.fillStyle = '#5b5852'; g.fillRect(8, 60, 90, 44) })
  cola('perigo', '#ffd23f', (w, h) => { g.fillStyle = '#15233f'; g.beginPath(); g.moveTo(66, 12); g.lineTo(34, 66); g.lineTo(58, 66); g.lineTo(48, 108); g.lineTo(88, 50); g.lineTo(62, 50); g.closePath(); g.fill() })
  cola('sul', '#ffffff', (w, h) => { g.fillStyle = '#ffce2e'; g.fillRect(w / 2 - 5, 0, 10, h); letra('N', w * 0.24, h / 2, 74, '#2467bb', 90); letra('S', w * 0.76, h / 2, 74, '#e2453b', 90) })
  cola('caixa', '#c99a63', (w, h) => { g.strokeStyle = '#8a6034'; g.lineWidth = 6; for (const x of [50, 100, 150]) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 26); g.moveTo(x - 14, 40); g.lineTo(x, 24); g.lineTo(x + 14, 40); g.stroke() } })
  cola('saco', '#efe2c4', (w, h) => { g.strokeStyle = '#d6c49b'; g.lineWidth = 3; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(i * 10, 0); g.lineTo(i * 10, h); g.moveTo(0, i * 10); g.lineTo(w, i * 10); g.stroke() } letra('60 kg', w / 2, h / 2, 70, '#2f7d4f', w * 0.7) })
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
  () => { // farinha: saco plástico amarrado
    const m = new Molde(); m.geo(new RoundedBoxGeometry(0.42, 0.44, 0.26, 4, 0.12).translate(0, 0.23, 0), '#f3d480'); m.torno([[0.13, 0.4], [0.05, 0.48], [0.045, 0.5], [0.1, 0.6], [0.001, 0.57]], '#f9e7b4'); m.tubo(0.058, 0.058, 0.035, 0, 0.49, 0, '#e2453b', 10); return m.cola('farinha', 0.34, 0.25, 0, 0.22, 0.134).junta()
  },
  () => { // guaraná de vidro
    const m = new Molde(); m.torno([[0.001, 0], [0.12, 0], [0.13, 0.03], [0.13, 0.32], [0.1, 0.42], [0.05, 0.5], [0.045, 0.6], [0.001, 0.6]], '#2f7d3a'); m.tubo(0.056, 0.056, 0.05, 0, 0.62, 0, '#ffd23f', 12)
    return m.geo(new T.CylinderGeometry(0.133, 0.133, 0.16, 18, 1, true, -1.25, 2.5).translate(0, 0.2, 0), '#ffffff', 'refri').geo(new T.CylinderGeometry(0.133, 0.133, 0.16, 18, 1, true, 1.25, 3.78).translate(0, 0.2, 0), '#e2312f').junta()
  },
  () => { // cacho de pupunha
    const m = new Molde(), cor = ['#ff7a1f', '#f4511e', '#ff9b2e', '#e23d1e']; let k = 0
    for (const [n, r, y] of [[6, 0.17, 0.13], [5, 0.13, 0.28], [3, 0.07, 0.4]]) for (let i = 0; i < n; i++, k++) { const a = i / n * 6.283 + y * 5, x = Math.cos(a) * r, z = Math.sin(a) * r; m.bola(0.1, x, y, z, cor[k % 4], 1, 1.12, 1, 10); m.geo(new T.ConeGeometry(0.045, 0.05, 5).translate(x * 1.08, y + 0.11, z * 1.08), '#4d7c2a') }
    return m.geo(curva([[0, 0.3, 0], [0.01, 0.52, 0], [0.07, 0.64, 0]], 0.028, 6, 6), '#7d8a3a').junta()
  },
  () => { // açaí no saquinho
    const m = new Molde(); m.torno([[0.001, 0], [0.13, 0.01], [0.19, 0.08], [0.2, 0.18], [0.16, 0.3], [0.05, 0.39], [0.035, 0.42], [0.1, 0.52], [0.001, 0.49]], '#57194f', 0, 0, 0, 14); m.tubo(0.05, 0.05, 0.03, 0, 0.41, 0, '#ffffff', 10)
    return m.geo(new T.CylinderGeometry(0.199, 0.196, 0.13, 14, 1, true, -0.8, 1.6).translate(0, 0.17, 0), '#ffffff', 'acai').junta()
  },
  () => { // chopp: suco congelado no saquinho comprido
    const m = new Molde(), s = (x, ry, c) => { const g = new Molde(); g.geo(new T.CapsuleGeometry(0.065, 0.34, 5, 12).translate(0, 0.24, 0), c); g.geo(new T.ConeGeometry(0.06, 0.1, 8).rotateX(Math.PI).translate(0, 0.52, 0), '#ffffff'); g.tubo(0.022, 0.022, 0.03, 0, 0.475, 0, '#ffffff', 8); for (const q of g.p) m.p.push(q.rotateZ(ry).translate(x, 0, 0)) }
    s(-0.09, 0.16, '#fff0c9'); s(0.09, -0.16, '#ff8fb8'); return m.junta()
  },
  () => { // três pães carecas
    const m = new Molde(); for (const [x, y, z, r] of [[-0.13, 0.1, 0.02, 0.3], [0.13, 0.1, 0.03, -0.2], [0, 0.26, 0, 0.1]]) { const g = new Molde(); g.bola(0.15, 0, 0, 0, '#e59a45', 1.15, 0.72, 0.9, 14); g.bola(0.135, 0, 0.028, 0, '#f3bf6e', 1.1, 0.7, 0.85, 12); for (const q of g.p) m.p.push(q.rotateY(r).translate(x, y, z)) } return m.junta()
  },
  () => { // camarão no jornal
    const m = new Molde(); m.geo(new T.CylinderGeometry(0.21, 0.05, 0.4, 14, 1, true).translate(0, 0.2, 0), '#ffffff', 'jornal'); m.geo(new T.CircleGeometry(0.205, 14).rotateX(-1.571).translate(0, 0.37, 0), '#d8d2c2')
    for (let i = 0; i < 6; i++) { const a = i * 1.047, g = new T.TorusGeometry(0.085, 0.036, 7, 12, 4.2).rotateZ(0.6).rotateY(a).translate(Math.cos(a) * 0.1, 0.44 + (i % 2) * 0.05, Math.sin(a) * 0.1); m.geo(g, i % 2 ? '#ff7d5c' : '#ff9a76') } return m.junta()
  },
  () => { // caixa de sabão
    const m = new Molde(); m.caixa(0.34, 0.46, 0.18, 0, 0.23, 0, '#2aa7c9', 0.03); m.caixa(0.345, 0.06, 0.185, 0, 0.44, 0, '#ffd23f', 0.02); return m.cola('sabao', 0.31, 0.27, 0, 0.21, 0.092).junta()
  },
]
let feitos; export const formas = () => (feitos ||= FORMAS.map((f) => f()))
export const caixote = () => { const m = new Molde(); m.caixa(0.66, 0.4, 0.5, 0, 0.2, 0, '#c99a63', 0.03); m.caixa(0.58, 0.05, 0.42, 0, 0.39, 0, '#7a5230', 0.02); for (const s of [-1, 1]) m.geo(new RoundedBoxGeometry(0.64, 0.025, 0.2, 1, 0.01).rotateX(s * 0.9).translate(0, 0.45, s * 0.3), '#dcb07a'); return m.cola('caixa', 0.4, 0.18, 0, 0.2, 0.253).junta() }
export { curva }
