// Os bonequinhos do pátio em 3D.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const TINTA = '#15233f'
const pintar = (g, cor) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }
const bola = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 16, 12).scale(sx, sy, sz).translate(x, y, z)
const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })
// contorno claro na beirada, como brinquedo de borracha
mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float beira = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);\n outgoingLight += vec3(1.0, 0.95, 0.98) * beira * 0.42;\n#include <opaque_fragment>') }
const peGeo = pintar(bola(0.19, 0, 0, -0.05, 1, 0.78, 1.3), TINTA)
const arco = (r, g, x, y, z, vira) => new T.TorusGeometry(r, g, 8, 16, Math.PI).rotateZ(vira ? Math.PI : 0).translate(x, y, z)

function chapeu(n) {
  const p = []
  const add = (g, c) => p.push(pintar(g, c))
  if (n === 1) { add(new T.SphereGeometry(0.47, 16, 8, 0, 6.3, 0, 1.5), '#ef5a40'); add(new T.CylinderGeometry(0.34, 0.34, 0.06, 16).scale(1, 1, 1.1).translate(0, 0.05, -0.42), '#ef5a40') }
  if (n === 2) { for (const s of [-1, 1]) add(new T.ConeGeometry(0.24, 0.42, 10).rotateZ(s * 1.57).translate(s * 0.22, 0.42, 0), '#e8437b'); add(bola(0.12, 0, 0.42, 0), '#c22f63') }
  if (n === 3) { add(new T.CylinderGeometry(0.04, 0.05, 0.36, 6).translate(0, 0.55, 0), '#1f7a5a'); for (const s of [-1, 1]) add(bola(0.24, 0, 0, 0, 1, 0.35, 0.6).rotateZ(s * 0.5).translate(s * 0.22, 0.78, 0), '#58b368') }
  if (n === 4) { add(new T.CylinderGeometry(0.36, 0.32, 0.18, 12, 1, true).translate(0, 0.42, 0), '#ffce2e'); add(new T.CylinderGeometry(0.33, 0.31, 0.16, 12).translate(0, 0.4, 0), '#e8a91c'); for (let i = 0; i < 6; i++) add(new T.ConeGeometry(0.1, 0.24, 6).translate(Math.cos(i * 1.047) * 0.33, 0.6, Math.sin(i * 1.047) * 0.33), '#ffce2e') }
  if (n === 5) { add(new T.CylinderGeometry(0.03, 0.03, 0.42, 6).translate(0, 0.62, 0), TINTA); add(bola(0.13, 0, 0.88, 0), '#ef5a40') }
  if (n === 6) { add(new T.CylinderGeometry(0.3, 0.44, 0.52, 18).translate(0, 0.45, 0), '#dfeaff'); add(new T.TorusGeometry(0.44, 0.04, 6, 20).rotateX(1.57).translate(0, 0.2, 0), '#8ed0ff') }
  return p
}
export function criarBoneco(cena, { nome, cor, chapeu: ch = 0, eu }) {
  const base = new T.Color(cor), escuro = base.getHSL({}).l < 0.4, olho = escuro ? '#ffffff' : TINTA, brilho = escuro ? '#8ed0ff' : '#ffffff', barriga = '#' + base.clone().lerp(new T.Color('#ffffff'), escuro ? 0.3 : 0.55).getHexString()
  const partes = [pintar(new T.CapsuleGeometry(0.54, 0.34, 8, 22).translate(0, 0.86, 0), cor), pintar(bola(0.4, 0, 0.66, -0.2, 1, 1, 0.92), barriga)]
  // três caras: normal, tonta e feliz
  const caras = [[], [], []]
  for (const l of [-1, 1]) {
    for (const c of caras) c.push(pintar(bola(0.1, l * 0.36, 0.93, -0.4, 1.25, 0.72, 0.4), '#ff8fa8'))
    caras[0].push(pintar(bola(0.115, l * 0.2, 1.08, -0.475, 1, 1.35, 0.5), olho), pintar(bola(0.045, l * 0.2 + 0.035, 1.15, -0.525), brilho), pintar(bola(0.022, l * 0.2 - 0.035, 1.03, -0.53), brilho))
    for (const q of [-1, 1]) caras[1].push(pintar(new T.CapsuleGeometry(0.026, 0.15, 3, 6).rotateZ(q * 0.8).translate(l * 0.2, 1.09, -0.52), olho))
    caras[2].push(pintar(arco(0.095, 0.03, l * 0.2, 1.05, -0.515), olho))
  }
  caras[0].push(pintar(arco(0.065, 0.024, 0, 0.965, -0.535, 1), olho)); caras[1].push(pintar(bola(0.075, 0, 0.92, -0.52, 1, 1.2, 0.5), olho)); caras[2].push(pintar(bola(0.12, 0, 0.92, -0.49, 1, 0.8, 0.5), '#c2355f'))
  for (const g of chapeu(ch)) partes.push(g.scale(1.08, 1, 1.08).translate(0, 1.14, 0))
  const g = new T.Group(), corpo = new T.Mesh(mergeGeometries(partes), mat), pes = [-1, 1].map((s) => { const m = new T.Mesh(peGeo, mat); m.position.set(s * 0.23, 0.13, 0); g.add(m); return m })
  const maoGeo = pintar(bola(0.17, 0, 0, 0), cor), maos = [-1, 1].map((s) => { const m = new T.Mesh(maoGeo, mat); g.add(m); return m })
  corpo.castShadow = true; g.add(corpo); const rostos = caras.map((c) => { const m = new T.Mesh(mergeGeometries(c), mat); corpo.add(m); return m }); const raio = { t: Math.random() * 4 }; g.rotation.order = 'YXZ'; cena.add(g)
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
      const a = p.chao ? Math.min(1, v / 6) : 0.25, festa = p.f ? 1 : 0, qual = p.tonto > 0 ? 1 : festa || p.peixe > 0 ? 2 : 0
      rostos.forEach((m, i) => { m.visible = i === qual }); raio.t -= dt; if (raio.t < 0) raio.t = 2 + Math.random() * 3; rostos[0].scale.y = raio.t < 0.13 ? 0.9 : 1
      corpo.position.y = p.chao ? Math.abs(Math.sin(fase)) * 0.09 * a : 0
      pes.forEach((m, i) => { const q = fase + i * Math.PI; m.position.z = -Math.sin(q) * 0.3 * a; m.position.y = 0.13 + Math.max(0, Math.cos(q)) * 0.2 * a })
      maos.forEach((m, i) => { const s = i ? 1 : -1, ar = !p.chao || festa || p.tonto > 0; m.position.set(s * (ar ? 0.72 : 0.64), ar ? 1.25 + Math.sin(t * 18 + i * 3) * 0.16 : 0.72 + Math.sin(fase + i * Math.PI) * 0.08, ar ? 0 : Math.sin(fase + i * Math.PI) * 0.28 * a) })
    },
    tirar() { cena.remove(g); tag.remove(); corpo.geometry.dispose(); for (const m of rostos) m.geometry.dispose() },
  }
}
