// A paisagem em volta da pista: água, plantas, construções, bichos voando e os portais.
// Nada aqui encosta na física. Cada modelo é uma peça só (cor no vértice) repetida por instância,
// então dá pra ter muita coisa na tela com poucos pedidos de desenho.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const leve = globalThis.matchMedia?.('(pointer:coarse)').matches
const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z)
export const AGUA = -7
const vento = { value: 0 }   // relógio das folhas e bandeiras
const volta = (v) => v - Math.floor(v)
const acaso = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

/* ---------- montagem de modelos ---------- */
const m4 = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), cor = new T.Color()
// uma parte: geometria + cor + onde fica. balanco = o quanto mexe no vento (número ou função do ponto)
function parte(geo, c, { p = [0, 0, 0], r = [0, 0, 0], s = 1, balanco = 0, sombra = 0.2 } = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone()
  for (const n in g.attributes) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n)
  g.applyMatrix4(m4.compose(V(...p), qt.setFromEuler(eu.set(...r)), typeof s === 'number' ? V(s, s, s) : V(...s)))
  if (!g.attributes.normal) g.computeVertexNormals()
  const q = g.attributes.position, n = q.count, a = new Float32Array(n * 3), v = new Float32Array(n); cor.set(c); g.computeBoundingBox()
  const y0 = g.boundingBox.min.y, h = Math.max(0.01, g.boundingBox.max.y - y0)
  for (let i = 0; i < n; i++) { const k = 1 - sombra * (1 - Math.min(1, ((q.getY(i) - y0) / h) * 1.6)); a.set([cor.r * k, cor.g * k, cor.b * k], i * 3); v[i] = typeof balanco === 'function' ? balanco(q.getX(i), q.getY(i), q.getZ(i)) : balanco }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); g.setAttribute('vento', new T.BufferAttribute(v, 1)); return g
}
const junta = (l) => mergeGeometries(l.flat())
function materialVivo(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: T.DoubleSide, ...o })
  m.onBeforeCompile = (s) => {
    s.uniforms.tv = vento
    s.vertexShader = 'attribute float vento;uniform float tv;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float fase = 0.;
      #ifdef USE_INSTANCING
        fase = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .31;
      #endif
      transformed.x += sin(tv * 1.7 + fase + position.y * .35) * vento;
      transformed.z += cos(tv * 2.3 + fase + position.x * .8) * vento * .6;`)
  }
  return m
}

/* ---------- formas ---------- */
const bola = (r, w = 10, h = 7) => new T.SphereGeometry(r, w, h)
const cil = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n)
const caixa = (x, y, z, r = 0.12) => new RoundedBoxGeometry(x, y, z, 1, Math.min(r, x / 3, y / 3, z / 3))
const cone = (r, h, n = 10) => new T.ConeGeometry(r, h, n)
function amassado(r, det, q, semente = 1) {   // bola irregular: moita, pedra, montanha
  const g = new T.IcosahedronGeometry(r, det), p = g.attributes.position, v = V(0, 0, 0)
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + q * (Math.sin(v.x * 3.1 / r + semente) * Math.sin(v.y * 4.3 / r + semente * 2) + 0.6 * Math.sin(v.z * 5.7 / r - semente)); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z) }
  g.computeVertexNormals(); return g
}
/* Copa fofa: vários cartões com um punhado de folhas desenhado, espalhados num volume.
   A luz usa a direção a partir do miolo da copa (e não a face do cartão), então ela sombreia
   como um volume só, macio. É a técnica comum de árvore estilizada em jogo. */
const desenhos = {}
function folhagem(tipo) {
  return (desenhos[tipo] ||= (() => {
    const c = document.createElement('canvas'), palma = tipo === 'palma'; c.width = palma ? 512 : 256; c.height = 256; const g = c.getContext('2d')
    const tom = (k) => { const v = Math.round(200 + 55 * k); return `rgb(${v},${v},${v})` }
    const gota = (x, y, a, comp, larg, k) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = tom(k); g.beginPath(); g.moveTo(-comp / 2, 0); g.quadraticCurveTo(0, -larg, comp / 2, 0); g.quadraticCurveTo(0, larg, -comp / 2, 0); g.fill(); g.restore() }
    if (palma) {
      for (let i = 0; i < 34; i++) { const u = i / 34, x = 14 + u * 470, c2 = 120 * Math.sin(PI * (0.12 + u * 0.86)); for (const k of [-1, 1]) gota(x + c2 * 0.3, 128 + k * c2 * 0.43, k * (1.02 - u * 0.3), c2 * 1.1, 11, acaso(i + k * 7)) }
      g.strokeStyle = tom(0.5); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(4, 128); g.lineTo(486, 128); g.stroke()
    } else for (let i = 0; i < (tipo === 'fofo' ? 46 : tipo === 'flor' ? 30 : 120); i++) {
      const a = i * 2.4, d = Math.sqrt((i + 0.5) / (tipo === 'fofo' ? 46 : tipo === 'flor' ? 30 : 120)) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, k = acaso(i * 3 + 1)
      if (tipo === 'fofo') { const q = g.createRadialGradient(x, y - 7, 3, x, y, 30); q.addColorStop(0, tom(1)); q.addColorStop(0.8, tom(0.45)); q.addColorStop(1, 'rgba(230,230,230,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill() }
      else if (tipo === 'flor') { for (let p = 0; p < 3; p++) gota(x + Math.cos(a + p * 2.09) * 10, y + Math.sin(a + p * 2.09) * 10, a + p * 2.09, 27, 17, 0.4 + k * 0.6); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill() }
      else gota(x, y, a + k, tipo === 'agulha' ? 30 : 40, tipo === 'agulha' ? 7 : 16, (1 - (y / 256)) * 0.7 + k * 0.3)
    }
    const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 4; return m
  })())
}
function materialFolha(tipo) {
  const m = materialVivo({ map: folhagem(tipo), alphaTest: tipo === 'fofo' ? 0.3 : 0.42, roughness: 0.9 }), antes = m.onBeforeCompile
  // os dois lados do cartão recebem a mesma luz
  m.onBeforeCompile = (sh) => { antes(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')) }
  m.customProgramCacheKey = () => 'folha'
  return m
}
// pinta uma geometria com uv: cor por vértice, normal pra fora do miolo e balanço no vento
function cartao(g, miolo, raios, escuro, claro, balanco) {
  g = g.index ? g.toNonIndexed() : g
  const p = g.attributes.position, n = g.attributes.normal, cores = new Float32Array(p.count * 3), v = new Float32Array(p.count), a = new T.Color(escuro), b = new T.Color(claro), q = V(0, 0, 0)
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i).sub(miolo).divide(raios); const alto = Math.max(0, Math.min(1, q.y * 0.6 + 0.55)); q.y += 0.45; q.normalize(); n.setXYZ(i, q.x, q.y, q.z)
    cor.copy(a).lerp(b, alto); cores.set([cor.r, cor.g, cor.b], i * 3); v[i] = balanco
  }
  g.setAttribute('color', new T.BufferAttribute(cores, 3)); g.setAttribute('vento', new T.BufferAttribute(v, 1)); return g
}
function copa([cx, cy, cz], [rx, ry, rz], n, tam, escuro, claro, semente = 1) {
  const miolo = V(cx, cy, cz), raios = V(rx, ry, rz)
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), a = i * 2.4 + semente, d = 0.55 + acaso(i + semente * 9) * 0.45
    const g = new T.PlaneGeometry(tam, tam).rotateZ(acaso(i * 5 + semente) * 6.3).rotateX((acaso(i * 7) - 0.5) * 1.3).rotateY((acaso(i * 11) - 0.5) * 1.8).translate(cx + Math.cos(a) * r * rx * d, cy + y * ry * d, cz + Math.sin(a) * r * rz * d)
    return cartao(g, miolo, raios, escuro, claro, 0.03 + Math.max(0, y) * 0.07)
  })
}
const tronco = (pts, r0, r1, c) => { const curva = new T.CatmullRomCurve3(pts.map((p) => V(...p))), g = new T.TubeGeometry(curva, 10, 1, 7), p = g.attributes.position; for (let i = 0; i <= 10; i++) { const o = curva.getPointAt(i / 10), r = r0 + (r1 - r0) * (i / 10); for (let j = 0; j <= 7; j++) { const k = i * 8 + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * r, o.y + (p.getY(k) - o.y) * r, o.z + (p.getZ(k) - o.z) * r) } } g.computeVertexNormals(); return parte(g, c, { sombra: 0.25 }) }

// cada árvore devolve as peças separadas por material
function palmeira(semente = 0) {
  const alto = 6.4 + acaso(semente) * 1.6, curva = (u) => [Math.sin(u * 1.5) * 1.3, u * alto, 0], l = []
  for (let i = 0; i < 9; i++) { const [x, y] = curva(i / 9), r = 0.3 - i * 0.014; l.push(parte(cil(r * 0.82, r * 1.12, alto / 9 + 0.05, 8), i % 2 ? '#b98b62' : '#a57750', { p: [x, y + alto / 18, 0], r: [0, 0, -Math.cos((i / 9) * 1.5) * 0.2] })) }
  const [tx, ty] = curva(1)
  for (let i = 0; i < 3; i++) l.push(parte(bola(0.27), '#96683a', { p: [tx + Math.cos(i * 2.1) * 0.3, ty - 0.28, Math.sin(i * 2.1) * 0.3] }))
  const folhas = Array.from({ length: 11 }, (_, i) => {
    const comp = 3.9 + acaso(i + semente) * 0.9, sobe = i < 4 ? 2.6 : 1.5, g = new T.PlaneGeometry(comp, 2, 10, 2).rotateX(-PI / 2).translate(comp / 2, 0, 0), p = g.attributes.position
    for (let k = 0; k < p.count; k++) { const u = p.getX(k) / comp; p.setY(k, u * sobe - u * u * (sobe + 1.3) - Math.abs(p.getZ(k)) * 0.35) }
    g.rotateY(i * 0.571 * 2 + semente + (i < 4 ? 0.4 : 0)).translate(tx, ty, 0)
    return cartao(g, V(tx, ty - 1.2, 0), V(3.5, 2, 3.5), '#3f9a63', i < 4 ? '#b4e58a' : '#7fcd78', 0.11)
  })
  return [{ g: junta(l) }, { g: mergeGeometries(folhas), m: 'palma' }]
}
function cipreste() {
  const l = []
  for (let i = 0; i < 9; i++) { const u = i / 8, r = 0.95 * Math.sin(PI * (0.2 + u * 0.72)) + 0.08; l.push(...copa([0, 0.9 + u * 4.6, 0], [r, 0.75, r], 14, 1.15, '#2f7057', '#86bd7e', i)) }
  return [{ g: junta([parte(cil(0.14, 0.2, 1, 7), '#8a6248', { p: [0, 0.4, 0] })]) }, { g: mergeGeometries(l), m: 'agulha' }]
}
// árvore redonda de jardim: tronco que abre em galhos e três tufos de folha
function arvore(semente = 0, escuro = '#4f9a62', claro = '#c4e88c', florida = null) {
  const l = [tronco([[0, 0, 0], [0.12, 1.2, 0], [-0.05, 2.4, 0.05], [0.2, 3.4, 0]], 0.34, 0.17, '#9b7256'), tronco([[0, 1.8, 0], [-0.7, 2.7, 0], [-1.25, 3.5, 0.1]], 0.18, 0.08, '#9b7256'), tronco([[0.05, 2.1, 0], [0.8, 2.9, -0.1], [1.35, 3.4, -0.1]], 0.16, 0.08, '#9b7256')]
  const c = [...copa([0.15, 4.5, 0], [1.75, 1.45, 1.6], 46, 1.35, escuro, claro, semente), ...copa([-1.35, 3.75, 0.15], [1.15, 0.95, 1.1], 22, 1.15, escuro, claro, semente + 3), ...copa([1.45, 3.65, -0.1], [1.05, 0.9, 1], 20, 1.1, escuro, claro, semente + 6)]
  const pecas = [{ g: junta(l) }, { g: mergeGeometries(c), m: 'folha' }]
  if (florida) pecas.push({ g: mergeGeometries([...copa([0.15, 4.6, 0], [1.9, 1.55, 1.75], 16, 0.95, ...florida, semente + 11), ...copa([-1.35, 3.85, 0.2], [1.25, 1.05, 1.2], 7, 0.8, ...florida, semente + 13)]), m: 'flor' })
  return pecas
}
function moita(cores, flores = null, q = 1, n = 16) {
  const pecas = [{ g: mergeGeometries([...copa([0, 0.6 * q, 0], [1.05 * q, 0.7 * q, 0.9 * q], n, 0.95 * q, '#3f8a5c', cores, 2), ...copa([0.65 * q, 0.4 * q, 0.2 * q], [0.6 * q, 0.45 * q, 0.55 * q], Math.ceil(n / 3), 0.7 * q, '#3f8a5c', cores, 5)]), m: 'folha' }]
  if (flores) pecas.push({ g: mergeGeometries(copa([0, 0.75 * q, 0], [1.15 * q, 0.8 * q, 1 * q], Math.ceil(n * 0.7), 0.7 * q, ...flores, 8)), m: 'flor' })
  return pecas
}
const BUGA = ['#d8448a', '#ff8fc0']
const soma = (...listas) => { const t = new Map(); for (const l of listas) for (const p of l) { if (!t.has(p.m)) t.set(p.m, []); t.get(p.m).push(p.g) } return [...t].map(([m, g]) => ({ m, g: g.length > 1 ? mergeGeometries(g) : g[0] })) }
const move = (pecas, x, y, z) => pecas.map((p) => ({ ...p, g: p.g.clone().translate(x, y, z) }))
const vaso = () => soma([{ g: junta([parte(cil(0.62, 0.45, 0.9, 14), '#dd8a5e', { p: [0, 0.45, 0] }), parte(new T.TorusGeometry(0.64, 0.11, 8, 18), '#cc744c', { p: [0, 0.92, 0], r: [PI / 2, 0, 0] })]) }], move(moita('#a8d97e', ['#f27fb0', '#ffd0e4'], 0.62, 12), 0, 0.85, 0))
function casa(teto, q) {
  const l = [parte(caixa(3.2, 2.6, 3, 0.18), '#fffaf0', { p: [0, 1.3, 0] })]
  if (q === 2) l.push(parte(new T.SphereGeometry(1.35, 16, 8, 0, PI * 2, 0, PI / 2), '#3f8fe0', { p: [0, 2.6, 0] }), parte(bola(0.18), '#ffd45c', { p: [0, 4.02, 0] }))
  else if (q === 1) l.push(parte(caixa(2, 1.6, 2, 0.14), '#fff3e2', { p: [0.4, 3.4, -0.3] }), parte(cone(1.75, 0.9, 4), teto, { p: [0.4, 4.6, -0.3], r: [0, PI / 4, 0] }), parte(caixa(3.45, 0.22, 3.25), teto, { p: [0, 2.68, 0] }))
  else l.push(parte(cone(2.5, 1.35, 4), teto, { p: [0, 3.25, 0], r: [0, PI / 4, 0], s: [1, 1, 0.94] }))
  for (const x of [-0.85, 0.85]) l.push(parte(caixa(0.62, 0.8, 0.14), '#3f7fc4', { p: [x, 1.65, 1.51] }), parte(caixa(0.8, 0.12, 0.3), '#ffffff', { p: [x, 1.18, 1.55] }))
  l.push(parte(caixa(0.7, 1.15, 0.14), '#b8693f', { p: [0, 0.58, 1.52] }))
  return junta(l)
}
// cabana de praia: teto listrado, cortinas amarradas e uma espreguiçadeira embaixo
function cabana(listra) {
  const l = [], tri = (a, b, c, d) => { const g = new T.BufferGeometry().setFromPoints([a, b, c]); g.computeVertexNormals(); return parte(g, d, { sombra: 0 }) }
  for (const x of [-2, 2]) for (const z of [-1.6, 1.6]) l.push(parte(cil(0.1, 0.1, 3.4, 8), '#ffffff', { p: [x, 1.7, z] }))
  const pico = V(0, 5, 0), canto = [V(-2.35, 3.4, 1.95), V(2.35, 3.4, 1.95), V(2.35, 3.4, -1.95), V(-2.35, 3.4, -1.95)]
  for (let f = 0; f < 4; f++) for (let i = 0; i < 6; i++) { const a = canto[f].clone().lerp(canto[(f + 1) % 4], i / 6), b = canto[f].clone().lerp(canto[(f + 1) % 4], (i + 1) / 6), c = i % 2 ? '#ffffff' : listra; l.push(tri(pico, a, b, c), parte(bola(0.36, 10, 6), c, { p: [(a.x + b.x) / 2, 3.36, (a.z + b.z) / 2], s: [f % 2 ? 0.3 : 1, 0.55, f % 2 ? 1 : 0.3] })) }
  l.push(parte(bola(0.2), listra, { p: [0, 5.1, 0] }))
  for (const x of [-1, 1]) for (const z of [-1.6, 1.6]) { const g = new T.PlaneGeometry(0.9, 3.1, 8, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / 3.1 + 0.5; p.setX(i, p.getX(i) * (0.35 + 0.65 * Math.abs(v - 0.4) * 1.6)); p.setZ(i, Math.sin(p.getX(i) * 16) * 0.09) } g.computeVertexNormals(); l.push(parte(g, listra, { p: [x * 1.66, 1.8, z], sombra: 0.1, balanco: (px, py) => Math.max(0, 3 - py) * 0.025 })) }
  l.push(espreguicadeira(listra).translate(0, 0, 0.2))
  return junta(l)
}
const espreguicadeira = (c) => junta([parte(caixa(1.1, 0.18, 2.1), '#c98d55', { p: [0, 0.5, 0.2] }), parte(caixa(1, 0.2, 1.9), '#fff6ec', { p: [0, 0.66, 0.2] }), parte(caixa(1, 0.18, 1), c, { p: [0, 0.98, -0.95], r: [0.7, 0, 0] }), ...[-0.45, 0.45].flatMap((x) => [-0.6, 1].map((z) => parte(cil(0.07, 0.07, 0.5, 6), '#a9713f', { p: [x, 0.25, z] })))])
function guardaSol(c) {
  const l = [parte(cil(0.08, 0.08, 3.2, 8), '#ffffff', { p: [0, 1.6, 0] }), parte(bola(0.14), c, { p: [0, 3.95, 0] })]
  for (let i = 0; i < 10; i++) l.push(parte(new T.ConeGeometry(1.9, 0.85, 2, 1, true, (i / 10) * PI * 2, PI / 5), i % 2 ? '#ffffff' : c, { p: [0, 3.45, 0], sombra: 0 }))
  return junta(l)
}
// pedaço de deque de 12 m: piso claro, borda de pedra, pastilha azul descendo até a água
function deque(lado) {
  const l = [parte(caixa(17, 1.6, 12.02, 0.05), '#efe3d0', { p: [lado * 8.5, -0.8, 0], sombra: 0.3 }), parte(caixa(1, 0.42, 12.02), '#fffaf2', { p: [lado * 0.3, 0.08, 0], sombra: 0 })]
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) l.push(parte(new T.PlaneGeometry(0.94, 0.7), ['#2f86c9', '#55b6e6', '#9adcf0', '#3ca0d8'][Math.floor(acaso(i * 3 + j) * 4)], { p: [-lado * 0.02, -0.6 - j * 0.74, i - 5.5], r: [0, -lado * PI / 2, 0], sombra: 0 }))
  for (let i = 0; i < 6; i++) l.push(parte(new T.PlaneGeometry(15.6, 0.07).rotateX(-PI / 2), '#dccbb0', { p: [lado * 8.9, 0.015, i * 2 - 5], sombra: 0 }))
  return junta(l)
}
const escada = () => junta([...[-0.5, 0.5].map((z) => parte(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.6, 0.2, z), V(0.5, 1.15, z), V(-0.1, 1.25, z), V(-0.45, 0.4, z), V(-0.45, -1.7, z)]), 24, 0.09, 8), '#e8eef4', { sombra: 0 })), ...[-0.2, -0.8, -1.4].map((y) => parte(caixa(0.3, 0.1, 1), '#cfd9e2', { p: [-0.45, y, 0] }))])
function barco(vela) {
  const tri = new T.BufferGeometry().setFromPoints([V(0, 0.9, 0), V(0, 5.2, 0), V(2.4, 1.1, 0)]); tri.computeVertexNormals()
  const g = new T.BufferGeometry().setFromPoints([V(-0.12, 1, 0), V(-0.12, 4.4, 0), V(-1.7, 1.1, 0)]); g.computeVertexNormals()
  return junta([parte(bola(1, 18, 10), '#ffffff', { p: [0, 0.2, 0], s: [2.4, 0.55, 0.9] }), parte(caixa(3.4, 0.18, 1.2), '#c25f31', { p: [0, 0.5, 0] }), parte(cil(0.07, 0.07, 5, 6), '#8a5a3a', { p: [0, 2.9, 0] }), parte(tri, vela, { sombra: 0 }), parte(g, '#ffffff', { sombra: 0 })])
}
function balaoAr(cores) {
  const l = [], perfil = [[0.45, 0], [1.5, 0.9], [2.45, 2.4], [2.6, 3.5], [2.15, 4.7], [1.2, 5.45], [0, 5.7]].map(([x, y]) => new T.Vector2(x, y))
  for (let i = 0; i < 12; i++) l.push(parte(new T.LatheGeometry(perfil, 3, (i / 12) * PI * 2, PI / 6), cores[i % cores.length], { p: [0, 0.6, 0], sombra: 0.25 }))
  l.push(parte(caixa(1, 0.8, 1), '#b8794a', { p: [0, -1.2, 0] }))
  for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) l.push(parte(cil(0.035, 0.035, 1.7, 5), '#7a5236', { p: [x, -0.1, z] }))
  return junta(l)
}
function zepelim() {
  const l = [parte(bola(2.1, 26, 18), '#ffd23f', { s: [2.5, 1, 1] }), parte(new T.TorusGeometry(2.1, 0.2, 8, 30), '#ff5fa2', { r: [0, PI / 2, 0] }), parte(caixa(2, 0.8, 1), '#ff5fa2', { p: [0, -2.4, 0] })]
  for (const a of [0, PI / 2, PI, -PI / 2]) l.push(parte(caixa(1.6, 1.5, 0.18), '#ff5fa2', { p: [-4.6, Math.cos(a) * 1.1, Math.sin(a) * 1.1], r: [a, 0, 0] }))
  for (const x of [-0.6, 0, 0.6]) l.push(parte(bola(0.2), '#2a4a7a', { p: [x, -2.35, 0.5] }))
  return junta(l)
}
const asa = () => { const g = new T.BufferGeometry().setFromPoints([V(0, 0, -0.18), V(0, 0, 0.22), V(1.15, 0.05, 0.05)]); g.computeVertexNormals(); return g }
// ilha que flutua: pedra embaixo, grama em cima, árvore e cachoeira
function ilha(grama, pedra, copa, semente) {
  const l = [parte(amassado(3, 2, 0.16, semente), pedra, { p: [0, -1.7, 0], s: [1, 1.05, 1], sombra: 0.5 }), parte(cil(3.35, 2.9, 0.8, 18), grama, { p: [0, 0.1, 0] }), parte(cone(1.5, 2.6, 9), pedra, { p: [0.2, -4.3, 0], r: [PI, 0, 0], sombra: 0.4 })]
  for (let i = 0; i < 14; i++) { const a = i * 0.45; l.push(parte(bola(0.45, 8, 6), grama, { p: [Math.cos(a) * 3.15, 0.15 - acaso(i + semente) * 0.5, Math.sin(a) * 3.15], sombra: 0 })) }
  l.push(parte(cil(0.22, 0.3, 1.8, 7), '#8a5a3a', { p: [-1, 1.3, -0.4] }), ...[[-1, 2.9, -0.4, 1.3], [-0.2, 2.4, 0, 0.8], [-1.8, 2.4, -0.2, 0.8]].map(([x, y, z, r]) => parte(amassado(r, 2, 0.12, x), copa, { p: [x, y, z], sombra: 0.35, balanco: 0.07 })))
  return junta(l)
}
function pirulito(a, b, semente) {
  const g = new T.CylinderGeometry(1.6, 1.6, 0.55, 24, 1).rotateX(PI / 2), l = [parte(cil(0.17, 0.17, 4.6, 8), '#fff6ec', { p: [0, 2.3, 0] }), parte(new T.TorusGeometry(1.6, 0.28, 6, 24), a, { p: [0, 5.9, 0], sombra: 0, balanco: 0.08 })]
  l.push(parte(g, b, { p: [0, 5.9, 0], sombra: 0, balanco: 0.08 }))
  for (const z of [-0.3, 0.3]) l.push(parte(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => { const u = i / 29, r = u * 1.4, t = u * PI * 5 + semente; return V(Math.cos(t) * r, 5.9 + Math.sin(t) * r, z) })), 40, 0.14, 4), a, { sombra: 0, balanco: 0.08 }))
  l.push(parte(new T.TorusGeometry(0.45, 0.14, 6, 14), a, { p: [0.3, 4.1, 0.2], r: [0, 0, 0.6], s: [1.3, 0.8, 1] }))
  return junta(l)
}
function algodao(claro, escuro, semente) {
  const l = [...copa([0, 4.5, 0], [1.6, 1.4, 1.5], 34, 1.5, escuro, claro, semente), ...copa([1.15, 3.8, 0.2], [1, 0.85, 0.95], 14, 1.1, escuro, claro, semente + 4), ...copa([-1.15, 3.9, -0.1], [1.05, 0.9, 1], 14, 1.15, escuro, claro, semente + 8)]
  return [{ g: junta([parte(cil(0.18, 0.3, 3.8, 8), '#fff0dd', { p: [0, 1.9, 0] })]) }, { g: mergeGeometries(l), m: 'fofo' }]
}
function casaBiscoito(teto) {
  const l = [parte(caixa(3.4, 2.6, 3, 0.25), '#c9813f', { p: [0, 1.3, 0] })]
  for (const k of [-1, 1]) { l.push(parte(caixa(2.6, 0.45, 3.6, 0.18), teto, { p: [k * 0.98, 3.35, 0], r: [0, 0, -k * 0.72] })); for (let i = 0; i < 7; i++) l.push(parte(bola(0.24, 8, 6), '#ffffff', { p: [k * 1.92, 2.5, -1.6 + i * 0.53] })) }
  l.push(parte(cone(1.9, 1.5, 4), '#c9813f', { p: [0, 3.15, 0], r: [0, PI / 4, 0], s: [1, 1, 1.05] }), parte(caixa(0.8, 1.3, 0.2), '#7a4324', { p: [0, 0.65, 1.52] }), parte(bola(0.3), '#ff3d5e', { p: [0, 4.35, 0] }))
  for (const x of [-1.1, 1.1]) l.push(parte(new T.TorusGeometry(0.34, 0.1, 8, 16), '#ffffff', { p: [x, 1.5, 1.52] }), parte(new T.CircleGeometry(0.3, 16), '#7fd8ff', { p: [x, 1.5, 1.53] }), parte(bola(0.17), ['#ff5fa2', '#3dd48f'][x > 0 ? 1 : 0], { p: [x, 2.3, 1.52] }))
  return junta(l)
}
function bolo(a, b) {   // montanha de sorvete com cobertura escorrendo
  const l = [parte(new T.SphereGeometry(1, 26, 14, 0, PI * 2, 0, PI / 2), a, { sombra: 0.3 }), parte(new T.SphereGeometry(1.015, 26, 8, 0, PI * 2, 0, PI / 4.2), b, { sombra: 0 })]
  for (let i = 0; i < 13; i++) { const t = (i / 13) * PI * 2, d = 0.76 + acaso(i) * 0.3; l.push(parte(bola(0.14, 8, 6), b, { p: [Math.cos(t) * Math.sin(d) * 0.97, Math.cos(d), Math.sin(t) * Math.sin(d) * 0.97], s: [1, 1.7, 1], sombra: 0 })) }
  l.push(parte(bola(0.14, 10, 8), '#ff3d5e', { p: [0, 1.08, 0] }))
  for (let i = 0; i < (leve ? 16 : 34); i++) { const t = i * 2.4, h = 1 - (i + 1) / 110, r = Math.sqrt(1 - h * h); l.push(parte(cil(0.012, 0.012, 0.09, 4), ['#ffd23f', '#35b1f7', '#3dd48f', '#ffffff'][i % 4], { p: [Math.cos(t) * r * 1.03, h * 1.03, Math.sin(t) * r * 1.03], r: [i, i * 2, i], sombra: 0 })) }
  return junta(l)
}
function galhoSeco() {
  const l = [], ramo = (p, dir, comp, r, n) => { const fim = p.clone().addScaledVector(dir, comp), g = new T.CylinderGeometry(r * 0.6, r, comp, 6); g.applyQuaternion(qt.setFromUnitVectors(V(0, 1, 0), dir)); l.push(parte(g, n > 1 ? '#3a1f30' : '#4d2a3c', { p: p.clone().add(fim).multiplyScalar(0.5).toArray() })); if (n) for (const k of [-1, 1]) ramo(fim, dir.clone().add(V(k * 0.75, 0.15, acaso(n * 7 + k) - 0.5)).normalize(), comp * 0.72, r * 0.6, n - 1) }
  ramo(V(0, 0, 0), V(0.08, 1, 0).normalize(), 2.4, 0.4, 3); return junta(l)
}
function montanha(semente) {
  return junta([parte(amassado(1, 3, 0.13, semente), semente % 2 ? '#5a2a42' : '#4a2038', { p: [0, 0.2, 0], s: [1, 1.35, 1], sombra: 0.5 }), parte(cil(0.3, 0.72, 0.9, 9), '#6b3247', { p: [0, 1.5, 0] })])
}

function lava(semente) {
  const l = [parte(cil(0.27, 0.27, 0.04, 9), '#ffd84a', { p: [0, 1.96, 0], sombra: 0 })]
  for (let k = 0; k < 4; k++) { const a = k * 1.6 + semente, ate = 1.1 + acaso(k + semente) * 1.1, pts = Array.from({ length: 12 }, (_, i) => { const u = i / 11, y = 1.95 - u * ate, r = y > 1.1 ? 0.31 + (1.95 - y) * 0.5 : Math.max(0.74, Math.sqrt(Math.max(0, 1 - ((y - 0.2) / 1.4) ** 2)) * 1.04), t = a + Math.sin(u * 7 + k) * 0.13; return V(Math.cos(t) * r, y, Math.sin(t) * r) }); l.push(parte(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.028, 5), k % 2 ? '#ff7a14' : '#ffb024', { sombra: 0 })) }
  return junta(l)
}

export function criarPaisagem() {
  let grupo, mat, fontes, giros, lista, esp
  const tmp = new T.Object3D()
  const malha = (geo, m = mat, pai = grupo) => { const x = new T.Mesh(geo, m); x.userData.vivo = 1; pai.add(x); return x }
  // repete o modelo; separa em trechos de 60 m pra placa de vídeo pular o que não aparece
  function plantar(geo, lugares, m = mat, sombra = false) {
    if (Array.isArray(geo)) return geo.forEach((p) => plantar(p.g, lugares, p.m ? fontes[p.m] : mat, sombra))
    const trechos = new Map(); for (const l of lugares) { const k = Math.floor(l[2] / 110); if (!trechos.has(k)) trechos.set(k, []); trechos.get(k).push(l) }
    for (const l of trechos.values()) { const i = new T.InstancedMesh(geo, m, l.length); i.userData.vivo = 1; l.forEach(([x, y, z, ry = 0, s = 1, sy = s], n) => { tmp.position.set(x, y, z); tmp.rotation.set(0, ry, 0); tmp.scale.set(s, sy, s); tmp.updateMatrix(); i.setMatrixAt(n, tmp.matrix) }); i.computeBoundingSphere(); i.receiveShadow = sombra; grupo.add(i) }
  }
  const solto = (geo, x, y, z, m = mat) => { const g = new T.Group(); g.position.set(x, y, z); grupo.add(g); if (Array.isArray(geo)) for (const p of geo) malha(p.g, p.m ? fontes[p.m] : mat, g); else malha(geo, m, g); return g }
  const anima = (fn) => giros.push(fn)

  /* ----- água, chocolate, lava e nebulosa ----- */
  function liquido(tema, F, nevoa) {
    const modo = { piscina: 0, doceria: 1, vulcao: 2, espaco: 3 }[F.tema]
    const cores = [['#4b9fc2', '#8fd6da', '#effffb'], ['#8a5138', '#b87a55', '#e9c3a0'], ['#5a2638', '#e8704a', '#ffcf7a'], ['#201a55', '#5a47a8', '#6fe6c8']][modo]
    const u = { t: { value: 0 }, modo: { value: modo }, fim: { value: F.fim }, a: { value: new T.Color(cores[0]) }, b: { value: new T.Color(cores[1]) }, c: { value: new T.Color(cores[2]) }, n: { value: nevoa }, alto: { value: new T.Color(tema.alto) }, baixo: { value: new T.Color(tema.baixo) } }
    const m = malha(new T.PlaneGeometry(900, 900).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `
      uniform float t,fim;uniform int modo;uniform vec3 a,b,c,n,alto,baixo;varying vec3 w;
      vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5);}
      float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i).x,h(i+vec2(1,0)).x,f.x),mix(h(i+vec2(0,1)).x,h(i+1.).x,f.x),f.y);}
      float cel(vec2 p){vec2 i=floor(p),f=fract(p);float m=1.,s=1.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h(i+g);o=.5+.45*sin(t*.8+6.28*o);float d=length(g+o-f);if(d<m){s=m;m=d;}else s=min(s,d);}return s-m;}
      float onda(vec2 p){return ru(p*.33+vec2(t*.35,t*.2))+.5*ru(p*.8-vec2(t*.5,-t*.33))+.25*ru(p*1.9+vec2(-t*.7,t*.6));}
      void main(){
        vec3 olho=cameraPosition-w;float d=length(olho),perto=1.-smoothstep(45.,190.,d);olho/=d;vec2 p=w.xz;
        float o=onda(p);vec3 nm=normalize(vec3((o-onda(p+vec2(.25,0)))*(.22+.7*perto),.5,(o-onda(p+vec2(0,.25)))*(.35+1.3*perto)));
        if(modo==1)nm=normalize(mix(vec3(0,1,0),nm,.16));vec3 rf=reflect(-olho,nm),ceu=mix(baixo,alto,smoothstep(0.,.5,rf.y));
        float fres=.04+.96*pow(1.-max(dot(nm,olho),0.),4.);
        float sol=pow(max(dot(rf,normalize(vec3(.28,.42,-.86))),0.),90.);
        vec3 q;
        if(modo==0){
          vec2 r=p+nm.xz*1.7;
          float areia=ru(r*.045)*.7+ru(r*.11+3.)*.3;                       // bancos de areia claros e fundos mais azuis
          float longe=smoothstep(45.,190.,abs(w.x)+ru(p*.02)*30.);
          vec3 fundo=mix(a,b,smoothstep(.2,.8,areia));
          float k=cel(r*.3)*.9+cel(r*.19+7.)*.6;
          fundo+=c*pow(1.-smoothstep(0.,.42,k),3.)*.3*perto;
          fundo=mix(fundo,a*.82,longe);
          fundo=mix(a,fundo,.4+.6*clamp(olho.y*1.6,0.,1.));
          float sombraPista=(1.-smoothstep(5.,11.,abs(r.x+2.5)))*step(0.,-w.z)*step(-w.z,fim);fundo*=1.-.14*sombraPista;
          q=mix(fundo,ceu,fres*.8);q+=sol*.6;
          q+=c*smoothstep(1.3,1.55,o)*.12*perto;
        }else if(modo==1){
          vec2 r=p*.07;r+=vec2(ru(r*2.+t*.05),ru(r*2.-t*.06+5.))*1.6;
          float v=sin(r.x*5.+r.y*3.+t*.25);
          q=mix(a,b,smoothstep(-.8,.9,v));q=mix(q,c,smoothstep(.86,.98,v)*.75);
          q=mix(q,ceu,fres*.4);q+=vec3(1.,.86,.72)*sol*.35;
        }else if(modo==2){
          vec2 r=p*.16+vec2(0.,t*.09);r+=ru(p*.1+t*.07)*.7;
          float k=cel(r),quente=ru(p*.045-t*.05);
          q=mix(a,b,ru(r*2.)*.25);
          q=mix(b,q,smoothstep(.06,.3+quente*.2,k));q=mix(c,q,smoothstep(0.,.13,k));
          q=mix(q,mix(b,c,.5+.5*sin(t*1.3+quente*9.)),smoothstep(.62,.82,quente));
        }else{
          vec2 r=p*.018;r+=vec2(ru(r*2.2+t*.02),ru(r*2.2+9.-t*.02))*1.8;
          float v=ru(r*2.),v2=ru(r*3.7+4.);
          q=mix(a,b,smoothstep(.25,.8,v));q=mix(q,c,smoothstep(.62,.95,v2)*.55);q=mix(q,vec3(.2,.75,1.),smoothstep(.7,.95,ru(r*1.4+20.))*.5);
          vec2 e=floor(p*.55),g=fract(p*.55)-h(e)*.6-.2;float piscar=.6+.4*sin(t*2.+h(e).y*40.);
          q+=vec3(1.)*step(.93,h(e+3.).x)*(1.-smoothstep(.02,.11,length(g)))*piscar;
        }
        q=mix(q,n,smoothstep(55.,300.,d)*.98);gl_FragColor=vec4(q,1.);
        #include <colorspace_fragment>
      }` }))
    m.position.set(0, F.tema === 'espaco' ? -26 : AGUA, -140); m.frustumCulled = false
    anima((t) => { u.t.value = t })
  }

  /* ----- nuvens fofas e sol ----- */
  function ceu(tema, F) {
    const desenho = (fn, w = 256, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; return m }
    if (F.tema !== 'espaco') {
      const [luz, sombra] = F.tema === 'vulcao' ? ['#b86a6a', '#5a2a48'] : F.tema === 'doceria' ? ['#fffafc', '#ffc4dc'] : ['#ffffff', '#c3e2fa']
      const textura = desenho((g) => { const bolas = [[58, 86, 30], [94, 66, 40], [134, 56, 46], [176, 70, 36], [208, 88, 26], [120, 88, 34], [160, 90, 30]]; for (const [c, dy] of [[sombra, 8], [luz, 0]]) for (const [x, y, r] of bolas) { const d = g.createRadialGradient(x, y + dy - r * 0.25, r * 0.2, x, y + dy, r); d.addColorStop(0, c); d.addColorStop(0.72, c); d.addColorStop(1, c + '00'); g.fillStyle = d; g.beginPath(); g.arc(x, y + dy, r, 0, 7); g.fill() } })
      const m = new T.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false, fog: false, opacity: F.tema === 'vulcao' ? 0.8 : 0.95 })
      const g = new T.PlaneGeometry(1, 0.5), nuvens = Array.from({ length: 30 }, (_, i) => { const n = solto(g, (i % 2 ? 1 : -1) * (24 + acaso(i) * 120), 14 + acaso(i + 40) * 46, -i * 17 - 90, m); n.scale.setScalar(26 + acaso(i + 80) * 34); return n })
      anima((t) => nuvens.forEach((n, i) => { n.position.x = ((i % 2 ? 1 : -1) * (24 + acaso(i) * 120) + t * (0.4 + acaso(i + 9) * 0.6) + 190) % 380 - 190 }))
    }
    const [dentro, fora] = { piscina: ['#fffdf0', '#ffe9a8'], doceria: ['#fffbe8', '#ffc9a0'], vulcao: ['#fff0c0', '#ff8a3d'], espaco: ['#f0e8ff', '#9a6bff'] }[F.tema]
    const s = new T.Sprite(new T.SpriteMaterial({ fog: false, depthWrite: false, transparent: true, map: desenho((g) => { const d = g.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, dentro); d.addColorStop(0.24, dentro); d.addColorStop(0.3, fora + 'bb'); d.addColorStop(1, fora + '00'); g.fillStyle = d; g.fillRect(0, 0, 128, 128) }, 128, 128) }))
    s.scale.setScalar(90); grupo.add(s); anima((t, foco) => s.position.set(74, 66, -foco.s - 300))
  }

  // duas cadeias de montanhas que vão clareando até sumir na névoa
  function serra(F, cores, nevoa, pico = 0) {
    const g = junta([parte(new T.SphereGeometry(1, 30, 12, 0, PI * 2, 0, PI / 2), '#ffffff', { sombra: 0 })]), cone_ = junta([parte(cil(0.12, 1, 1, 28), '#ffffff', { sombra: 0 })]).translate(0, 0.5, 0)
    for (const [k, c] of cores.entries()) {
      const m = new T.MeshBasicMaterial({ color: new T.Color(c).lerp(nevoa, k ? 0.45 : 0.12), fog: false })
      for (const l of [-1, 1]) plantar(pico ? cone_ : g, Array.from({ length: Math.ceil((F.fim + 420) / 70) }, (_, i) => [l * ((F.tema === 'piscina' ? 190 : 130) + k * 75 + acaso(i * 7 + k) * 24), -9, -i * 70 + 60 - k * 35, i, 52 + acaso(i + k * 9) * 22, (pico ? 34 : 20) + acaso(i * 3 + l + k * 4) * 18 + k * 16]), m)
    }
  }

  function passaros(F, c, n = 9) {
    const g = junta([parte(asa(), c, { sombra: 0 })]), corpo = junta([parte(bola(0.16, 8, 6), c, { s: [0.8, 0.7, 2.2] })]), l = []
    for (let i = 0; i < n; i++) { const p = new T.Group(); grupo.add(p); malha(corpo, mat, p); const a = [1, -1].map((k) => { const x = new T.Group(); x.scale.x = k; p.add(x); malha(g, mat, x); return x }); l.push({ p, a }) }
    anima((t, foco) => l.forEach(({ p, a }, i) => { const bando = Math.floor(i / 3), x = ((t * (2.4 + bando) + bando * 57) % 120) - 60; p.position.set(x + (i % 3) * 2.2, 9 + bando * 3 + Math.sin(t + i) * 0.6, -foco.s - 34 - bando * 16 - (i % 3) * 1.6); p.rotation.y = PI / 2; a.forEach((w, k) => { w.rotation.z = (k ? -1 : 1) * Math.sin(t * 8 + i) * 0.55 }) }))
  }
  function flutuantes(F, geos, n, { y0 = 6, dy = 9, x0 = 30, dx = 22, passo = 44, escala = 1, gira = 0 } = {}) {
    const l = Array.from({ length: n }, (_, i) => { const x = (i % 2 ? 1 : -1) * (x0 + acaso(i * 7) * dx), y = y0 + acaso(i * 3 + 1) * dy, g = solto(geos[i % geos.length], x, y, -i * passo - 38); g.scale.setScalar(escala * (0.8 + acaso(i + 5) * 0.45)); g.rotation.y = x > 0 ? -0.5 : 0.5; return { g, y, i } })
    anima((t) => l.forEach(({ g, y, i }) => { g.position.y = y + Math.sin(t * 0.55 + i * 2) * 0.9; if (gira) g.rotation.y = t * gira + i }))
  }

  /* ----- as quatro paisagens ----- */
  function resort(F, nevoa) {
    const fim = F.fim
    const areia = junta([parte(new T.SphereGeometry(1, 26, 10, 0, PI * 2, 0, PI / 2), '#f6e2bd', { s: [1, 0.16, 1], sombra: 0 }), parte(new T.SphereGeometry(0.66, 22, 8, 0, PI * 2, 0, PI / 2), '#b4dc8c', { p: [0, 0.07, 0], s: [1, 0.3, 1], sombra: 0.15 })])
    const pal = [palmeira(1), palmeira(5)], mato = moita('#b4e08a', BUGA, 1.6, 14), copada = arvore(4)
    const ilhas = [], p0 = [], p1 = [], m0 = [], a0 = []
    for (let i = 0; i * 62 < fim + 130; i++) {
      const l = i % 2 ? 1 : -1, x = l * (50 + acaso(i * 3) * 22), z = -i * 62 - 22, R = 11 + acaso(i * 7) * 6
      ilhas.push([x, AGUA - 0.15, z, i, R])
      p0.push([x - R * 0.2, AGUA + R * 0.13, z + 1, i, 1.15]); p1.push([x + R * 0.28, AGUA + R * 0.1, z - 2, i * 2.6, 0.95]); m0.push([x + R * 0.05, AGUA + R * 0.14, z + R * 0.3, i, 1.1])
      if (i % 3 === 0) a0.push([x + R * 0.1, AGUA + R * 0.14, z - R * 0.3, i, 1.1])
    }
    plantar(areia, ilhas); plantar(pal[0], p0); plantar(pal[1], p1); plantar(mato, m0); plantar(copada, a0)
    // um povoado branco em duas ilhas maiores, bem ao longe
    const morro = junta([parte(new T.SphereGeometry(1, 30, 14, 0, PI * 2, 0, PI / 2), '#b9d79c', { sombra: 0.18 }), parte(new T.CylinderGeometry(1.08, 1.12, 0.1, 30), '#f6e2bd', { sombra: 0 })])
    const casas = [casa('#e58a6a', 0), casa('#e58a6a', 1), casa('#6aa6e8', 2)], onde = [[], [], []], arv = [], montes = []
    for (const [l, d, ry] of [[-1, 130, 16], [1, 250, 20]]) {
      const cx = l * 105, rx = 34
      montes.push([cx, AGUA, -d, 0, rx, ry])
      for (let k = 0; k < 16; k++) { const q = 0.3 + acaso(k * 3 + d) * 0.62, ang = (l > 0 ? PI : 0) + (acaso(k * 7 + d) - 0.5) * 2.4, x = cx + Math.cos(ang) * q * rx, z = -d + Math.sin(ang) * q * rx, y = AGUA + Math.sqrt(1 - q * q) * ry; if (k < 9) onde[k % 3].push([x, y - 0.8, z, -l * PI / 2 + (acaso(k) - 0.5), 1.1]); else arv.push([x, y - 0.5, z, k, 1.2]) }
    }
    plantar(morro, montes); casas.forEach((g, k) => plantar(g, onde[k])); plantar(cipreste(), arv)
    flutuantes(F, [balaoAr(['#f4a6bd', '#fff6ec']), balaoAr(['#93c4e8', '#fff6ec', '#f8d488'])], 3, { y0: 20, dy: 8, x0: 52, dx: 22, passo: 120 })
    serra(F, ['#9cc7b4', '#b3bfe0'], nevoa)
    const barcos = [barco('#f4a6bd'), barco('#93c4e8'), barco('#f8d488')], frota = Array.from({ length: 8 }, (_, i) => ({ g: solto(barcos[i % 3], 0, AGUA, -i * 44 - 30), x: (i % 2 ? 1 : -1) * (30 + acaso(i * 5) * 10), i })); frota.forEach(({ g }) => g.scale.setScalar(1.15))
    anima((t) => frota.forEach(({ g, x, i }) => { g.position.x = x + Math.sin(t * 0.12 + i) * 3; g.position.y = AGUA + Math.sin(t * 1.3 + i) * 0.18; g.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.05; g.rotation.y = Math.cos(t * 0.12 + i) > 0 ? 0.3 : PI - 0.3 }))
    passaros(F, '#ffffff', 3)
  }

  function doceria(F, nevoa) {
    const fim = F.fim + 30
    for (const l of [-1, 1]) {
      const pir = [pirulito('#f28aa6', '#fff6f4', 0), pirulito('#b59be0', '#fff0c4', 2), pirulito('#86cfc0', '#ffffff', 4)], nuv = [algodao('#ffe3f0', '#f59cc4', 1), algodao('#e6f4ff', '#a4cdf0', 2), algodao('#fffbe0', '#f6d488', 3)]
      pir.forEach((g, k) => plantar(g, Array.from({ length: Math.ceil(fim / 66) + 1 }, (_, i) => [l * (30 + acaso(i * 3 + k) * 16), -7.4, -i * 66 - k * 9 + 12, -l * (0.25 + acaso(i + k) * 0.4), 0.9 + acaso(i * 7 + k) * 0.6])))
      nuv.forEach((g, k) => plantar(g, Array.from({ length: Math.ceil(fim / 31) + 1 }, (_, i) => [l * (40 + acaso(i * 5 + k + l) * 14), -7.2, -i * 31 - k * 10 + 4, i * 2, 1 + acaso(i + k * 3) * 0.7])))
      const jangada = junta([parte(cil(5, 4.4, 1.3, 24), '#f2c079', { p: [0, 0.5, 0] }), parte(cil(5.1, 5.1, 0.4, 24), '#fff6fb', { p: [0, 1.3, 0], sombra: 0 }), ...Array.from({ length: 18 }, (_, i) => parte(bola(0.55, 8, 6), '#fff6fb', { p: [Math.cos(i * 0.35) * 5, 1.1 - acaso(i) * 0.6, Math.sin(i * 0.35) * 5], s: [1, 1.5, 1], sombra: 0 }))])
      const casas = Array.from({ length: Math.ceil(fim / 90) + 1 }, (_, i) => [l * 33, -7.4, -i * 90 - (l > 0 ? 55 : 14), -l * 0.9, 1.2])
      plantar(jangada, casas); const cb = [casaBiscoito('#ff6f9c'), casaBiscoito('#8a5ce0')]; cb.forEach((g, k) => plantar(g, casas.filter((_, i) => i % 2 === k).map(([x, y, z, a, s]) => [x, y + 1.9, z, a, s])))
      const montes = [bolo('#ffb3d4', '#fff6fb'), bolo('#c98352', '#ffd9ec'), bolo('#bfe9c8', '#7a4324')]
      montes.forEach((g, k) => plantar(g, Array.from({ length: Math.ceil((fim + 60) / 72) + 1 }, (_, i) => [l * (76 + acaso(i * 9 + k + l) * 22), -8, -i * 72 - k * 24 + 10, i + k, 13 + acaso(i + k * 5 + l) * 9])))
    }
    // rodas gigantes de rosquinha girando devagar
    for (let i = 0; i < 1; i++) {
      const l = i % 2 ? -1 : 1, x = l * 46, z = -i * 120 - 84, R = 11
      malha(junta([-1, 1].flatMap((k) => [-1.6, 1.6].map((dz) => parte(cil(0.35, 0.45, 19, 8), '#fff1dc', { p: [x + k * 4, 2, z + dz], r: [0, 0, k * 0.43] })))))
      const roda = solto(junta([parte(new T.TorusGeometry(R, 0.35, 8, 48), '#ff5fa2'), parte(bola(1.2), '#ffd23f'), ...Array.from({ length: 8 }, (_, k) => parte(cil(0.14, 0.14, R * 2, 6), '#ffffff', { r: [0, 0, (k * PI) / 8] }))]), x, 10, z)
      const rosca = junta([parte(new T.TorusGeometry(1.25, 0.65, 10, 20), '#e3a562'), parte(new T.TorusGeometry(1.27, 0.6, 10, 20), '#ff86ba', { p: [0, 0, 0.22] }), ...Array.from({ length: 14 }, (_, k) => parte(cil(0.06, 0.06, 0.36, 5), ['#ffffff', '#ffd23f', '#35b1f7', '#3dd48f'][k % 4], { p: [Math.cos(k * 0.45) * 1.3, Math.sin(k * 0.45) * 1.3, 0.85], r: [0, 0, k * 2], sombra: 0 }))])
      const cestos = Array.from({ length: 8 }, () => solto(rosca, x, 0, z))
      anima((t) => { roda.rotation.z = t * 0.16; cestos.forEach((c, k) => { const a = t * 0.16 + (k / 8) * PI * 2; c.position.set(x + Math.cos(a) * R, 10 + Math.sin(a) * R, z + 0.9); c.rotation.z = Math.sin(t * 1.4 + k) * 0.12 }) })
    }
    flutuantes(F, [balaoAr(['#f4a6c4', '#fff6fb']), balaoAr(['#a9dcea', '#ffffff', '#ffe3a0'])], 3, { y0: 18, dy: 8, x0: 52, dx: 18, passo: 110 })
    serra(F, ['#e8b4c4', '#c9b8e6'], nevoa)
  }

  function vulcao(F, nevoa) {
    const fim = F.fim + 30, brilho = new T.MeshBasicMaterial({ vertexColors: true })
    for (const l of [-1, 1]) {
      const picos = [montanha(1), montanha(2), montanha(3)]
      picos.forEach((g, k) => { const onde = Array.from({ length: Math.ceil((fim + 60) / 96) + 1 }, (_, i) => [l * (74 + acaso(i * 9 + k + l) * 28), -9, -i * 96 - k * 32 + 10, i + k, 14 + acaso(i + k * 5) * 8, 12 + acaso(i * 3 + k + l) * 14]); plantar(g, onde); plantar(lava(k + 1), onde, brilho) })
      const rocha = junta([parte(amassado(2.6, 1, 0.22, 3), '#4a2438', { s: [1.3, 0.6, 1.1], sombra: 0.4 }), galhoSeco().translate(0, 1, 0)])
      plantar(rocha, Array.from({ length: Math.ceil(fim / 42) + 1 }, (_, i) => [l * (27 + acaso(i * 3 + l) * 22), -6.8, -i * 42 + 10, i * 2.3, 0.8 + acaso(i + l) * 0.7]))
      const cristal = junta([[0, 3.4, 0, 0, 0.75], [1.1, 2, 0.4, -0.45, 0.5], [-1, 2.2, -0.2, 0.4, 0.55], [0.2, 1.6, 1, 0.1, 0.4]].map(([x, h, z, a, r]) => parte(cone(r, h, 5), '#ff7ac8', { p: [x, h / 2, z], r: [0, 0, a], sombra: 0.55 })))
      plantar(cristal, Array.from({ length: Math.ceil(fim / 80) + 1 }, (_, i) => [l * (22 + acaso(i * 11 + l) * 12), -7.1, -i * 80 - (l > 0 ? 45 : 8), i, 0.9 + acaso(i) * 0.6]), brilho)
    }
    // fumaça subindo das crateras e faíscas no ar
    const n = 55, fum = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: '#4a2a3c', transparent: true, opacity: 0.3, depthWrite: false }), n), fa = new T.InstancedMesh(new T.OctahedronGeometry(0.16), new T.MeshBasicMaterial({ color: '#ffc04a' }), 40)
    for (const x of [fum, fa]) { x.userData.vivo = 1; x.frustumCulled = false; grupo.add(x) }
    anima((t, foco) => {
      for (let i = 0; i < n; i++) { const q = Math.floor(i / 11), l = q % 2 ? 1 : -1, u = volta(t * 0.09 + (i % 11) / 11), s = Math.floor(foco.s / 60) * 60 + Math.floor(q / 2) * 52 + 24; tmp.position.set(l * (40 + (q % 3) * 6) + u * 5, 2 + u * 24 + Math.sin(i * 3) * 0.8, -s); tmp.rotation.set(0, i, 0); tmp.scale.setScalar(Math.sin(u * PI) * (1.2 + u * 3.4)); tmp.updateMatrix(); fum.setMatrixAt(i, tmp.matrix) }
      for (let i = 0; i < 40; i++) { const u = volta(t * (0.1 + acaso(i) * 0.12) + acaso(i + 3)); tmp.position.set((acaso(i * 5) - 0.5) * 70 + Math.sin(t + i) * 1.4, AGUA + u * 26, -foco.s + 6 - acaso(i * 7) * 90); tmp.rotation.set(t + i, t * 2, 0); tmp.scale.setScalar(Math.sin(u * PI)); tmp.updateMatrix(); fa.setMatrixAt(i, tmp.matrix) }
      fum.instanceMatrix.needsUpdate = fa.instanceMatrix.needsUpdate = true
    })
    serra(F, ['#8a4a68', '#8d6b98'], nevoa, 1)
    passaros(F, '#4a2a44', 3)
  }

  function espaco(F) {
    const brilho = new T.MeshBasicMaterial({ vertexColors: true })
    const asteroide = junta([parte(amassado(1.6, 1, 0.24, 5), '#8a72c8', { sombra: 0.45 })])
    const pedras = Array.from({ length: 16 }, (_, i) => { const g = solto(asteroide, (i % 2 ? 1 : -1) * (26 + acaso(i) * 34), -8 + acaso(i + 2) * 22, -i * 24 + 20); g.scale.setScalar(0.35 + acaso(i * 5) * 1.3); return g })
    anima((t) => pedras.forEach((g, i) => g.rotation.set(t * 0.2 * (i % 3 - 1) + i, t * 0.15 + i, 0)))
    const ilhas = [ilha('#6fe0c0', '#5a3f9a', '#ff7ad0', 6), ilha('#a98bff', '#46307e', '#5fd8ff', 13)]
    flutuantes(F, ilhas, 5, { y0: -5, dy: 8, x0: 34, dx: 16, passo: 70, escala: 1.15 })
    const planeta = solto(junta([parte(bola(17, 40, 28), '#ff8a6a', { sombra: 0.55 }), ...[-8, -2, 5].map((y, k) => parte(new T.TorusGeometry(Math.sqrt(289 - y * y) - 0.2, 0.9, 8, 60), ['#ffb27a', '#e0607a', '#ffd29a'][k], { p: [0, y, 0], r: [PI / 2, 0, 0] })), parte(new T.RingGeometry(22, 30, 70), '#ffe680', { r: [1.25, 0.25, 0], sombra: 0 })]), 80, 26, -260)
    anima((t, foco) => { planeta.position.set(84, 24, -foco.s - 250); planeta.rotation.y = t * 0.05 })
    const foguete = junta([parte(cil(1, 1, 3.4, 16), '#ffffff'), parte(cone(1, 1.7, 16), '#ff4f7b', { p: [0, 2.55, 0] }), parte(new T.TorusGeometry(0.45, 0.14, 8, 16), '#ff4f7b', { p: [0, 0.5, 1] }), parte(new T.CircleGeometry(0.4, 16), '#4fd0ff', { p: [0, 0.5, 1.02] }), ...[0, 1, 2].map((k) => parte(cone(0.6, 1.6, 4), '#ff4f7b', { p: [Math.cos(k * 2.09) * 1.1, -1.4, Math.sin(k * 2.09) * 1.1] }))])
    const chama = junta([parte(cone(0.7, 2.6, 12), '#ffb03d', { p: [0, -3, 0], r: [PI, 0, 0], sombra: 0 }), parte(cone(0.4, 1.6, 10), '#fff2a0', { p: [0, -2.6, 0.02], r: [PI, 0, 0], sombra: 0 })])
    const naves = [0].map((k) => { const g = solto(foguete, 0, 0, 0), f = new T.Group(); g.add(f); malha(chama, brilho, f); return { g, f, k } })
    anima((t, foco) => naves.forEach(({ g, f, k }) => { const u = volta(t * 0.045 + k * 0.5), l = k ? -1 : 1; g.position.set(l * (52 - u * 26), -16 + u * 54, -foco.s - 62 - k * 24); g.rotation.z = l * 0.45; f.scale.set(1, 0.8 + Math.sin(t * 30 + k) * 0.2, 1) }))
    const disco = junta([parte(bola(2.4, 24, 12), '#b8b0e8', { s: [1, 0.3, 1] }), parte(new T.SphereGeometry(1.1, 18, 10, 0, PI * 2, 0, PI / 2), '#7ff0ff', { p: [0, 0.45, 0], sombra: 0 }), ...Array.from({ length: 10 }, (_, k) => parte(bola(0.2, 8, 6), k % 2 ? '#ffe680' : '#ff5fb0', { p: [Math.cos(k * 0.628) * 2.15, -0.15, Math.sin(k * 0.628) * 2.15], sombra: 0 }))])
    const ufos = [0].map((k) => solto(disco, 0, 0, 0))
    anima((t, foco) => ufos.forEach((g, k) => { g.position.set((k % 2 ? -1 : 1) * (24 + k * 5) + Math.sin(t * 0.4 + k * 2) * 6, 6 + k * 4 + Math.sin(t * 1.2 + k) * 0.8, -foco.s - 40 - k * 28); g.rotation.set(Math.sin(t + k) * 0.12, t * 1.4, 0) }))
    const risco = junta([parte(cone(0.22, 8, 6), '#ffffff', { r: [0, 0, PI / 2], sombra: 0 })])
    const estrelas = Array.from({ length: 2 }, () => solto(risco, 0, -99, 0, brilho))
    // aurora: faixas de luz que ondulam bem devagar no horizonte
    const au = { t: { value: 0 } }, aurora = [0, 1].map((k) => { const x = malha(new T.PlaneGeometry(460, 70, 1, 1), new T.ShaderMaterial({ uniforms: { t: au.t, k: { value: k }, c: { value: new T.Color(k ? '#e59ae0' : '#7ff0cc') } }, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t,k;uniform vec3 c;varying vec2 v;
      void main(){float o=.42+.13*sin(v.x*9.+t*.25+k*2.)+.07*sin(v.x*23.-t*.4);float d=v.y-o;float f=smoothstep(-.06,0.,d)*exp(-max(d,0.)*6.5);f*=(.7+.3*sin(v.x*120.+3.*sin(v.x*17.+t*.5)))*smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);gl_FragColor=vec4(c,f*.5);
      #include <colorspace_fragment>
      }` })); return x })
    anima((t, foco) => { au.t.value = t; aurora.forEach((x, k) => x.position.set(k ? 60 : -40, 42 + k * 16, -foco.s - 320 - k * 6)) })
    anima((t, foco) => estrelas.forEach((g, k) => { const u = volta((t * 0.3 + k * 0.27) / 1.6) * 1.6; g.visible = u < 1; g.position.set(70 - u * 130, 40 - u * 30 + k * 3, -foco.s - 110 - k * 30); g.rotation.z = 0.23 }))
  }

  /* ----- portais de largada e chegada, sem placa de texto ----- */
  function portal(cena, s, y, w, F, chegada) {
    const R = w / 2, z = -s, l = [], topo = y + 4.6
    const [a, b] = chegada ? ['#ffffff', '#2a3560'] : { piscina: ['#fffaf0', '#ffb52e'], doceria: ['#fff0f5', '#ff4f7b'], espaco: ['#cbbcff', '#5b36d6'], vulcao: ['#8a5a70', '#4a2438'] }[F.tema]
    const jardim = [], curva = (u) => { const t = PI * (1 - u); return V(Math.cos(t) * R, topo + Math.sin(t) * 4.2, z) }
    for (const k of [-1, 1]) {
      for (let i = 0; i < 8; i++) l.push(parte(cil(0.72, 0.72, 0.6, 16), i % 2 ? a : b, { p: [k * R, y + 0.3 + i * 0.6, z], sombra: 0 }))
      l.push(parte(caixa(2, 0.6, 2), a, { p: [k * R, y + 0.3, z] }))
    }
    for (let i = 0; i < 34; i++) { const p = curva((i + 0.5) / 34), q = curva((i + 1.2) / 34).sub(curva((i - 0.2) / 34)); l.push(parte(cil(0.72, 0.72, q.length() * 0.82, 14), i % 2 ? a : b, { p: p.toArray(), r: [0, 0, Math.atan2(q.y, q.x) - PI / 2], sombra: 0 })) }
    // bandeirinhas penduradas
    for (let i = 1; i < 16; i++) { const x = (i / 16 - 0.5) * w * 0.9, yy = topo + 1.9 - 1.3 * (1 - (x / (w * 0.45)) ** 2), g = new T.BufferGeometry().setFromPoints([V(x - 0.34, yy, z), V(x + 0.34, yy, z), V(x, yy - 0.85, z)]); g.computeVertexNormals(); l.push(parte(g, ['#ff5fa2', '#ffd23f', '#35b1f7', '#3dd48f', '#a581ff'][i % 5], { sombra: 0, balanco: (px, py) => (yy - py) * 0.16 })) }
    for (let i = 1; i < 26; i++) { const x = (i / 26 - 0.5) * w * 0.92; l.push(parte(bola(0.05, 6, 4), '#ffffff', { p: [x, topo + 1.9 - 1.3 * (1 - (x / (w * 0.45)) ** 2), z] })) }
    if (chegada) {
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) l.push(parte(caixa(0.8, 0.8, 0.5, 0.06), (i + j) % 2 ? '#ffffff' : '#1c2547', { p: [(i - 3.5) * 0.8, topo + 5.2 + j * 0.8, z], sombra: 0, balanco: Math.sin(i * 0.9) * 0.04 }))
      for (const k of [-1, 1]) l.push(parte(bola(0.9, 14, 10), '#ffd23f', { p: [k * R, topo + 0.9, z + 0.3] }))
    } else if (F.tema === 'piscina') {
      for (const u of [0.02, 0.1, 0.9, 0.98]) { const p = curva(u); jardim.push(move(moita('#a5d67c', BUGA, u < 0.25 || u > 0.75 ? 1 : 0.72, 16), p.x * 1.02, p.y - 0.4, p.z + 0.35)) }
    } else if (F.tema === 'doceria') {
      for (const u of [0.08, 0.3, 0.5, 0.7, 0.92]) { const p = curva(u); l.push(parte(new T.TorusGeometry(0.85, 0.46, 10, 20), '#e3a562', { p: [p.x, p.y + 0.5, p.z + 0.6] }), parte(new T.TorusGeometry(0.87, 0.4, 10, 20), u === 0.5 ? '#8a4a2f' : '#ff86ba', { p: [p.x, p.y + 0.5, p.z + 0.78], sombra: 0 })) }
    } else if (F.tema === 'espaco') {
      for (const u of [0.12, 0.31, 0.5, 0.69, 0.88]) { const p = curva(u); l.push(parte(new T.OctahedronGeometry(0.8), '#ffe680', { p: [p.x * 1.12, p.y + 1, p.z], s: [1, 1.5, 0.6], sombra: 0, balanco: 0.12 })) }
      for (const k of [-1, 1]) l.push(parte(bola(1, 16, 12), '#ff5fb0', { p: [k * R, topo, z] }), parte(new T.TorusGeometry(1.6, 0.14, 8, 30), '#ffe680', { p: [k * R, topo, z], r: [1.2, k * 0.4, 0] }))
    } else {
      for (const k of [-1, 1]) l.push(parte(cil(1, 0.6, 0.9, 10), '#3f2034', { p: [k * R, topo + 0.5, z] }), parte(cone(0.75, 2.2, 8), '#ff7a14', { p: [k * R, topo + 2, z], sombra: 0, balanco: (px, py) => Math.max(0, py - topo - 1.2) * 0.16 }), parte(cone(0.42, 1.3, 7), '#ffd84a', { p: [k * R, topo + 1.75, z + 0.45], sombra: 0, balanco: 0.1 }))
    }
    for (const p of soma([{ g: junta(l) }], ...jardim)) { const m = new T.Mesh(p.g, p.m ? fontes[p.m] : mat); m.userData.vivo = 1; m.castShadow = !p.m; cena.add(m) }
  }

  return {
    montar(cena, F, tema, nevoa) {
      grupo = new T.Group(); cena.add(grupo); giros = []; mat = materialVivo(); fontes = Object.fromEntries(['folha', 'agulha', 'palma', 'flor', 'fofo'].map((k) => [k, materialFolha(k)]))
      liquido(tema, F, nevoa); ceu(tema, F);
      ({ piscina: resort, doceria, vulcao, espaco })[F.tema](F, nevoa)
    },
    portal,
    atualizar(t, foco) { vento.value = t; for (const f of giros) f(t, foco) },
  }
}
