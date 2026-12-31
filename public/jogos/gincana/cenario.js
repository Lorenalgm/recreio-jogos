// Tudo que aparece além dos bonecos: pista, obstáculos, piscina, céu e confete.
import { criarQualidade } from '../qualidade.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { prepararVinil } from './boneco.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { criarPaisagem } from './paisagem.js'
import { FASES, PORTAS, LARGURA, PORTAO, SUMIDO, TREME, desvio, giro, martelo, bolas, prensa, inclina, jato, rolo, pino, pinoY, meteoros, AVISO, vao, muroY, brasa, geiser, arcoVolta } from './pista.js'
// tudo que derruba é desta cor, em qualquer fase; o chão nunca usa ela
const PERIGO = '#ff2e6e'
const TEMAS = {
  piscina: { cores: {}, alto: '#86bdf0', baixo: '#ffe4d4', nevoa: '#f3e2e4', pilar: '#ffffff', luz: '#ffffff', chao: '#ff9fd0', bala: PERIGO },
  doceria: { cores: { rosa: '#ff86ba', amarelo: '#ffd15c', azul: '#6fd3f5', laranja: '#ffa05c', lilas: '#bd8cff', verde: '#6fdba0' }, alto: '#f6bde0', baixo: '#fff1df', nevoa: '#fbe3e4', pilar: '#fff3e2', luz: '#fff6ea', chao: '#e59a6a', bala: PERIGO },
  vulcao: { cores: { rosa: '#e86a8a', amarelo: '#f2c14e', azul: '#3f9fb8', laranja: '#f0a35a', lilas: '#8d6bc9', verde: '#5fb58a' }, alto: '#5d5590', baixo: '#ffc09a', nevoa: '#d98f8c', pilar: '#6b4a5e', luz: '#ffe6d2', chao: '#ff7a3a', bala: PERIGO },
  espaco: { cores: { rosa: '#ff5fb0', amarelo: '#ffd64a', azul: '#3fa9ff', laranja: '#ff8f4a', lilas: '#9a6bff', verde: '#3fe0a8' }, alto: '#221c58', baixo: '#9a7fd0', nevoa: '#6f5aae', pilar: '#cbbcff', luz: '#dcd2ff', chao: '#ff7ad0', bala: PERIGO },
}
const BASE = { rosa: '#ff93bf', amarelo: '#ffcb2e', azul: '#35b1f7', laranja: '#ff9d42', lilas: '#a581ff', verde: '#3dd48f' }
const tela = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return m }
const repete = (m, x, y) => { m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(x, y); return m }
const listra = (a, b, n = 1) => tela(64, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 + 96, 64); g.lineTo(i * 64 + 64, 64); g.fill() } })
const seta = (cor) => tela(128, 128, (g) => { g.fillStyle = cor; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 26; g.lineJoin = 'round'; for (const y of [-24, 104]) { g.beginPath(); g.moveTo(-10, y + 58); g.lineTo(64, y + 4); g.lineTo(138, y + 58); g.stroke() } })
// desenhos do chão: cada fase tem o seu piso, e os trechos alternam o desenho
const estampa = (cor, qual, tema) => tela(512, 512, (g) => {
  const c = new T.Color(cor), tom = (k) => '#' + c.clone().lerp(new T.Color(k > 0 ? '#ffffff' : '#3a2a6a'), Math.abs(k)).getHexString()
  const placa = (x, y, w, h, raio, cima, baixo) => { const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, tom(cima)); d.addColorStop(1, tom(baixo)); g.fillStyle = d; g.beginPath(); g.roundRect(x, y, w, h, raio); g.fill() }
  const roda = (x, y, r, k) => { g.fillStyle = tom(k); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
  const losango = (x, y, r, k) => { g.fillStyle = tom(k); g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill() }
  g.fillStyle = tom(tema === 'piscina' ? 0.7 : -0.2); g.fillRect(0, 0, 512, 512)
  if (tema === 'piscina') {   // ladrilho de beira de piscina, pintado
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      const a = x * 256 + 4, b = y * 256 + 4, claro = (x + y) % 2, m = a + 124, n = b + 124; placa(a, b, 248, 248, 14, claro ? 0.3 : 0.1, claro ? 0.2 : 0)
      const k = claro ? 0.04 : 0.34
      if (qual === 0) { losango(m, n, 100, k); losango(m, n, 66, claro ? 0.3 : 0.08); for (let i = 0; i < 4; i++) roda(m + Math.cos(i * 1.571) * 30, n + Math.sin(i * 1.571) * 30, 21, k); roda(m, n, 16, 0.6) }
      else if (qual === 1) { for (const [p, q] of [[0, 0], [248, 0], [0, 248], [248, 248]]) { g.save(); g.beginPath(); g.rect(a, b, 248, 248); g.clip(); roda(a + p, b + q, 92, k); roda(a + p, b + q, 58, claro ? 0.3 : 0.08); g.restore() } losango(m, n, 40, k) }
      else { for (let i = 0; i < 8; i++) { g.save(); g.translate(m, n); g.rotate(i * 0.785); g.fillStyle = tom(k); g.beginPath(); g.ellipse(0, -52, 19, 46, 0, 0, 7); g.fill(); g.restore() } roda(m, n, 24, 0.6) }
      for (const [p, q] of [[26, 26], [222, 26], [26, 222], [222, 222]]) if (qual !== 1) losango(a + p, b + q, 17, k)
    }
  } else if (tema === 'doceria') {   // biscoito wafer com confeito
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { placa(x * 128 + 9, y * 128 + 9, 110, 110, 20, 0.3, 0.12); placa(x * 128 + 28, y * 128 + 28, 72, 72, 12, -0.08, 0.1) }
    for (let i = 0; i < 46; i++) { g.save(); g.translate((i * 197) % 500 + 6, (i * 331) % 500 + 6); g.rotate(i * 2.3); g.fillStyle = ['#ffffff', '#ffd23f', '#35b1f7', '#ff5fa2'][(i + qual) % 4]; g.beginPath(); g.roundRect(-13, -4, 26, 8, 4); g.fill(); g.restore() }
  } else if (tema === 'espaco') {   // chapa de nave com luzinhas
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const a = x * 256 + 6, b = y * 256 + 6; placa(a, b, 244, 244, 26, 0.22, -0.02); placa(a + 30, b + 30, 184, 184, qual === 1 ? 92 : 18, 0, 0.16); g.strokeStyle = '#d6fbff'; g.lineWidth = 7; g.beginPath(); if (qual === 2) { g.moveTo(a + 60, b + 122); g.lineTo(a + 184, b + 122) } else g.arc(a + 122, b + 122, 46, 0, 7); g.stroke(); for (const [p, q] of [[22, 22], [222, 22], [22, 222], [222, 222]]) roda(a + p, b + q, 8, 0.75) }
  } else {   // pedras encaixadas
    for (let y = 0; y < 4; y++) for (let x = -1; x < 5; x++) { const a = x * 128 + (y % 2) * 64 + 7, b = y * 128 + 7, k = [0.2, 0.06, 0.3][(((x + 5) % 4) + y + qual) % 3]; placa(a, b, 114, 114, 34 + qual * 6, k + 0.1, k - 0.14); roda(a + 34, b + 36, 9, k + 0.22) }
  }
})
const CARAS = {}
function cara(tipo) {   // carinha transparente pra colar em qualquer coisa
  return (CARAS[tipo] ||= new T.MeshBasicMaterial({ transparent: true, alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -2, map: tela(256, 256, (g) => {
    const t = '#3a2145'; g.fillStyle = 'rgba(255,120,150,.75)'; for (const x of [44, 212]) { g.beginPath(); g.ellipse(x, 150, 25, 16, 0, 0, 7); g.fill() }
    g.fillStyle = g.strokeStyle = t; g.lineCap = 'round'; g.lineWidth = 13
    for (const x of [84, 172]) { if (tipo === 'dorme') { g.beginPath(); g.arc(x, 100, 22, 0.2, Math.PI - 0.2); g.stroke(); continue } g.beginPath(); g.ellipse(x, 108, 21, 30, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 7, 96, 9, 0, 7); g.arc(x - 7, 122, 5, 0, 7); g.fill(); g.fillStyle = t; if (tipo === 'brava') { g.beginPath(); g.moveTo(x - 26, x < 128 ? 58 : 76); g.lineTo(x + 26, x < 128 ? 76 : 58); g.stroke() } }
    g.beginPath(); if (tipo === 'brava') { g.arc(128, 186, 20, Math.PI + 0.4, -0.4); g.stroke() } else { g.arc(128, 142, 24, 0.25, Math.PI - 0.25); g.stroke() }
  }) }))
}
const pinta = (cor) => tela(128, 128, (g) => { g.fillStyle = cor; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.4)'; for (const [x, y] of [[32, 32], [96, 96]]) { g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill() } })
// junta tudo que é parado e do mesmo material num desenho só, em pedaços de 45 m pra não desenhar o que está longe
// a cor vai no vértice, com a parte de baixo mais escura: parece sombra de contato e custa nada
const plastico = {}
const plasticoDe = (q) => (plastico[q] ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: q }))
function colorir(g, m) {
  const c = m.material.color, p = g.attributes.position, a = new Float32Array(p.count * 3); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = Math.max(0.01, g.boundingBox.max.y - y0)
  for (let i = 0; i < p.count; i++) { const k = 0.74 + 0.26 * Math.min(1, ((p.getY(i) - y0) / h) * 1.5); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k * (0.97 + 0.03 * k); a[i * 3 + 2] = c.b * Math.min(1, k * 1.06) } g.setAttribute('color', new T.BufferAttribute(a, 3))
}
// Peça com um material por face custa um desenho por face. As faces do mesmo material ficam seguidas e viram um só
function juntarFaces(g, mats) {
  const unicos = [...new Set(mats)], idx = g.index ? [...g.index.array] : null, partes = unicos.map((m) => g.groups.filter((q) => mats[q.materialIndex] === m)), novo = []
  for (const l of partes) for (const q of l) for (let i = q.start; i < q.start + q.count; i++) novo.push(idx ? idx[i] : i)
  g.setIndex(novo); g.clearGroups(); let de = 0; partes.forEach((l, i) => { const n = l.reduce((a, q) => a + q.count, 0); g.addGroup(de, n, i); de += n })
  return unicos
}
function fundir(grupo) {
  const lotes = new Map(); grupo.updateMatrixWorld(true)
  for (const m of [...grupo.children]) {
    if (!m.isMesh || m.isInstancedMesh || m.userData.vivo || Array.isArray(m.material)) continue
    const cor = m.material.userData.liso; const k = `${cor ? 'liso' + m.material.roughness : m.material.uuid}|${m.castShadow}|${Math.floor(-m.position.z / 45)}`; if (!lotes.has(k)) lotes.set(k, []); lotes.get(k).push(m)
  }
  for (const l of lotes.values()) {
    const liso = l[0].material.userData.liso; if (l.length < 2 && !liso) continue
    const g = mergeGeometries(l.map((m) => { let q = m.geometry.clone().applyMatrix4(m.matrix); if (q.index) q = q.toNonIndexed(); q.clearGroups(); for (const n in q.attributes) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); if (liso) colorir(q, m); return q }))
    const m = new T.Mesh(g, liso ? plasticoDe(l[0].material.roughness) : l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = true; for (const x of l) { grupo.remove(x); x.geometry.dispose() } m.userData.vivo = 1; m.matrixAutoUpdate = false; grupo.add(m)
  }
  for (const f of grupo.children) if (f.isGroup) fundir(f)   // o que se mexe também junta, dentro do próprio grupo
}
export function criarCenario(tela3d) {
  const raiz = new T.Scene(), leve = matchMedia('(pointer:coarse)').matches
  const r = new T.WebGLRenderer({ canvas: tela3d, antialias: true, powerPreference: 'high-performance' })
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 0.98
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  const cam = new T.PerspectiveCamera(60, 1, 0.1, 700)
  { const pm = new T.PMREMGenerator(r); raiz.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; raiz.environmentIntensity = 0.34; pm.dispose(); prepararVinil(r) }
  raiz.fog = new T.Fog('#ffd9ec', 60, 340); const meia = new T.HemisphereLight('#ffffff', '#ff9fd0', 1.9); raiz.add(meia)
  const sol = new T.DirectionalLight('#fff4dc', 2.3); sol.castShadow = true; sol.shadow.mapSize.set(leve ? 1024 : 2048, leve ? 1024 : 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04
  Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 34, bottom: -16, near: 1, far: 90 }); raiz.add(sol, sol.target)
  let cena, CORES, LISTA, tema, F; const mats = new Map(), vivos = []
  const liso = (color, o = {}) => { const k = color + JSON.stringify(o); if (!mats.has(k)) { const m = new T.MeshStandardMaterial({ color, roughness: 0.42, ...o }); m.userData.liso = 1; mats.set(k, m) } return mats.get(k) }
  const rosto = (pai, tipo, x, y, z, q, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(q, q), cara(tipo)); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 2; pai.add(m); return m }
  const vivo = (m) => { m.userData.vivo = 1; return m }
  const add = (geo, mat, x, y, s, pai = cena) => { if (Array.isArray(mat)) mat = juntarFaces(geo, mat); const m = new T.Mesh(geo, mat); m.position.set(x, y, -s); m.castShadow = m.receiveShadow = true; pai.add(m); return m }
  const grupo = (x, y, s) => { const g = new T.Group(); g.position.set(x, y, -s); cena.add(g); return g }

  // céu e piscina
  const ceu = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { alto: { value: new T.Color() }, baixo: { value: new T.Color() } }, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 alto,baixo;varying float h;void main(){gl_FragColor=vec4(mix(baixo,alto,smoothstep(0.,.42,h)),1.);\n#include <colorspace_fragment>\n}' })); raiz.add(ceu)
  const tmp = new T.Object3D(), paisagem = criarPaisagem()
  let arcosV = [], arcos = []
  let sobe, moveis, troncoMapas, portao, gir, marM, jatM, murM, braM, geiM, rolM, rasM, pinM, metM, tilBom, tilNovo, caiu, bol, portasM, biscs, prens, vent
  function decorar(fim) {
    paisagem.montar(cena, F, tema, raiz.fog.color)
    const boia = new Map(), listrado = (cor) => { if (!boia.has(cor)) boia.set(cor, new T.MeshStandardMaterial({ map: repete(listra(cor, '#ffffff'), 8, 2), roughness: 0.5 })); return boia.get(cor) }
    // enfeites juntos por cor: poucos desenhos, muita coisa na tela
    const solta = new Map(), por = (geo, mat, x, y, s, giro) => { const k = geo.uuid + mat.uuid; if (!solta.has(k)) solta.set(k, { geo, mat, l: [] }); solta.get(k).l.push([x, y, -s, giro || 0]) }
    const G = F.tema === 'doceria' ? [new T.TorusGeometry(2.4, 1.15, 12, 24).rotateX(Math.PI / 2), new T.CapsuleGeometry(1.5, 1.4, 6, 16)] : F.tema === 'espaco' ? [new T.TorusGeometry(4.4, 0.45, 8, 30).rotateX(1.2), new T.SphereGeometry(2.6, 20, 14)] : F.tema === 'vulcao' ? [new T.IcosahedronGeometry(2.5, 0).scale(1.3, 0.8, 1), new T.IcosahedronGeometry(2.1, 0).scale(1, 1.6, 1)] : [new T.TorusGeometry(2.6, 1, 10, 22).rotateX(Math.PI / 2), new T.SphereGeometry(2.4, 18, 12)]
    const esp = F.tema === 'espaco'
    for (let i = 0; !esp && F.tema !== 'vulcao' && i * 26 < fim; i++) {
      const x = (i % 2 ? 1 : -1) * (F.tema === 'piscina' ? 19 + ((i * 37) % 9) : 19 + ((i * 37) % 21) + (esp ? 6 : 0)), y = esp ? -3 + (i * 11) % 22 : -6.4, cor = LISTA[i % 6], s = i * 26 + 9
      if (esp) { por(G[1], liso(cor, { roughness: 0.8 }), x, y, s); if (i % 3 === 0) por(G[0], liso(LISTA[(i + 2) % 6]), x, y, s) } else por(G[0], F.tema === 'vulcao' ? liso(['#5c3b52', '#74465a', '#4b3350'][i % 3], { roughness: 0.95, flatShading: true }) : listrado(cor), x, y, s, 0)
    }
    // bichos e doces grandes nas laterais, todos sorrindo pra quem passa
    const amigo = (i, x, s) => {
      const g = new T.Group(); g.position.set(x, -6.6, -s); g.rotation.y = x > 0 ? -0.45 : 0.45; cena.add(g); const p = (geo, cor, a, b, c, o) => { const m = add(geo, liso(cor, o), a, b, -c, g); m.castShadow = false; return m }
      if (F.tema === 'piscina') {
        if (i % 2) { p(new T.SphereGeometry(3, 22, 16).scale(1, 0.75, 1.25), '#ffdc4a', 0, 1.6, 0); p(new T.SphereGeometry(1.9, 20, 16), '#ffdc4a', 0, 4.6, 1.6); p(new T.SphereGeometry(0.7, 14, 10).scale(1.3, 0.5, 1), '#ff8a3d', 0, 4.1, 3.6); for (const l of [-1, 1]) p(new T.SphereGeometry(1.3, 14, 10).scale(0.4, 0.7, 1.3), '#ffc92e', l * 2.9, 2, -0.4); rosto(g, 'normal', 0, 4.95, 3.42, 2.7) }
        else { p(new T.SphereGeometry(3.6, 24, 18).scale(1.1, 0.8, 1), '#6fc3ff', 0, 1.8, 0); p(new T.SphereGeometry(3, 20, 14).scale(1.1, 0.6, 0.95), '#e9f6ff', 0, 0.6, 0.5); rosto(g, 'normal', 0, 2.3, 3.62, 3.4); p(new T.CylinderGeometry(0.16, 0.16, 1.6, 8), '#ffffff', 0, 5.2, 0); for (const l of [-1, 1]) p(new T.SphereGeometry(0.7, 12, 10).scale(1.2, 0.5, 0.6), '#ffffff', l * 0.7, 6.1, 0) }
      } else if (F.tema === 'doceria') {
        p(new T.CylinderGeometry(2.6, 2, 3, 22), i % 2 ? '#ff9ac6' : '#8fdcf5', 0, 1.6, 0); for (const [y, q] of [[3.4, 2.7], [4.8, 2.1], [6, 1.35]]) p(new T.TorusGeometry(q * 0.55, q * 0.48, 12, 24).rotateX(Math.PI / 2), i % 2 ? '#fff6fb' : '#ffd0e4', 0, y, 0); p(new T.SphereGeometry(0.7, 16, 12), '#ff3d5e', 0, 7.2, 0, { roughness: 0.2 }); rosto(g, 'normal', 0, 1.8, 2.5, 2.7)
      } else if (F.tema === 'vulcao') {
        const q = 1 + (i % 3) * 0.25; p(new T.CylinderGeometry(1.5 * q, 4.6 * q, 7.5 * q, 9), ['#6d3f55', '#5a3550'][i % 2], 0, 3 * q, 0, { roughness: 0.95, flatShading: true }); p(new T.CylinderGeometry(1.25 * q, 1.25 * q, 0.3, 9), '#ff9a2e', 0, 6.75 * q, 0, { emissive: '#ff6a00', emissiveIntensity: 0.9 })
        for (const a of [0.4, 2.3, 4.4]) p(new T.CapsuleGeometry(0.28, 2.6 * q, 4, 8).rotateX(-0.39).translate(0, 5.1 * q, 2.35 * q).rotateY(a), '#ff8a1e', 0, 0, 0, { emissive: '#ff5a00', emissiveIntensity: 0.8 })
      } else { g.position.y = 2 + (i * 5) % 9; p(new T.SphereGeometry(3.2, 24, 18), LISTA[(i * 2) % 6], 0, 0, 0); if (i % 2) p(new T.TorusGeometry(4.6, 0.4, 10, 36).rotateX(1.25), '#ffe680', 0, 0, 0); else for (const l of [-1, 1]) p(new T.ConeGeometry(0.9, 1.8, 12).rotateZ(-l * 0.5), LISTA[(i * 2) % 6], l * 1.7, 3, 0); rosto(g, i % 3 ? 'normal' : 'dorme', 0, 0.2, 3.22, 3.8) }
      return g
    }
    sobe = []; for (let i = 0; F.tema !== 'vulcao' && i * 66 < fim; i++) for (const l of [-1, 1]) { const g = amigo(i * 2 + (l > 0 ? 1 : 0), l * (23 + (i * 7) % 6), i * 66 + (l > 0 ? 48 : 16)); fundir(g); sobe.push([g, g.position.y, i * 2 + l]) }
    for (const { geo, mat, l } of solta.values()) { const m = vivo(new T.InstancedMesh(geo, mat, l.length)); m.frustumCulled = false; l.forEach(([x, y, z, a], i) => { tmp.position.set(x, y, z); tmp.rotation.set(0, a, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix) }); cena.add(m); sobe.push([m, 0, sobe.length * 1.3]) }
    if (esp) { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = i * 2.4, y = ((i * 37) % 100) / 100, q = Math.sqrt(1 - y * y); p.set([Math.cos(a) * q * 330, y * 330 - 12, Math.sin(a) * q * 330 - 140], i * 3) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const e = vivo(new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 2.4, sizeAttenuation: false, fog: false }))); e.frustumCulled = false; cena.add(e) }
  }
  // o que segura a pista: estaca de píer na água, bengala no chocolate, pedra na lava e propulsor no espaço
  function pilares() {
    const esp = F.tema === 'espaco', doce = F.tema === 'doceria' && new T.MeshStandardMaterial({ map: repete(listra('#ff7fa0', '#fff6f0'), 2, 5), roughness: 0.35 }), chama = esp && new T.MeshBasicMaterial({ color: '#8ff0ff', transparent: true, opacity: 0.7, depthWrite: false })
    for (const c of F.chao) {
      if (c.some !== undefined || c.onda || c.balanca || (c.fina && c.w > 3)) continue
      const s0 = c.k === 'disco' ? c.s : c.s0, s1 = c.k === 'disco' ? c.s : c.s1, xs = c.k === 'disco' || c.w < 9 ? [c.x] : [c.x - c.w / 2 + 2.2, c.x + c.w / 2 - 2.2], n = Math.max(1, Math.round((s1 - s0) / 15))
      for (let i = 0; i < n; i++) for (const x of xs) {
        const sp = s0 + ((i + 0.5) * (s1 - s0)) / n, yp = c.k === 'disco' ? c.y : c.y0 + (c.y1 - c.y0) * ((sp - s0) / (s1 - s0 || 1))
        // nada de coluna atravessando outro pedaço da pista que passa por baixo
        if (F.chao.some((o) => o !== c && (o.k === 'disco' ? Math.hypot(x - o.x, sp - o.s) < o.r + 0.8 && o.y < yp - 0.5 : sp > o.s0 - 0.8 && sp < o.s1 + 0.8 && Math.abs(x - o.x) < o.w / 2 + 0.8 && Math.min(o.y0, o.y1) < yp - 0.5))) continue
        const s = s0 + ((i + 0.5) * (s1 - s0)) / n, y = (c.k === 'disco' ? c.y : c.y0 + (c.y1 - c.y0) * ((s - s0) / (s1 - s0 || 1))) - 1.5, h = y + 7.6, r0 = c.k === 'disco' || c.w < 4 ? 0.55 : 0.75
        const p = (geo, mat, py) => { add(geo, mat, x, py, s).castShadow = false }
        if (esp) { p(new T.CylinderGeometry(r0 * 1.5, r0 * 0.8, 1.1, 18), liso('#cbbcff'), y - 0.4); p(new T.TorusGeometry(r0 * 1.15, 0.14, 8, 22).rotateX(Math.PI / 2), liso('#ffffff'), y - 0.8); p(new T.ConeGeometry(r0 * 0.7, 2.4, 14, 1, true).rotateX(Math.PI), chama, y - 2.1); continue }
        if (F.tema === 'vulcao') { p(new T.CylinderGeometry(r0 * 1.1, r0 * 1.9, h, 7), liso('#7a5566', { roughness: 0.95, flatShading: true }), y - h / 2); p(new T.TorusGeometry(r0 * 1.85, 0.22, 6, 12).rotateX(Math.PI / 2), liso('#ff8a3a', { emissive: '#ff5a00', emissiveIntensity: 0.6 }), -6.9); continue }
        p(new T.CylinderGeometry(r0, r0, h, 16), doce || liso('#f6efe4', { roughness: 0.6 }), y - h / 2)
        p(new T.CylinderGeometry(r0 * 1.35, r0 * 1.1, 0.5, 16), liso(doce ? '#fff6f0' : '#d9a877'), y - 0.15)
        p(new T.TorusGeometry(r0 * 1.3, 0.26, 8, 20).rotateX(Math.PI / 2).scale(1, 0.55, 1), liso('#ffffff'), -6.95)
        if (!doce) p(new T.CylinderGeometry(r0 * 1.04, r0 * 1.04, 1.2, 16), liso('#7fb6c4'), -6.4)
      }
    }
  }

  function montar(n) {
    if (cena) { raiz.remove(cena); cena.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { if (Object.values(CARAS).includes(m) || Object.values(plastico).includes(m)) continue; m.map?.dispose(); m.dispose() } }) }
    mats.clear(); F = FASES[n]; tema = TEMAS[F.tema]; CORES = { ...BASE, ...tema.cores }; LISTA = Object.values(CORES); cena = new T.Group(); raiz.add(cena); api.LISTA = LISTA
    ceu.material.uniforms.alto.value.set(tema.alto); ceu.material.uniforms.baixo.value.set(tema.baixo); raiz.fog.color.set(tema.nevoa); meia.color.set(tema.luz); meia.groundColor.set(tema.chao); meia.intensity = F.tema === 'espaco' ? 1.15 : 1.25; sol.intensity = F.tema === 'espaco' ? 1.9 : 2.4
    decorar(F.fim)
  // chão
  moveis = []; troncoMapas = []; biscs = []; const interroga = (fundo, txt) => tela(128, 128, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '84px "Bagel Fat One",sans-serif'; g.textAlign = g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(txt, 64, 70) }); tilNovo = new T.MeshStandardMaterial({ map: interroga('#a78bff', '?'), roughness: 0.5 }); tilBom = new T.MeshStandardMaterial({ map: interroga('#2fe3a0', '★'), roughness: 0.4, emissive: '#1fae78', emissiveIntensity: 0.6 }); let nEst = 0; const setaMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: tela(256, 256, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 30; g.lineCap = g.lineJoin = 'round'; for (const y of [40, 112, 184]) { g.beginPath(); g.moveTo(52, y + 44); g.lineTo(128, y - 8); g.lineTo(204, y + 44); g.stroke() } }) })
  for (const c of F.chao) {
    if (c.k === 'disco') {
      const g = grupo(c.x, c.y, c.s), cor = LISTA[Math.round(c.s) % 6]
      if (c.roda) {
        add(new T.CylinderGeometry(c.r, c.r * 0.9, 1.4, 44), [liso(cor), new T.MeshStandardMaterial({ map: tela(512, 512, (q) => { for (let i = 0; i < 12; i++) { q.fillStyle = i % 2 ? '#ffffff' : cor; q.beginPath(); q.moveTo(256, 256); q.arc(256, 256, 256, i * Math.PI / 6, (i + 1) * Math.PI / 6); q.fill() } }), roughness: 0.6 }), liso(cor)], 0, -0.7, 0, g)
        moveis.push({ c, g, roda: 1 }); continue
      }
      if (c.pedra) { add(new T.CylinderGeometry(c.r, c.r * 0.8, 1.2, 9), liso('#b8a0b4', { roughness: 0.9, flatShading: true }), 0, -0.6, 0, g); add(new T.CylinderGeometry(c.r * 0.8, c.r * 0.8, 0.05, 9), liso('#dccbd8'), 0, 0.01, 0, g).castShadow = false; moveis.push({ c, g, pedra: 1 }); continue }
      add(new T.CylinderGeometry(c.r, c.r * 0.86, 1.1, 32), new T.MeshStandardMaterial({ color: cor, roughness: 0.25 }), 0, -0.56, 0, g)
      add(new T.TorusGeometry(c.r - 0.15, 0.24, 10, 32).rotateX(Math.PI / 2), liso('#ffffff'), 0, -0.06, 0, g); add(new T.CylinderGeometry(c.r * 0.5, c.r * 0.5, 0.06, 24), liso('#ffffff'), 0, 0.01, 0, g)
      moveis.push({ c, g, disco: 1 }); continue
    }
    if (c.trilha) {   // caminho secreto: apagado até alguém provar
      const g = grupo(c.x, c.y0, (c.s0 + c.s1) / 2); add(new RoundedBoxGeometry(c.w - 0.1, 0.7, c.w - 0.1, 3, 0.25), liso('#5b3fc0'), 0, -0.42, 0, g)
      const topoM = add(new RoundedBoxGeometry(c.w - 0.5, 0.14, c.w - 0.5, 2, 0.06), tilNovo, 0, -0.02, 0, g); topoM.castShadow = false; biscs.push({ c, g, topoM }); continue
    }
    if (c.some !== undefined) {
      const g = grupo(c.x, c.y0, (c.s0 + c.s1) / 2), l = c.w
      add(new RoundedBoxGeometry(l, 0.8, l, 3, 0.25), liso(F.tema === 'doceria' ? '#e3a562' : CORES[c.cor]), 0, -0.4, 0, g); add(new RoundedBoxGeometry(l - 0.7, 0.12, l - 0.7, 2, 0.06), liso(F.tema === 'doceria' ? CORES[c.cor] : '#ffffff'), 0, 0.0, 0, g).castShadow = false
      biscs.push({ c, g }); continue
    }
    const d = c.s1 - c.s0, dy = c.y1 - c.y0, comp = Math.hypot(d, dy)
    let m
    if (c.tronco) {
      const troncoMapa = repete(listra(CORES.laranja, '#fff3dc'), 3, 5); troncoMapas.push([troncoMapa, c])
      m = add(new T.CylinderGeometry(1, 1, d, 28).rotateX(Math.PI / 2).scale(2.3, 1, 1), new T.MeshStandardMaterial({ map: troncoMapa, roughness: 0.55 }), 0, c.y0 - 0.96, (c.s0 + c.s1) / 2)
    } else {
      const setas = c.leva || c.escorrega || c.turbo, map = repete(c.turbo ? seta('#ff9a1f') : setas ? seta(CORES[c.cor]) : c.onda ? pinta(CORES[c.cor]) : estampa(CORES[c.cor], nEst++ % 3, F.tema), c.w / (setas || c.onda ? 4 : 5), comp / (setas || c.onda ? 4 : 5) * (c.leva < 0 ? -1 : 1)); if (c.leva || c.turbo) troncoMapas.push([map, c])
      const topo = new T.MeshStandardMaterial({ map, roughness: c.escorrega ? 0.12 : 0.65, ...(c.turbo ? { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.75 } : {}) }), lado = liso(CORES[c.cor], { roughness: 0.55 })
      m = add(new RoundedBoxGeometry(c.w, 1.6, comp + (dy ? 0.6 : 0), 4, 0.35), [lado, lado, topo, lado, lado, lado], c.x, (c.y0 + c.y1) / 2 - 0.8 * (d / comp), (c.s0 + c.s1) / 2)
      m.rotation.x = Math.atan2(dy, d)
      // fatia de bolo: creme no meio e massa embaixo
      add(new RoundedBoxGeometry(c.w + 0.25, 0.5, comp + 0.25, 3, 0.24), liso('#fffaf2'), 0, -0.85, 0, m); add(new RoundedBoxGeometry(c.w - 0.5, 1.1, comp - 0.5, 3, 0.35), liso(F.tema === 'doceria' ? '#c98352' : CORES[c.cor]), 0, -1.45, 0, m)
      // borda gordinha mostra até onde dá pra pisar
      const claro = '#' + new T.Color(CORES[c.cor]).lerp(new T.Color('#ffffff'), 0.72).getHexString()
      if (!c.leva) for (const l of [-1, 1]) add(new T.CapsuleGeometry(0.3, Math.max(0.1, comp - 0.5), 6, 12).rotateX(Math.PI / 2), liso(claro), l * (c.w / 2 - 0.08), 0.62, 0, m)
      if (d > 9 && !c.leva && !c.escorrega) { const f = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), setaMat); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.812, comp / 2 - 3); m.add(f) }
      if (c.pe) { const cor = '#' + new T.Color(CORES[c.cor]).multiplyScalar(0.72).getHexString(); add(new RoundedBoxGeometry(c.w - 0.3, c.pe - 1.6, comp - 0.3, 2, 0.2), liso(cor), 0, -c.pe / 2, 0, m); for (let k = 0; k < 5; k++) add(new RoundedBoxGeometry(1.5, 0.45, 0.2, 2, 0.08), liso('#ffffff'), (k - 2) * 2.6, -c.pe / 2 + (k % 2 ? 0.8 : -0.6), -comp / 2 + 0.1, m) }
      if (c.beira) for (const l of [-1, 1]) add(new T.CapsuleGeometry(0.4, comp - 0.8, 4, 10).rotateX(Math.PI / 2), liso('#ffffff'), l * (c.w / 2 - 0.1), 0.95, 0, m)
    }
    vivo(m); if (c.balanca) { const cor = CORES[c.cor]; for (const l of [-1, 1]) { const q = add(new T.CapsuleGeometry(0.75, comp - 1.6, 8, 18).rotateX(Math.PI / 2), liso(l > 0 ? '#ffffff' : PERIGO), l * (c.w / 2 + 0.15), -0.35, 0, m); q.castShadow = false } add(new RoundedBoxGeometry(1.1, 0.06, comp - 1.5, 2, 0.03), liso('#ffffff'), 0, 0.8, 0, m).castShadow = false }
    if (c.onda || c.balanca) moveis.push({ c, g: m, y: m.position.y }); else { cena.updateMatrixWorld(true); for (const f of [...m.children]) cena.attach(f) }   // o que é parado solta da placa pra poder juntar
  }
  pilares()
  const grupoPista = cena
  // ponto de volta: arco inflável com bandeirinhas; acende quando você passa
  const arcos0 = []
  arcosV = F.voltas.slice(1).map(([s, y], i) => {
    const a = arcoVolta(F, s, y), R = a.raio
    const g = grupo(a.x, y, a.s), cor = LISTA[(i * 2 + 1) % 6], luz = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, emissive: '#ffd23f', emissiveIntensity: 0 })
    for (let k = 0; k <= 22; k++) { const a = (k / 22) * Math.PI; const m = add(new T.SphereGeometry(0.62, 16, 12), k % 2 ? liso(cor) : luz, Math.cos(a) * R, Math.sin(a) * R * 0.92, 0, g); m.castShadow = k % 2 === 0 }
    for (let k = 1; k < 8; k++) { const x = (k / 8 - 0.5) * R * 1.62; add(new T.ConeGeometry(0.34, 0.8, 3).rotateX(Math.PI), liso(LISTA[k % 6]), x, R * 0.64 - 0.9 * (1 - (x / (R * 0.81)) ** 2), 0, g).castShadow = false }
    arcos0.push([g, s + 0.6]); return { luz, s, i: i + 1 }
  })
  // arcos
  arcos = arcos0
  function arco(s, y, w, chegada) {
    const g = new T.Group(); grupoPista.add(g); arcos.push([g, s]); paisagem.portal(g, s, y, w, F, chegada)
  }
  portao = new T.Group(); cena.add(portao)
  const yf = F.chao.at(-1).y0; arco(PORTAO + 0.7, 0, 16); arco(F.chegada + 0.8, yf, 16, true)
  for (let i = 0; i < 9; i++) add(new RoundedBoxGeometry(1.75, 1.3, 0.35, 3, 0.15), liso(LISTA[i % 6]), (i - 4) * 1.9, 0.75, PORTAO, portao)
  const xadrez = add(new T.PlaneGeometry(19, 2.4).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: repete(tela(64, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#15233f'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32) }), 9, 1.2) }), 0, yf + 0.02, F.chegada + 0.9); xadrez.castShadow = false

  // giradores: pirulito no meio e barras listradas
  const bala = new T.MeshStandardMaterial({ map: repete(listra(tema.bala, '#ffffff'), 2, 7), roughness: 0.3 }), doce = new T.MeshStandardMaterial({ map: repete(listra(tema.bala, '#ffe9f1'), 6, 3), roughness: 0.2 }); gir = F.giradores.map((q) => {
    const g = grupo(q.x, q.y, q.s); add(new T.CylinderGeometry(0.55, 0.75, 1.3, 18), liso('#ffffff'), 0, 0.65, 0, g); add(new T.SphereGeometry(0.95, 20, 14), doce, 0, 1.9, 0, g)
    const b = new T.Group(); g.add(b); for (let i = 0; i < q.n; i++) { const m = add(new T.CapsuleGeometry(0.34, q.l * 2 - 0.6, 6, 14).rotateZ(Math.PI / 2), bala, 0, 0.6, 0, b); m.rotation.y = (i * Math.PI) / q.n } return b
  })
  marM = F.martelos.map((m, i) => {
    for (const l of [-1, 1]) add(new T.CylinderGeometry(0.3, 0.4, m.alto + 5, 12), liso('#ffffff'), l * 8.6, m.y + m.alto / 2 - 2.5, m.s); add(new T.CylinderGeometry(0.35, 0.35, 17.6, 12).rotateZ(Math.PI / 2), liso('#ffffff'), 0, m.y + m.alto, m.s)
    const g = grupo(0, m.y + m.alto, m.s), L = m.alto - 1.4; add(new T.CylinderGeometry(0.2, 0.2, L, 10), liso('#ffd23f'), 0, -L / 2, 0, g)
    add(new T.CylinderGeometry(1.2, 1.2, 1.9, 24).rotateZ(Math.PI / 2), liso(PERIGO, { roughness: 0.3 }), 0, -L, 0, g); for (const l of [-0.5, 0.5]) add(new T.CylinderGeometry(1.23, 1.23, 0.3, 24).rotateZ(Math.PI / 2), liso('#ffffff'), l, -L, 0, g); for (const l of [-1, 1]) add(new T.CylinderGeometry(1.35, 1.35, 0.55, 24).rotateZ(Math.PI / 2), liso('#ffffff'), l * 1.05, -L, 0, g)
    return g
  })
  const mapaBola = tela(256, 128, (g) => { [PERIGO, '#fff', PERIGO, '#fff', PERIGO, '#fff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 43, 0, 43, 128) }) }), matBola = new T.MeshStandardMaterial({ map: mapaBola, roughness: 0.35 }), rosca = F.tema === 'doceria', pedraBola = new T.MeshStandardMaterial({ map: tela(256, 128, (g) => { g.fillStyle = '#6a4258'; g.fillRect(0, 0, 256, 128); g.strokeStyle = PERIGO; g.lineWidth = 9; g.lineJoin = 'round'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 44, 0); g.lineTo(i * 44 + 18, 40); g.lineTo(i * 44 + 4, 80); g.lineTo(i * 44 + 22, 128); g.stroke() } }), roughness: 0.8 }); bol = Array.from({ length: F.bolas.length > 1 ? 14 : 8 }, () => vivo(add(new T.SphereGeometry(1, 24, 16), rosca ? liso('#fff3f7', { roughness: 0.35 }) : F.tema === 'vulcao' ? pedraBola : matBola, 0, -50, 0))); if (rosca) for (const m of bol) for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - (i + 0.5) / 4.5, q = Math.sqrt(1 - y * y); add(new T.CapsuleGeometry(0.06, 0.2, 3, 6).rotateZ(i), liso(LISTA[i % 6]), Math.cos(a) * q, y, Math.sin(a) * q, m).castShadow = false }

  // paredes de portas
  portasM = []; const matPorta = new Map(), larg = LARGURA / PORTAS, rostoPorta = (cor) => tela(256, 320, (g) => { g.fillStyle = cor; g.fillRect(0, 0, 256, 320); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(22, 22, 212, 276); g.fillStyle = '#15233f'; for (const x of [90, 166]) { g.beginPath(); g.ellipse(x, 140, 16, 24, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 5, 131, 6.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,110,145,.7)'; g.beginPath(); g.ellipse(x + (x < 128 ? -30 : 30), 172, 17, 11, 0, 0, 7); g.fill(); g.fillStyle = '#15233f' } g.strokeStyle = '#15233f'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(128, 172, 30, 0.35, Math.PI - 0.35); g.stroke() })
  F.paredes.forEach((s, i) => {
    add(new RoundedBoxGeometry(LARGURA + 0.8, 0.9, 1.1, 3, 0.3), liso('#ffffff'), 0, 4.5, s)
    for (let j = 0; j <= PORTAS; j++) add(new T.CylinderGeometry(0.28, 0.28, 4.4, 12), liso('#ffffff'), j * larg - LARGURA / 2, 2.2, s)
    for (let j = 0; j < PORTAS; j++) { const cor = LISTA[(i * 2 + j) % 6], frente = matPorta.get(cor) || new T.MeshStandardMaterial({ map: rostoPorta(cor) }); matPorta.set(cor, frente); const m = add(new RoundedBoxGeometry(larg - 0.6, 4, 0.4, 2, 0.12), [0, 1, 2, 3, 4, 5].map((f) => f > 3 ? frente : liso(cor)), (j + 0.5) * larg - LARGURA / 2, 2.05, s); vivo(m); portasM.push({ m, casa: m.position.clone(), voa: 0 }) }
  })

  // baleias que cospem água atravessado
  const jorro = F.jatos.length && new T.MeshBasicMaterial({ transparent: true, opacity: 0.82, depthWrite: false, map: repete(tela(128, 64, (g) => { g.fillStyle = '#8fe9ff'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#ffffff'; for (const [x, y, w] of [[6, 8, 60], [70, 24, 50], [20, 40, 70], [90, 54, 36]]) { g.beginPath(); g.roundRect(x, y, w, 7, 4); g.fill() } }), 2, 2) })
  jatM = F.jatos.map((j, i) => {
    const g = grupo(j.lado * (j.w / 2 + 3.6), j.y - 0.4, j.s), b = new T.Group(); g.add(b); g.rotation.y = -j.lado * Math.PI / 2
    const cor = i % 2 ? '#8f9bff' : '#4fb4ff'; add(new T.SphereGeometry(2.3, 24, 18).scale(1, 0.86, 1.1), liso(cor), 0, 0.5, 0, b); add(new T.SphereGeometry(2, 20, 14).scale(1, 0.6, 1.05), liso('#eaf6ff'), 0, -0.45, -0.25, b)
    add(new T.TorusGeometry(0.72, 0.26, 10, 22), liso(PERIGO), 0, 0.75, -2.45, b); for (const l of [-1, 1]) { add(new T.SphereGeometry(0.3, 14, 10), liso('#22304f'), l * 1.05, 1.5, -1.95, b); add(new T.SphereGeometry(0.1, 8, 6), liso('#ffffff'), l * 1.05 - 0.06, 1.6, -2.22, b); add(new T.SphereGeometry(0.8, 12, 10).scale(1.1, 0.3, 0.6), liso(cor), l * 0.7, 2.1, 2.7, b) }
    for (let k = 0; k < 6; k++) add(new T.SphereGeometry(1, 12, 6).scale(1, 0.72, 1), liso(k % 2 ? '#ffffff' : cor), 0, -2 - k * 1.05, 0, g).castShadow = false
    const L = j.w + 3.4, a = vivo(add(new T.CylinderGeometry(j.r * 0.78, 0.6, L, 18, 1, true).rotateX(Math.PI / 2).translate(0, 0, L / 2), jorro, 0, 1.15, 0, g)); a.castShadow = a.receiveShadow = false; a.position.set(0, 1.15, 2.4); return { b, a, L }
  })
  // muros de pedra com passagem
  murM = F.muros.map((m) => {
    const y = muroY(F, m), g = grupo(0, y, m.s), L = m.larg + m.a * 2, peda = [-1, 1].map((l) => { const b = vivo(add(new T.BoxGeometry(1, 3.2, 0.9), new T.MeshStandardMaterial({ map: tela(256, 128, (q) => { q.fillStyle = '#5a2f4c'; q.fillRect(0, 0, 256, 128); for (let a = 0; a < 4; a++) for (let b = -1; b < 4; b++) { q.fillStyle = ['#9a6a86', '#8d5f7c', '#a77790'][(a * 2 + b + 3) % 3]; q.beginPath(); q.roundRect(b * 64 + (a % 2) * 32 + 3, a * 32 + 3, 58, 26, 7); q.fill() } }), roughness: 0.85 }), 0, 1.6, 0, g)); return b })
    const faixa = [-1, 1].map(() => vivo(add(new RoundedBoxGeometry(0.4, 3.6, 1.2, 3, 0.15), liso(PERIGO), 0, 1.7, 0, g))); void L; return { peda, faixa }
  })
  // chão quente
  braM = F.brasas.flatMap((b) => Array.from({ length: b.linhas * b.colunas }, (_, k) => { const i = Math.floor(k / b.colunas), j = k % b.colunas, m = vivo(add(new RoundedBoxGeometry(b.lado - 0.35, 0.16, b.lado - 0.35, 2, 0.07), new T.MeshStandardMaterial({ color: '#4a3550', emissive: '#ff3d00', emissiveIntensity: 0, roughness: 0.6 }), b.x + (j - (b.colunas - 1) / 2) * b.lado, b.y - 0.02, b.s0 + (i + 0.5) * b.lado)); m.castShadow = false; return { m, b, i, j } }))
  // gêiseres
  const vapor = F.geiseres.length && new T.MeshBasicMaterial({ color: '#e9fbff', transparent: true, opacity: 0.6, depthWrite: false })
  geiM = F.geiseres.map((q) => { const g = grupo(q.x, q.y, q.s); add(new T.TorusGeometry(q.r, 0.32, 10, 26).rotateX(Math.PI / 2), liso('#e8f3f5'), 0, 0.02, 0, g); const f = vivo(add(new T.CylinderGeometry(q.r * 0.95, q.r * 0.95, 0.06, 26), new T.MeshStandardMaterial({ color: '#2f6f86', emissive: '#7fe8ff', emissiveIntensity: 0 }), 0, 0.03, 0, g)), a = vivo(add(new T.CylinderGeometry(q.r * 1.05, q.r * 0.7, 5.2, 20, 1, true).translate(0, 2.6, 0), vapor, 0, 0, 0, g)); a.castShadow = a.receiveShadow = f.castShadow = false; return { f, a } })
  // faixa no chão mostra por onde a pedra vai passar
  rasM = F.tema !== 'vulcao' ? [] : Array.from({ length: 4 }, () => { const m = vivo(add(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: PERIGO, transparent: true, opacity: 0.38, depthWrite: false }), 0, -50, 0)); m.castShadow = false; return m })
  // rolos de massa
  rolM = F.rolos.map((q) => {
    const g = grupo(q.x, q.y + q.r, q.s), pau = new T.MeshStandardMaterial({ map: repete(listra(PERIGO, '#ffe9f1'), 8, 2), roughness: 0.4 }); add(new T.CapsuleGeometry(q.r, q.l * 2 - 1, 8, 22).rotateZ(Math.PI / 2), pau, 0, 0, 0, g)
    for (const l of [-1, 1]) add(new T.CapsuleGeometry(0.24, 0.9, 6, 12).rotateZ(Math.PI / 2), liso('#fff3e2'), l * (q.l + 0.5), 0, 0, g); return g
  })
  // jujubas no escorregador e rebatedores no espaço
  pinM = F.pinos.map((q, i) => {
    const g = grupo(q.x, pinoY(F, q), q.s), b = new T.Group(); g.add(b); const cor = LISTA[(i * 2) % 6]
    if (F.tema === 'doceria') { add(new T.CylinderGeometry(q.r * 0.82, q.r * 1.05, q.alto, 24), liso(cor, { roughness: 0.25 }), 0, q.alto / 2 - 0.45, 0, b); add(new T.SphereGeometry(q.r * 0.82, 22, 14).scale(1, 0.62, 1), liso(cor, { roughness: 0.25 }), 0, q.alto - 0.5, 0, b); for (let k = 0; k < 14; k++) { const a = k * 2.4, h = (k / 14) * (q.alto - 0.5); add(new T.SphereGeometry(0.075, 6, 5), liso('#ffffff'), Math.cos(a) * q.r * 0.97, h, Math.sin(a) * q.r * 0.97, b).castShadow = false } }
    else { add(new T.CylinderGeometry(q.r * 0.8, q.r, q.alto - 0.3, 26), liso('#ffffff'), 0, (q.alto - 0.3) / 2, 0, b); for (const y of [0.45, 1.25]) add(new T.TorusGeometry(q.r * 0.95, 0.2, 10, 28).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: PERIGO, emissive: PERIGO, emissiveIntensity: 0.55, roughness: 0.3 }), 0, y, 0, b); add(new T.SphereGeometry(q.r * 0.95, 24, 14).scale(1, 0.55, 1), liso(cor), 0, q.alto - 0.45, 0, b) }
    return { g, b, pula: 0 }
  })
  // meteoros: a sombra avisa onde vai cair
  caiu = new Set(); metM = !F.meteoros.length ? [] : Array.from({ length: 9 }, (_, i) => {
    const g = new T.Group(), m = new T.Group(); cena.add(g); g.add(m); add(new T.IcosahedronGeometry(1.05, 1), liso('#7a4fd8', { roughness: 0.8, flatShading: true }), 0, 0, 0, m); add(new T.IcosahedronGeometry(1.25, 1).scale(0.8, 1.9, 0.8), new T.MeshBasicMaterial({ color: '#ff9a3d', transparent: true, opacity: 0.55, depthWrite: false }), 0, 1.4, 0, m).castShadow = false
    const alvo = vivo(add(new T.RingGeometry(0.82, 1, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }), 0, 0.05, 0, g)), chao = vivo(add(new T.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: PERIGO, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0.04, 0, g)); alvo.castShadow = chao.castShadow = false; return { g, m, alvo, chao }
  })
  // prensas: marshmallows gigantes com carinha
  prens = F.prensas.map((q, i) => {
    const g = grupo(q.x, q.y, q.s), b = new T.Group(); g.add(b); add(new RoundedBoxGeometry(q.w, 2.6, q.w, 4, 0.6), liso('#fff8fb'), 0, 1.45, 0, b); add(new RoundedBoxGeometry(q.w + 0.12, 0.75, q.w + 0.12, 3, 0.34), liso(PERIGO, { roughness: 0.3 }), 0, 0.36, 0, b); add(new T.CylinderGeometry(0.4, 0.4, 9, 12), liso('#ffffff'), 0, 6.8, 0, b)
    rosto(b, ['dorme', 'normal', 'brava'][i % 3], 0, 1.75, q.w / 2 + 0.03, 2.5)
    const alvo = add(new T.PlaneGeometry(q.w, q.w).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: PERIGO, transparent: true, opacity: 0, depthWrite: false }), 0, 0.03, 0, g); alvo.castShadow = false; return { b, alvo }
  })
  // ventos: hélice embaixo e risquinhos subindo
  vent = F.ventos.map((q) => {
    const s = (q.s0 + q.s1) / 2, h = [-3.6, 3.6].map((d) => { const g = grupo(q.x, q.y - 1.6, s + d); add(new T.TorusGeometry(3.1, 0.45, 10, 28).rotateX(Math.PI / 2), liso('#ffffff'), 0, 0, 0, g); const p = new T.Group(); g.add(p); for (let i = 0; i < 4; i++) add(new RoundedBoxGeometry(5.6, 0.16, 0.9, 2, 0.07), liso(LISTA[i % 6]), 0, 0, 0, p).rotation.y = (i * Math.PI) / 4; return p })
    const n = 34, m = vivo(new T.InstancedMesh(new T.CapsuleGeometry(0.06, 0.9, 3, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }), n)); m.frustumCulled = false; cena.add(m); return { q, h, m, n, s }
  })
  fundir(cena); aquecer(); velho = -1
  }
  // manda tudo pra placa de vídeo antes da largada, pra não travar quando cada obstáculo aparece
  function aquecer() {
    const volta = []; raiz.traverse((o) => { if (o.isMesh || o.isPoints || o.isGroup) { volta.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false } for (const m of [].concat(o.material || [])) if (m.map) r.initTexture(m.map) })
    r.compile(raiz, cam); r.render(raiz, cam); for (const [o, v, f] of volta) { o.visible = v; o.frustumCulled = f }
  }

  // confete, gotas e poeira
  const N = 420, part = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.22, 0.07), new T.MeshBasicMaterial(), N), ps = Array.from({ length: N }, () => ({ v: 0 })), cor = new T.Color(); let ip = 0; part.frustumCulled = false; raiz.add(part)
  for (let i = 0; i < N; i++) { part.setColorAt(i, cor.set('#fff')); tmp.scale.setScalar(0); tmp.updateMatrix(); part.setMatrixAt(i, tmp.matrix) }
  function estourar(x, y, s, n, cores, forca = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, f = forca * (0.4 + Math.random()); Object.assign(ps[ip], { x, y, z: -s, vx: Math.cos(a) * f * 0.7, vy: f * (0.7 + Math.random() * 0.7), vz: Math.sin(a) * f * 0.7, v: 0.7 + Math.random() * 0.9, g: Math.random() * 6 }); part.setColorAt(ip, cor.set(cores[i % cores.length])); ip = (ip + 1) % N } part.instanceColor.needsUpdate = true }
  const alvo = new T.Mesh(new T.RingGeometry(0.38, 0.58, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false })); raiz.add(alvo)

  let qual = Math.min(devicePixelRatio, leve ? 2 : 1.75), meio = leve, par = 0
  const ajustar = criarQualidade({ max: qual, min: Math.min(qual, leve ? 0.9 : 0.6), mudar: (q) => { qual = q; medir() }, semSaida: () => { meio = true } })
  function medir() { r.setPixelRatio(qual); r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 0.8 ? 74 : 60; cam.updateProjectionMatrix() }
  addEventListener('resize', medir); medir()
  let velho = -1
  const api = {
    cena: raiz, cam, estourar, alvo, LISTA: [], montar,
    atualizar(t, dt, mundo, aberto, foco) {
      paisagem.atualizar(t, foco); ceu.position.copy(cam.position)
      for (const [m, y, f] of sobe) { m.position.y = y + Math.sin(t * 1.1 + f) * 0.35 }
      for (const q of moveis) { if (q.pedra) q.g.position.y = q.c.y + desvio(q.c, t, 'y'); else if (q.disco) q.g.scale.y += (1 - q.g.scale.y) * Math.min(1, dt * 9); else if (q.roda) q.g.rotation.y = q.c.roda * t; else { q.g.position.x = q.c.x + desvio(q.c, t); q.g.position.y = q.y + desvio(q.c, t, 'y'); if (q.c.balanca) q.g.rotation.z = inclina(q.c, t) } }
      for (const [m, c] of troncoMapas) c.leva || c.turbo ? (m.offset.y = (-Math.abs(c.leva || 9) * t / 4) % 1) : (m.offset.x = (c.esteira.a / c.esteira.w) * Math.cos(t * c.esteira.w) / 5)
      for (const { c, g, topoM } of biscs) { if (topoM) { const q = mundo.pisados.get(c.some), falso = mundo.falsas.has(c.some), u = q === undefined ? -1 : t - q; topoM.material = q !== undefined && !falso ? tilBom : tilNovo; g.visible = !(falso && u > 1); g.position.y = c.y0 - (falso && u > 0 ? u * u * 14 : 0) + (!falso && u >= 0 && u < 0.3 ? -Math.sin(u * 10.4) * 0.12 : 0); g.rotation.z = falso && u > 0 ? u * 1.5 : 0; continue }
        const q = mundo.pisados.get(c.some), u = q === undefined ? 99 : t - q; g.visible = u < 1.3 || u > SUMIDO - 0.25; g.position.y = c.y0 - (u > TREME && u < SUMIDO ? (u - TREME) ** 2 * 14 : 0); g.position.x = c.x + (u < TREME ? Math.sin(t * 60) * 0.07 : 0); g.scale.setScalar(u > SUMIDO - 0.25 && u < SUMIDO + 0.2 ? Math.max(0.1, (u - SUMIDO + 0.25) / 0.45) : 1); if (u > SUMIDO - 0.25 && u < SUMIDO + 1) g.position.y = c.y0 }
      prens.forEach((o, i) => { const q = F.prensas[i], h = prensa(q, t); o.b.visible = q.s > foco.s - 1.8;   // as que ficaram pra trás tapariam a câmera
        o.b.position.set(h.treme ? Math.sin(t * 55) * 0.08 : 0, h.h, 0); const a = h.h < 0.3 ? 0.86 : h.cai ? 1.12 : 1; o.b.scale.set(1 / Math.sqrt(a), a, 1 / Math.sqrt(a)); o.alvo.material.opacity = h.treme ? 0.45 : h.cai ? 0.6 : 0.1 })
      for (const v of vent) { v.h.forEach((p, i) => { p.rotation.y = t * (i ? 13 : -13) }); for (let i = 0; i < v.n; i++) { const u = (t * 0.9 + i * 0.37) % 1; tmp.position.set(v.q.x + Math.sin(i * 7.3) * v.q.w * 0.45, v.q.y + u * 13, -(v.s + Math.cos(i * 4.1) * 6.4)); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(Math.sin(u * 3.14)); tmp.updateMatrix(); v.m.setMatrixAt(i, tmp.matrix) } v.m.instanceMatrix.needsUpdate = true }
      jatM.forEach((o, i) => { const j = F.jatos[i], e = jato(j, t); o.b.scale.set(1 + e.enche * 0.2, 1 + e.enche * 0.16 - e.sai * 0.08, 1 + e.enche * 0.1); o.b.position.x = e.enche > 0 ? Math.sin(t * 50) * 0.05 * e.enche : 0; o.a.visible = e.sai > 0.02; o.a.scale.set(0.6 + e.sai * 0.4 + Math.sin(t * 30) * 0.04, 0.6 + e.sai * 0.4, Math.max(0.01, e.sai)); if (e.sai > 0.9 && Math.abs(j.s - foco.s) < 25 && Math.random() < dt * 14) estourar(-j.lado * (j.w / 2 + 0.5), j.y + 0.6, j.s, 2, ['#ffffff', '#9fefff'], 4) })
      if (jatM.length) F.jatos.length && (jatM[0].a.material.map.offset.y = (t * 2.4) % 1)
      murM.forEach((o, i) => { const m = F.muros[i], x = vao(m, t), e = m.larg / 2, l = [x - m.vao / 2 + e, e - x - m.vao / 2]; o.peda.forEach((b, k) => { b.scale.x = Math.max(0.01, l[k]); b.position.x = k ? e - l[1] / 2 : -e + l[0] / 2; b.visible = l[k] > 0.05 && m.s > foco.s - 0.9 }); o.faixa.forEach((b, k) => { b.position.x = x + (k ? 1 : -1) * (m.vao / 2 + 0.2); b.visible = m.s > foco.s - 0.9 }) })
      for (const o of braM) { const e = brasa(o.b, o.i, o.j, t); o.m.material.emissiveIntensity = e.queima ? 1 : e.aviso ? 0.15 + 0.4 * (0.5 + 0.5 * Math.sin(t * 28)) : 0; o.m.material.emissive.set(e.queima ? '#ffb300' : '#ff2a00'); o.m.material.color.set(e.queima ? '#ff9a00' : '#4a3550'); o.m.position.y = o.b.y - 0.02 + (e.queima ? 0.05 : 0) }
      geiM.forEach((o, i) => { const q = F.geiseres[i], e = geiser(q, t); o.f.material.emissiveIntensity = e.sobe ? 1 : e.aviso; o.a.visible = e.sobe > 0.02; o.a.scale.set(1 + Math.sin(t * 34 + i) * 0.05, Math.max(0.01, e.sobe), 1 + Math.cos(t * 31 + i) * 0.05); if (e.sobe > 0.8 && Math.abs(q.s - foco.s) < 25 && Math.random() < dt * 12) estourar(q.x, q.y + 4.6, q.s, 2, ['#ffffff', '#bff4ff'], 4) })
      rolM.forEach((g, i) => { const s = rolo(F.rolos[i], t); g.position.z = -s; g.rotation.x = -(s - F.rolos[i].s) / F.rolos[i].r })
      pinM.forEach((o, i) => { o.g.position.x = pino(F.pinos[i], t); o.pula = Math.max(0, o.pula - dt * 4); const k = Math.sin(o.pula * 9) * o.pula * 0.3; o.b.scale.set(1 + k, 1 - k, 1 + k) })
      if (metM.length) { const l = meteoros(mundo, t); metM.forEach((o, i) => { const q = l[i]; o.g.visible = !!q; if (!q) return; o.g.position.set(q.x, q.y, -q.s); const k = 1 - Math.max(0, q.falta) / AVISO; o.m.visible = q.falta > -0.05; o.m.position.set(0, Math.max(0.6, q.falta * 24 + 0.6), 0); o.chao.scale.setScalar(Math.max(0.05, k * q.r)); o.chao.visible = o.alvo.visible = q.falta > 0; o.alvo.scale.setScalar(q.r); if (q.falta <= 0 && !caiu.has(q.n)) { caiu.add(q.n); if (Math.abs(q.s - foco.s) < 40) estourar(q.x, q.y + 0.4, q.s, 14, ['#ff9a3d', '#ffe14d', '#ffffff'], 7) } }) }
      gir.forEach((b, i) => { b.rotation.y = giro(F.giradores[i], t) }); marM.forEach((g, i) => { g.rotation.z = martelo(F.martelos[i], t).a })
      for (const [g, s] of arcos) g.visible = s > foco.s - 0.4 || s < foco.s - 13   // some enquanto está entre a câmera e o boneco
      for (const a of arcosV) a.luz.emissiveIntensity += ((foco.volta >= a.i ? 0.85 : 0) - a.luz.emissiveIntensity) * Math.min(1, dt * 6)
      const l = bolas(mundo, t); bol.forEach((m, i) => { const b = l[i]; m.visible = !!b; if (b) { m.position.set(b.x, b.y, -b.s); m.rotation.set(b.vx ? 0 : -b.s / b.r, 0, b.vx ? -b.x / b.r : 0); m.scale.setScalar(b.r * Math.min(1, (1 - b.u) * 12, b.u * 12 + 0.1)) } })
      rasM.forEach((m, i) => { const b = l[i], q = F.bolas[0]; m.visible = !!b && b.vs > 0; if (!m.visible) return; const ate = Math.min(q.s1 - 1, b.s + 12), c = Math.max(0.1, ate - b.s); m.position.set(b.x, b.y - b.r + 0.04, -(b.s + c / 2)); m.scale.set(b.r * 1.9, 1, c) })
      portao.position.y += ((aberto ? -2.6 : 0) - portao.position.y) * Math.min(1, dt * 12)
      if (velho !== mundo.semente) { velho = mundo.semente; caiu?.clear(); for (const p of portasM) { p.voa = 0; p.m.visible = true; p.m.position.copy(p.casa); p.m.rotation.set(0, 0, 0) } }
      portasM.forEach((p, i) => { if (!mundo.quebradas.has(i) || p.voa > 1.6) return; if (!p.voa) estourar(p.casa.x, 1.5, -p.casa.z, 16, LISTA, 6); p.voa += dt; p.m.position.z -= dt * 9; p.m.position.y = p.casa.y + p.voa * 6 - p.voa * p.voa * 13; p.m.rotation.x -= dt * 7; p.m.rotation.z += dt * (i % 2 ? 3 : -3); if (p.voa > 1.6) p.m.visible = false })
      let vivas = 0; for (let i = 0; i < N; i++) { const p = ps[i]; if (p.v <= 0) continue; vivas++; p.v -= dt; p.vy -= 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(p.g + t * 7, p.g * 2 + t * 5, 0); tmp.scale.setScalar(p.v > 0 ? Math.min(1, p.v * 3) : 0); tmp.updateMatrix(); part.setMatrixAt(i, tmp.matrix) } if (vivas) part.instanceMatrix.needsUpdate = true; part.visible = vivas > 0
      sol.target.position.set(0, foco.y, -foco.s - 6); sol.position.set(9, foco.y + 34, -foco.s + 12)
    },
    rebater(i) { if (pinM[i]) pinM[i].pula = 1 },
    quicar(s) { const q = moveis.find((m) => m.disco && Math.abs(m.c.s - s) < 3.5); if (q) q.g.scale.y = 0.45 },
    desenhar(dt) {
      if (meio) { r.shadowMap.autoUpdate = false; if (par++ % 2) r.shadowMap.needsUpdate = true } r.render(raiz, cam); ajustar()
    },
  }
  return api
}
