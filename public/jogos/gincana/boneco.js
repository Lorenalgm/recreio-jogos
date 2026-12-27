// Os bonequinhos do pátio em 3D.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const TINTA = '#15233f'
const pintar = (g, cor) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }
const bola = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 16, 12).scale(sx, sy, sz).translate(x, y, z)
const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })
const peGeo = pintar(bola(0.17, 0, 0, -0.04, 1, 0.75, 1.35), TINTA)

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
  return p
}
export function criarBoneco(cena, { nome, cor, chapeu: ch = 0, eu }) {
  const escuro = new T.Color(cor).getHSL({}).l < 0.4, olho = escuro ? '#ffffff' : TINTA
  const partes = [pintar(new T.CapsuleGeometry(0.46, 0.5, 6, 18).translate(0, 0.85, 0), cor)]
  for (const s of [-1, 1]) { partes.push(pintar(bola(0.075, s * 0.17, 1.12, -0.43, 1, 1.5, 0.5), olho)); partes.push(pintar(bola(0.07, s * 0.29, 0.95, -0.385, 1.3, 0.7, 0.4), '#ff8fa3')) }
  partes.push(pintar(new T.TorusGeometry(0.075, 0.022, 6, 12, Math.PI).rotateZ(Math.PI).translate(0, 0.98, -0.455), olho))
  for (const g of chapeu(ch)) partes.push(g.translate(0, 1.16, 0))
  const g = new T.Group(), corpo = new T.Mesh(mergeGeometries(partes), mat), pes = [-1, 1].map((s) => { const m = new T.Mesh(peGeo, mat); m.position.set(s * 0.2, 0.13, 0); g.add(m); return m })
  const maoGeo = pintar(bola(0.15, 0, 0, 0), cor), maos = [-1, 1].map((s) => { const m = new T.Mesh(maoGeo, mat); g.add(m); return m })
  corpo.castShadow = true; g.add(corpo); g.rotation.order = 'YXZ'; cena.add(g)
  const tag = document.createElement('b'); tag.textContent = nome; tag.className = eu ? 'tag eu' : 'tag'; document.getElementById('tags').append(tag)
  let fase = Math.random() * 6, sq = 1, gira = 0, ang = Math.PI, tomba = 0
  return {
    g, tag, pulso(v) { sq = v }, 
    mover(p, dt, t) {
      g.visible = !(p.morto > 0)
      const v = Math.hypot(p.vx, p.vs); fase += v * dt * 1.9
      const q = p.v || p; g.position.set(q.x, q.y, -q.s)
      const da = Math.atan2(Math.sin(-p.ang - ang), Math.cos(-p.ang - ang)); ang += da * Math.min(1, dt * 14)
      gira = p.tonto > 0 ? gira + dt * 13 : gira * Math.exp(-dt * 12)
      tomba += ((p.peixe > 0 ? -1.45 : p.tonto > 0 ? 0.6 : -Math.min(0.22, v * 0.022)) - tomba) * Math.min(1, dt * 14)
      g.rotation.set(tomba, ang + gira, p.chao ? Math.sin(fase) * 0.07 * Math.min(1, v / 5) : 0)
      sq += (1 - sq) * Math.min(1, dt * 11); const est = p.chao ? sq : Math.max(sq, 1 + Math.min(0.14, Math.abs(p.vy) * 0.012))
      corpo.scale.set(1 / Math.sqrt(est), est, 1 / Math.sqrt(est))
      const a = p.chao ? Math.min(1, v / 6) : 0.25, festa = p.f ? 1 : 0
      corpo.position.y = p.chao ? Math.abs(Math.sin(fase)) * 0.09 * a : 0
      pes.forEach((m, i) => { const q = fase + i * Math.PI; m.position.z = -Math.sin(q) * 0.3 * a; m.position.y = 0.13 + Math.max(0, Math.cos(q)) * 0.2 * a })
      maos.forEach((m, i) => { const s = i ? 1 : -1, ar = !p.chao || festa || p.tonto > 0; m.position.set(s * (ar ? 0.62 : 0.55), ar ? 1.25 + Math.sin(t * 18 + i * 3) * 0.16 : 0.72 + Math.sin(fase + i * Math.PI) * 0.08, ar ? 0 : Math.sin(fase + i * Math.PI) * 0.28 * a) })
    },
    tirar() { cena.remove(g); tag.remove(); corpo.geometry.dispose() },
  }
}
