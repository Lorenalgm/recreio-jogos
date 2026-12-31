// Os Gudes em 3D, com cara de brinquedo de vinil fosco.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const TINTA = '#15233f'
// brilho: 0 papel e pano, 1 vinil, 3 olho molhado
const pintar = (g, cor, brilho = 1) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.setAttribute('brilho', new T.BufferAttribute(new Float32Array(n).fill(brilho), 1)); g.deleteAttribute('uv'); return g }
const bola = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 16, 12).scale(sx, sy, sz).translate(x, y, z)
const mat = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.46, clearcoat: 0.3, clearcoatRoughness: 0.38, envMapIntensity: 0.62 })
mat.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float brilho; varying float vBrilho;\nvoid main() { vBrilho = brilho;')
  sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vBrilho;\nvoid main() {')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vBrilho < 1. ? mix(.95, roughness, vBrilho) : mix(roughness, .1, clamp((vBrilho - 1.) * .5, 0., 1.));')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.clearcoat *= clamp(vBrilho, 0., 1.);')
    // na curva a cor fica mais funda e quente, como luz que entra um pouco no plástico
    .replace('#include <lights_fragment_begin>', 'float curva = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 1.8); material.diffuseColor = mix(material.diffuseColor, material.diffuseColor * material.diffuseColor * vec3(1.05, 1.02, .95), curva * .5 * clamp(vBrilho, 0., 1.));\n #include <lights_fragment_begin>')
}
// quem está longe é uma peça só, sem o verniz: ali o Gude tem uns 15 pixels
const LONGE = 22, matLonge = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, envMapIntensity: 0.62 })
// estúdio só dos Gudes: uma janela grande e macia de um lado, um rebatedor do outro
export function prepararVinil(r) {
  const c = new T.Scene(), luz = (cor, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); c.add(m) }
  c.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#b9a3ad', side: T.BackSide })))
  luz('#fff6e6', 9, 9, 9, -7, 8, 6); luz('#ffffff', 5, 7, 5, 8, 7, -5); luz('#ffd9e6', 2.2, 14, 5, 9, 1, 7); luz('#8d6f7c', 1, 22, 22, 0, -9, 0)
  const pm = new T.PMREMGenerator(r); mat.envMap = pm.fromScene(c, 0.05).texture; mat.needsUpdate = true; matLonge.envMap = mat.envMap; matLonge.needsUpdate = true; pm.dispose()
}
// sombra macia de contato: escurece debaixo do chapéu, perto do chão e na axila
function contato(g, topo, base) {
  const p = g.attributes.position, c = g.attributes.color, m = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (1 - 0.3 * m(topo - 0.17, topo + 0.02, y)) * (0.74 + 0.26 * m(base, base + 0.3, y)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k) }
}
const LISTRA = { '#ff8fb1': '#2e78d2', '#7fe0c3': '#e8437b', '#ff9a3d': '#1f7a5a', '#b59cff': '#ffce2e', '#3b4a6b': '#ffce2e' }
// perna, meia e tênis numa peça só: a meia esquerda fica em pé, a direita caiu
function pe(s, cor) {
  const tubo = (r, de, ate, c) => pintar(new T.CylinderGeometry(r, r, ate - de, 12).translate(0, (de + ate) / 2, 0), c)
  const l = LISTRA[cor] || '#ef5a40', topo = s < 0 ? 0.27 : 0.12, p = [
    pintar(bola(0.17, 0, 0.01, -0.05, 1, 0.72, 1.35), TINTA), pintar(bola(0.18, 0, -0.07, -0.05, 1, 0.3, 1.36), '#ffffff'),
    tubo(0.095, 0.05, 0.42, tom(cor)), tubo(0.12, 0.04, topo, '#ffffff'), tubo(0.125, topo - 0.07, topo - 0.02, l)]
  if (s < 0) p.push(tubo(0.125, topo - 0.16, topo - 0.11, l)); else p.push(pintar(new T.TorusGeometry(0.115, 0.028, 6, 14).rotateX(1.57).translate(0, topo, 0), '#ffffff'))
  return mergeGeometries(p)
}

function chapeu(n) {
  const p = []
  const add = (g, c) => p.push(pintar(g, c))
  if (n === 1) { add(new T.SphereGeometry(0.47, 16, 8, 0, 6.3, 0, 1.5), '#ef5a40'); add(new T.CylinderGeometry(0.34, 0.34, 0.06, 16).scale(1, 1, 1.1).translate(0, 0.05, -0.42), '#ef5a40') }
  if (n === 2) { for (const s of [-1, 1]) add(new T.ConeGeometry(0.24, 0.42, 10).rotateZ(s * 1.57).translate(s * 0.22, 0.42, 0), '#e8437b'); add(bola(0.12, 0, 0.42, 0), '#c22f63') }
  if (n === 3) { add(new T.CylinderGeometry(0.04, 0.05, 0.36, 6).translate(0, 0.55, 0), '#1f7a5a'); for (const s of [-1, 1]) add(bola(0.24, 0, 0, 0, 1, 0.35, 0.6).rotateZ(s * 0.5).translate(s * 0.22, 0.78, 0), '#58b368') }
  if (n === 4) { add(new T.CylinderGeometry(0.36, 0.32, 0.18, 12, 1, true).translate(0, 0.42, 0), '#ffce2e'); add(new T.CylinderGeometry(0.33, 0.31, 0.16, 12).translate(0, 0.4, 0), '#e8a91c'); for (let i = 0; i < 6; i++) add(new T.ConeGeometry(0.1, 0.24, 6).translate(Math.cos(i * 1.047) * 0.33, 0.6, Math.sin(i * 1.047) * 0.33), '#ffce2e') }
  if (n === 5) { add(new T.CylinderGeometry(0.03, 0.03, 0.42, 6).translate(0, 0.62, 0), TINTA); add(bola(0.13, 0, 0.88, 0), '#ef5a40') }
  if (n === 6) { add(new T.CylinderGeometry(0.3, 0.44, 0.52, 18).translate(0, 0.45, 0), '#dfeaff'); add(new T.TorusGeometry(0.44, 0.04, 6, 20).rotateX(1.57).translate(0, 0.2, 0), '#8ed0ff') }
  const cil = (a, b, h, y, c) => add(new T.CylinderGeometry(a, b, h, 20).translate(0, y, 0), c), cone = (r, h, y, c) => add(new T.ConeGeometry(r, h, 18).translate(0, y, 0), c)
  if (n === 7) { cil(0.6, 0.6, 0.06, 0.28, TINTA); cil(0.36, 0.34, 0.62, 0.6, TINTA); cil(0.37, 0.37, 0.12, 0.38, '#ef5a40') }
  if (n === 8) { cil(0.68, 0.74, 0.06, 0.27, '#e9b949'); add(bola(0.42, 0, 0.3, 0, 1, 0.95, 1), '#e9b949'); cil(0.43, 0.44, 0.1, 0.35, '#c22f63') }
  if (n === 9) { cone(0.32, 0.75, 0.7, '#7fe0c3'); for (const [r, y] of [[0.285, 0.44], [0.19, 0.66], [0.1, 0.87]]) add(new T.TorusGeometry(r, 0.035, 6, 18).rotateX(1.57).translate(0, y, 0), '#e8437b'); add(bola(0.1, 0, 1.1, 0), '#ffce2e') }
  if (n === 10) { add(new T.SphereGeometry(0.49, 18, 10, 0, 6.3, 0, 1.5), '#3f7fd6'); add(new T.TorusGeometry(0.46, 0.09, 8, 22).rotateX(1.57).translate(0, 0.12, 0), '#fff8ea'); add(bola(0.15, 0, 0.56, 0), '#fff8ea') }
  if (n === 11) for (const s of [-1, 1]) { add(new T.ConeGeometry(0.19, 0.4, 4).rotateY(0.785).rotateZ(-s * 0.35).translate(s * 0.28, 0.46, 0), TINTA); add(new T.ConeGeometry(0.11, 0.26, 4).rotateY(0.785).rotateZ(-s * 0.35).translate(s * 0.27, 0.43, -0.08), '#ff8fb1') }
  if (n === 12) { cil(0.68, 0.7, 0.06, 0.27, '#6a4bb8'); cone(0.4, 0.95, 0.75, '#6a4bb8'); cil(0.39, 0.4, 0.1, 0.35, '#ffce2e') }
  if (n === 13) { add(new T.SphereGeometry(0.48, 16, 8, 0, 6.3, 0, 1.5), '#ef5a40'); cil(0.03, 0.03, 0.2, 0.56, TINTA); for (const s of [-1, 1]) add(bola(0.2, s * 0.2, 0.67, 0, 1, 0.2, 0.45), s > 0 ? '#7fe0c3' : '#ff8fb1') }
  if (n === 14) { cil(0.66, 0.6, 0.07, 0.27, '#8a5330'); for (const s of [-1, 1]) add(bola(0.3, s * 0.58, 0.36, 0, 0.35, 0.5, 1.5), '#8a5330'); cil(0.3, 0.38, 0.42, 0.5, '#8a5330'); cil(0.375, 0.39, 0.1, 0.36, '#ffce2e') }
  if (n === 15) { for (let i = 0; i < 6; i++) add(bola(0.12, 0.24 + Math.cos(i * 1.047) * 0.16, 0.38 + Math.sin(i * 1.047) * 0.16, -0.18, 1, 1, 0.6), '#ff8fb1'); add(bola(0.11, 0.24, 0.38, -0.23), '#ffce2e') }
  if (n === 16) { cil(0.37, 0.36, 0.34, 0.42, '#fff8ea'); for (let i = 0; i < 6; i++) add(bola(0.21, Math.cos(i * 1.047) * 0.25, 0.66, Math.sin(i * 1.047) * 0.25), '#fff8ea'); add(bola(0.24, 0, 0.74, 0), '#fff8ea'); cil(0.38, 0.38, 0.05, 0.3, '#c9d2ce') }
  if (n === 17) {   // barquinho de papel
    const tri = (c, ...v) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...v, ...v.slice(0, 3), ...v.slice(6), ...v.slice(3, 6)], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(12), 2)); g.computeVertexNormals(); p.push(pintar(g, c, 0)) }
    for (const f of [-1, 1]) for (const l of [-1, 1]) {
      const pt = [l * 0.72, 0.62, 0], q0 = [0, 0.26, f * 0.46], q1 = [l * 0.46, 0.27, 0], alto = [0, 0.44, f * 0.52], pico = [0, 1.02, 0]
      tri(l > 0 ? '#fffdf6' : '#ece7db', ...alto, ...pt, ...q0); tri(l > 0 ? '#fffdf6' : '#ece7db', ...pt, ...q1, ...q0); tri(l > 0 ? '#e6e0d2' : '#f4f0e6', ...pico, l * 0.42, 0.42, 0, 0, 0.36, f * 0.34)
    }
  }
  return p
}
// o mesmo contorno do pátio, girado em volta do eixo
const altura = (y) => 0.28 - (y + 14) * 0.0256
function corpoDe(F, cor) {
  const p = []; let x0 = 0, y0 = F.topo
  for (const [a, b, c, d, x, y] of F.lado) { for (let i = 0; i < 12; i++) { const t = i / 12, u = 1 - t; p.push(new T.Vector2(Math.max(0.001, (u * u * u * x0 + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * x) * 0.0195), altura(u * u * u * y0 + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * y))) } x0 = x; y0 = y }
  p.push(new T.Vector2(x0 * 0.0195, altura(-14)), new T.Vector2(0.001, altura(-14))); p.reverse()
  const q = pintar(new T.LatheGeometry(p, 40), cor)
  if (F.calca) { const n = q.attributes.position, c = q.attributes.color, a = new T.Color('#33415f'), lim = altura(-23); for (let i = 0; i < n.count; i += 3) if ((n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3 < lim) for (let j = 0; j < 3; j++) c.setXYZ(i + j, a.r, a.g, a.b) }
  return { q, raio: (y) => { let m = 0.3; for (let i = 1; i < p.length; i++) if (p[i - 1].y <= y && p[i].y >= y) m = p[i - 1].x + (p[i].x - p[i - 1].x) * (y - p[i - 1].y) / (p[i].y - p[i - 1].y || 1); return m } }
}
const tom = (c) => (c === '#ffce2e' ? '#ffe02c' : c)   // a luz da Gincana puxa o amarelo pro laranja
function estrela(r) {
  const f = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 + 1.57, q = i % 2 ? r * 0.55 : r; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q) } f.closePath()
  return new T.ExtrudeGeometry(f, { depth: 0.012, bevelSize: r * 0.12, bevelThickness: 0.012, bevelSegments: 3 }).translate(0, 0, -0.012)
}
// peças iguais dividem a mesma geometria
const guardadas = new Map(), guarda = (k, f) => { if (!guardadas.has(k)) guardadas.set(k, f()); return guardadas.get(k) }
export function criarBoneco(cena, { nome, cor, chapeu: ch = 0, eu }) {
  const escuro = new T.Color(cor).getHSL({}).l < 0.4, olho = escuro ? '#ffffff' : TINTA
  const F = BONECOS.find((f) => f.cor === cor) || BONECOS[0], { q: corpoGeo, raio } = corpoDe(F, tom(cor)), partes = [corpoGeo]
  // gruda uma peça na frente do corpo, na posição do desenho 2D (o desenho olha de frente, então x inverte)
  let destino = partes
  const cola = (geo, c, x, y, fora = 0, br = 1) => { const h = altura(y), r = raio(h) + fora, a = Math.asin(Math.max(-0.95, Math.min(0.95, x * 0.0195 / r))); destino.push(pintar(geo.rotateY(a).translate(-Math.sin(a) * r, h, -Math.cos(a) * r), c, br)) }
  if (F.blush) for (const s of [-1, 1]) cola(bola(0.075, 0, 0, 0, 1, 0.62, 0.25), cor === '#ff8fb1' ? '#f0628f' : '#ffb0c4', s * (F.olho + 6), F.rosto + 9)
  // uma cara pra cada momento
  const arco = (r, g, a = Math.PI) => new T.TorusGeometry(r, g, 8, 18, a), sorriso = () => { cola(arco(0.08, 0.021, Math.PI * 0.84).rotateZ(Math.PI * 1.08), olho, 0, F.rosto + 6); for (const s of [-1, 1]) cola(bola(0.021, 0, 0, 0), olho, s * 4, F.rosto + 7) }
  const aberta = (r = 0.1) => cola(new T.SphereGeometry(r, 14, 8, 0, 6.3, 1.571, 1.571).scale(1, 1, 0.35), olho, 0, F.rosto + 6)
  const dois = (f) => { for (const s of [-1, 1]) f(s, s * F.olho) }, oval = (s, x) => { cola(new T.SphereGeometry(0.074, 20, 14).scale(1, 1.5, 0.5), olho, x, F.rosto, 0, 3); if (!escuro) cola(bola(0.019, 0.022, 0.05, -0.034, 1, 1.3, 0.5), '#ffffff', x, F.rosto, 0, 3) }
  const risonho = () => dois((s, x) => cola(arco(0.075, 0.022), olho, x, F.rosto + 2)), CARAS = {
    normal() { if (F.feliz) risonho(); else dois(oval); if (F.boca) aberta(); else sorriso() },
    pisca() { dois((s, x) => cola(new T.CapsuleGeometry(0.018, 0.1, 4, 8).rotateZ(1.571), olho, x, F.rosto + 1)); if (F.boca) aberta(); else sorriso() },
    feliz() { risonho(); aberta(0.115) },
    esforco() { dois((s, x) => { for (const k of [-1, 1]) cola(new T.CapsuleGeometry(0.018, 0.085, 4, 8).rotateZ(1.571 + k * s * 0.5).translate(0, k * 0.027, 0), olho, x, F.rosto) }); cola(new T.CapsuleGeometry(0.02, 0.07, 4, 8).rotateZ(1.571), olho, 0, F.rosto + 9) },
    susto() { dois((s, x) => { cola(new T.SphereGeometry(0.105, 18, 12).scale(1, 1.2, 0.4), '#ffffff', x * 1.06, F.rosto - 1, 0, 2); cola(bola(0.043, 0, 0, -0.035, 1, 1.15, 0.5), TINTA, x * 1.06, F.rosto - 1, 0, 3) }); cola(new T.SphereGeometry(0.075, 14, 10).scale(0.85, 1.25, 0.35), olho === '#ffffff' ? '#ffffff' : TINTA, 0, F.rosto + 11) },
    tonto() { dois((s, x) => { for (const k of [-1, 1]) cola(new T.CapsuleGeometry(0.019, 0.12, 4, 8).rotateZ(k * 0.785), olho, x, F.rosto) }); cola(arco(0.06, 0.019, Math.PI * 0.8).rotateZ(Math.PI * 0.1), olho, 0, F.rosto + 11) },
  }
  const caraDe = (n) => guarda('cara' + n + cor, () => { destino = []; CARAS[n](); const g = mergeGeometries(destino); destino = partes; return g })
  if (F.curativo) { const [x, y] = F.curativo, gira = x < 0 ? -0.5 : 0.5; cola(new T.CapsuleGeometry(0.055, 0.14, 6, 14).rotateZ(1.57 + gira).scale(1, 1, 0.45), '#eeb183', x, y, 0, 0.6); cola(new T.BoxGeometry(0.09, 0.09, 0.062).rotateZ(gira), '#ffe6cc', x, y, 0, 0)
    for (const l of [-1, 1]) for (const [i, k] of [[0.068, -0.022], [0.068, 0.022], [0.092, 0]]) cola(new T.CircleGeometry(0.0065, 6).rotateY(Math.PI).translate(l * i, k, -0.029).rotateZ(gira), '#b97a4c', x, y, 0, 0) }
  for (const [x, y, r, c] of F.estrela || []) cola(estrela(r * 0.021), c, x, y, -0.01)
  if (F.tinta) for (const [x, y, r, c] of [[-17, -25, 6, '#7fe0c3'], [18, -30, 6, '#ff8fb1'], [10, -21, 2.5, '#ffce2e']]) cola(bola(r * 0.019, 0, 0, 0, 1, 0.9, 0.2), c, x, y)
  if (F.borracha) { cola(new T.BoxGeometry(0.16, 0.17, 0.07).translate(-0.08, 0, 0).rotateZ(0.5), '#2e78d2', 9, -23); cola(new T.BoxGeometry(0.16, 0.17, 0.07).translate(0.08, 0, 0).rotateZ(0.5), '#ff8fb1', 9, -23) }
  const doChapeu = [], eh = [1, 10, 13].includes(ch) ? 1.09 : F.chapeu[1]   // os que abraçam a cabeça são um pouco maiores
  for (const g of chapeu(ch)) doChapeu.push(g.scale(eh, eh, eh).translate(0, -0.4 * eh + (eh > 1.05 ? 0.045 : 0), 0))
  contato(corpoGeo, ch ? altura(F.chapeu[0]) - 0.02 : 9, altura(-12))
  const g = new T.Group(), corpo = new T.Mesh(mergeGeometries(partes), mat), pes = [-1, 1].map((s) => { const m = new T.Mesh(guarda('pe' + s + cor, () => pe(s, cor)), mat); m.position.set(s * 0.2, 0.13, 0); g.add(m); return m })
  // braço inteiro, preso no ombro: engrossa até a mão
  const bracoGeo = guarda('braco' + cor, () => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = t * Math.PI; p.push(new T.Vector2(Math.max(0.001, Math.sin(a) ** 0.62 * (0.105 + 0.045 * t)), -0.27 - Math.cos(a + Math.PI) * -0.27)) } p.reverse(); const q = pintar(new T.LatheGeometry(p, 18), tom(cor)); contato(q, -0.08, -9); return q })
  const maos = [-1, 1].map((s) => { const m = new T.Mesh(bracoGeo, mat); m.position.set(s * (F.braco[0] * 0.0195 + 0.005), altura(F.braco[1]) + 0.06, 0); g.add(m); return m })
  const HY = altura(F.chapeu[0]), cara = new T.Mesh(caraDe('normal'), mat), chap = doChapeu.length ? new T.Mesh(mergeGeometries(doChapeu), mat) : null
  corpo.add(cara); if (chap) { chap.castShadow = true; chap.position.y = HY; corpo.add(chap) }
  corpo.castShadow = true; g.add(corpo); cena.add(g)
  let inteiro = null
  const deLonge = (sim) => {
    if (sim && !inteiro) {
      const l = [corpo.geometry, caraDe('normal')]; if (chap) l.push(chap.geometry.clone().translate(0, HY, 0))
      for (const s of [-1, 1]) l.push(guarda('pe' + s + cor, () => pe(s, cor)).clone().translate(s * 0.2, 0.13, 0), bracoGeo.clone().rotateZ(s * 0.4).translate(s * (F.braco[0] * 0.0195 + 0.005), altura(F.braco[1]) + 0.06, 0))
      inteiro = new T.Mesh(mergeGeometries(l), matLonge); inteiro.castShadow = true; g.add(inteiro)
    }
    if (inteiro) inteiro.visible = sim; corpo.visible = !sim; for (const m of [...pes, ...maos]) m.visible = !sim
  }
  let longe = false
  // estrelinhas em volta da cabeça de quem apanhou
  const roda = new T.Group(); for (let i = 0; i < 4; i++) { const m = new T.Mesh(guarda('zonzo' + i % 2, () => pintar(estrela(0.13), i % 2 ? '#ffffff' : '#ffd23f')), mat); m.position.set(Math.cos(i * 1.571) * 0.62, 0, Math.sin(i * 1.571) * 0.62); roda.add(m) } roda.visible = false; cena.add(roda)
  const tag = document.createElement('b'); tag.textContent = nome; tag.className = eu ? 'tag eu' : 'tag'; document.getElementById('tags').append(tag)
  let fase = Math.random() * 6, ang = Math.PI, sq = 1, vsq = 0, inc = 0, vinc = 0, rol = 0, vAnt = 0, tT = 0, tAr = 0, tFace = 0, tChao = 0, vira = 0, giraV = 0, mole = 0, hy = 0, hv = 0, hg = 0, quemCara = 'normal', prox = 2 + Math.random() * 4, prox0 = Math.random() * 3, acena = 0, desceu = 0, estavaChao = true, estavaTonto = false, estavaPeixe = 0, apanhou = false
  const eixo = new T.Vector3(1, 0, 0), qT = new T.Quaternion(), qY = new T.Quaternion(), qI = new T.Quaternion(), eI = new T.Euler(), meio = new T.Vector3(), CIMA = new T.Vector3(0, 1, 0), PI = Math.PI
  const ate = (a, b, k) => a + (b - a) * k, faz = (n) => { if (n !== quemCara) { quemCara = n; cara.geometry = caraDe(n) } }
  return {
    g, tag,
    apanhou() { const a = apanhou; apanhou = false; return a },
    // mola: v < 1 amassa, v > 1 estica; ela mesma balança até parar
    pulso(v) { sq = v; vsq = 0 },
    tomar() { hv = 6.5; hg = 9 * (Math.random() < 0.5 ? -1 : 1); tFace = 0.5 },
    mover(p, dt, t, dist = 0) {
      const l = !eu && dist > (longe ? LONGE - 2 : LONGE); if (l !== longe) deLonge(longe = l)
      g.visible = !(p.morto > 0); if (!g.visible) { roda.visible = false; mole = giraV = 0; estavaTonto = false; hy = 0; return }
      const v = Math.hypot(p.vx, p.vs), h = Math.min(dt, 1 / 30), k = (r) => 1 - Math.exp(-r * dt), tonto = p.tonto > 0, peixe = p.peixe > 0, q = p.v || p
      fase += v * dt * (1.75 + 0.5 / (1 + v)); tT = tonto ? tT + dt : 0; tFace -= dt; tAr = p.chao ? 0 : tAr + dt; tChao = p.chao ? tChao + dt : 0
      if (!p.chao) desceu = Math.min(desceu, p.vy || 0)
      if (p.chao && !estavaChao) { if (!tonto) { const f = Math.min(1, -desceu / 16); sq = 1 - 0.18 - f * 0.3; vsq = 0; hv = Math.max(hv, f * 2.6) } desceu = 0 } estavaChao = p.chao
      const da = Math.atan2(Math.sin(-p.ang - ang), Math.cos(-p.ang - ang)); ang += da * k(14); vira = ate(vira, da * 3, k(10))
      // ---- tombo: roda no ar pro lado da pancada, cai deitado e levanta
      if (tonto && !estavaTonto) { const d = v > 0.5 ? Math.atan2(p.vx, -p.vs) : Math.random() * 6; eixo.set(Math.cos(d), 0, -Math.sin(d)); mole = 0; giraV = 0; apanhou = true; hv = 6.5; hg = Math.random() < 0.5 ? 9 : -9 } estavaTonto = tonto
      if (tonto && !p.chao) { giraV = ate(giraV, 12.5, k(9)); mole += giraV * dt } else if (tonto) { const alvo = PI / 2 + 2 * PI * Math.round((mole - PI / 2) / (2 * PI)); mole = ate(mole, alvo, k(15)) } else if (mole) { const alvo = 2 * PI * Math.round((mole - 0.3) / (2 * PI)); mole = ate(mole, alvo, k(11)); if (Math.abs(mole - alvo) < 0.02) { mole = 0 } }
      const deita = Math.abs(Math.sin(mole))
      // ---- mergulho e inclinação: o corpo atrasa na largada e na freada
      if (estavaPeixe && !peixe && p.chao) { sq = 0.72; vsq = 0; hv = 2 } estavaPeixe = peixe
      const acel = (v - vAnt) / Math.max(dt, 1e-3); vAnt = v
      const alvoInc = peixe ? -1.5 : tonto ? 0 : p.chao ? -Math.min(0.24, v * 0.022) - Math.max(-0.35, Math.min(0.3, acel * 0.006)) : tAr > 0.5 ? 0.16 + Math.sin(t * 11) * 0.1 : -0.12
      for (let r = dt; r > 1e-4; r -= h) { const d = Math.min(h, r); vinc += ((alvoInc - inc) * (peixe ? 420 : 170) - vinc * (peixe ? 34 : 17)) * d; inc += vinc * d; const est = p.chao ? 1 : 1 + Math.min(0.17, Math.abs(p.vy || 0) * 0.012); vsq += ((est - sq) * 300 - vsq * 15) * d; sq += vsq * d; hv -= 24 * d; hy += hv * d; if (hy < 0) { hy = 0; hv = hv < -2.5 ? -hv * 0.32 : 0 } }
      rol = ate(rol, (p.chao ? -Math.max(-0.3, Math.min(0.3, vira * 0.45)) * Math.min(1, v / 5) + Math.sin(fase) * 0.06 * Math.min(1, v / 5) : 0), k(12))
      const festa = p.f && p.chao !== undefined ? 1 : 0, giraFesta = festa && !p.chao ? tAr * 9 : 0
      qY.setFromAxisAngle(CIMA, ang + giraFesta); qI.setFromEuler(eI.set(inc, 0, rol)); qT.setFromAxisAngle(eixo, mole)
      g.quaternion.copy(qT).multiply(qY).multiply(qI)
      // roda em volta do meio do corpo; deitado, o meio desce
      const deitado = Math.max(deita, Math.min(1, Math.abs(inc) / 1.5) ** 2), alto = 0.82 * (1 - deitado) + 0.52 * deitado, peso = Math.max(deita, peixe ? 1 : 0, Math.min(1, Math.abs(inc) * 1.2))
      meio.set(0, 0.82, 0).applyQuaternion(g.quaternion); g.position.set(q.x - meio.x * peso, q.y + (alto - meio.y) * peso, -q.s - meio.z * peso)
      const e = Math.max(0.5, Math.min(1.55, sq)), a = p.chao ? Math.min(1, v / 6) : 0, so = 1 / Math.sqrt(e); corpo.scale.set(so, e, so)
      const sobe = p.chao && !tonto && !peixe ? Math.abs(Math.sin(fase)) * 0.11 * a : 0, respira = p.chao && v < 0.4 ? Math.sin(t * 2.6 + prox) * 0.012 : 0
      corpo.position.y = sobe + 0.28 * (1 - e) * 0.4; corpo.scale.y += respira; corpo.rotation.y = Math.sin(fase) * 0.16 * a; corpo.rotation.x = 0; if (longe) { inteiro.scale.copy(corpo.scale); inteiro.position.y = corpo.position.y }
      // ---- pés: correm, balançam no ar, batem perna no mergulho
      const pavor = !festa && !p.chao && !tonto && !peixe && (tAr > 1 || q.y < -1)
      pes.forEach((m, i) => {
        const c = fase + i * PI; let z = -Math.sin(c) * 0.36 * a, y = 0.13 + Math.max(0, Math.cos(c)) * 0.26 * a, rx = -Math.max(0, Math.cos(c)) * 0.7 * a + Math.max(0, -Math.sin(c)) * -0.25 * a
        if (peixe) { z = 0.05; y = 0.2; rx = -0.5 + Math.sin(t * 24 + i * PI) * 0.4 } else if (tonto || deita > 0.2) { z = Math.sin(t * 9 + i * 2) * 0.1; y = 0.2; rx = 0.5 * (i ? 1 : -1) } else if (pavor) { z = Math.sin(t * 26 + i * PI) * 0.26; y = 0.17; rx = Math.sin(t * 26 + i * PI) * 0.6 } else if (!p.chao) { z = (i ? 0.17 : -0.13); y = (p.vy || 0) > 0 ? 0.2 : 0.1; rx = i ? -0.55 : 0.15 }
        const r = p.chao && !tonto && !peixe ? k(40) : k(18); m.position.z = ate(m.position.z, z, r); m.position.y = ate(m.position.y, y, r); m.rotation.x = ate(m.rotation.x, rx, r)
      })
      // ---- braços
      if (p.chao && v < 0.4 && !festa) { prox -= dt; if (prox < 0) { prox = 4 + Math.random() * 6; acena = 1.3 } } acena -= dt
      maos.forEach((m, i) => {
        const s = i ? 1 : -1, c = fase + i * PI; let x = -Math.sin(c) * 1.05 * a, z = 0.36 + a * 0.12 + Math.sin(t * 2.6 + prox) * 0.03
        if (peixe) { x = 0; z = 2.95 } else if (tonto) { x = Math.sin(t * 13 + i * 2) * 0.4; z = 1.75 + Math.sin(t * 10 + i) * 0.35 } else if (deita > 0.2) { x = 0.3; z = 1.3 } else if (festa) { x = 0; z = 2.25 + Math.sin(t * 16 + i * 2) * 0.35 } else if (pavor) { x = -t * 19 - i * 1.5; z = 2.2 } else if (!p.chao) { x = 0; z = (p.vy || 0) > 1 ? 2.15 : 1.75 + Math.sin(t * 25) * 0.42 } else if (acena > 0 && i) { x = 0; z = 2.2 + Math.sin(t * 15) * 0.35 }
        if (pavor) m.rotation.x = x; else { if (Math.abs(m.rotation.x) > 7) m.rotation.x %= 2 * PI; m.rotation.x = ate(m.rotation.x, x, k(20)) } m.rotation.z = ate(m.rotation.z, s * z, k(18)); m.position.y = (altura(F.braco[1]) + 0.06) * (0.35 + 0.65 * e) + corpo.position.y
      })
      // ---- chapéu solto e cara
      if (chap) { chap.position.y = HY + hy; chap.rotation.set(-inc * 0.12 * (hy < 0.02 ? 1 : 0) - vinc * 0.012, hy > 0.02 ? chap.rotation.y + hg * dt : ate(chap.rotation.y, 0, k(12)), hy > 0.02 ? Math.sin(t * 14) * Math.min(0.35, hy) : 0) }
      faz(tonto || deita > 0.35 ? 'tonto' : tFace > 0 || pavor ? 'susto' : peixe ? 'esforco' : festa ? 'feliz' : !p.chao && tAr < 0.45 && (p.vy || 0) > 2 ? 'feliz' : !F.feliz && (t + prox0) % 3.7 < 0.11 ? 'pisca' : 'normal')
      roda.visible = tonto && tT > 0.15; if (roda.visible) { meio.set(0, 1.75, 0).applyQuaternion(g.quaternion); roda.position.set(g.position.x + meio.x, g.position.y + Math.max(0.75, meio.y + 0.1), g.position.z + meio.z); roda.rotation.y = t * 6; roda.scale.setScalar(Math.min(1, (tT - 0.15) * 6)); roda.children.forEach((m, i) => { m.rotation.y = -t * 9; m.position.y = Math.sin(t * 7 + i * 1.6) * 0.09 }) }
    },
    tirar() { cena.remove(g, roda); tag.remove(); corpo.geometry.dispose(); chap?.geometry.dispose(); inteiro?.geometry.dispose() },
  }
}
