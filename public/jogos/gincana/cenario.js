// Tudo que aparece além dos bonecos: pista, obstáculos, piscina, céu e confete.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { CHAO, VOLTAS, GIRADORES, MARTELOS, PAREDES, PORTAS, LARGURA, BOLAS, CHEGADA, PORTAO, desvio, giro, martelo, bolas } from './pista.js'
export const CORES = { rosa: '#ff86bd', amarelo: '#ffd23f', azul: '#45bdfb', laranja: '#ff9b45', lilas: '#b58bff', verde: '#4fdc9a' }
const LISTA = Object.values(CORES)
const tela = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return m }
const repete = (m, x, y) => { m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(x, y); return m }
const liso = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o })
const listra = (a, b, n = 1) => tela(64, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 + 96, 64); g.lineTo(i * 64 + 64, 64); g.fill() } })
const seta = (cor) => tela(128, 128, (g) => { g.fillStyle = cor; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 26; g.lineJoin = 'round'; for (const y of [-24, 104]) { g.beginPath(); g.moveTo(-10, y + 58); g.lineTo(64, y + 4); g.lineTo(138, y + 58); g.stroke() } })
const pinta = (cor) => tela(128, 128, (g) => { g.fillStyle = cor; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.4)'; for (const [x, y] of [[32, 32], [96, 96]]) { g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill() } })
const letreiro = (txt, fundo, cor = '#fff') => tela(1024, 200, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, 1024, 200); g.font = '150px "Bagel Fat One",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.lineJoin = 'round'; g.strokeStyle = '#15233f'; g.strokeText(txt, 512, 108); g.fillStyle = cor; g.fillText(txt, 512, 108) })

export function criarCenario(tela3d) {
  const cena = new T.Scene(), leve = matchMedia('(pointer:coarse)').matches
  const r = new T.WebGLRenderer({ canvas: tela3d, antialias: true, powerPreference: 'high-performance' })
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  const cam = new T.PerspectiveCamera(60, 1, 0.1, 700)
  cena.fog = new T.Fog('#ffd9ec', 70, 230)
  cena.add(new T.HemisphereLight('#ffffff', '#ff9fd0', 1.9))
  const sol = new T.DirectionalLight('#fff4dc', 2.3); sol.castShadow = true; sol.shadow.mapSize.set(leve ? 1024 : 2048, leve ? 1024 : 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04
  Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 34, bottom: -16, near: 1, far: 90 }); cena.add(sol, sol.target)
  const add = (geo, mat, x, y, s, pai = cena) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, -s); m.castShadow = m.receiveShadow = true; pai.add(m); return m }
  const grupo = (x, y, s) => { const g = new T.Group(); g.position.set(x, y, -s); cena.add(g); return g }

  // céu e piscina
  const ceu = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;void main(){vec3 c=mix(vec3(1.,.85,.93),vec3(.33,.72,1.),smoothstep(0.,.42,h));gl_FragColor=vec4(c,1.);}' })); cena.add(ceu)
  const agua = repete(tela(256, 256, (g) => { g.fillStyle = '#28cfd8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 7; for (const [x, y, q] of [[60, 60, 34], [190, 90, 46], [90, 190, 44], [210, 215, 26]]) { g.beginPath(); g.ellipse(x, y, q, q * 0.72, 0.4, 0, 7); g.stroke() } }), 60, 60)
  const piscina = add(new T.PlaneGeometry(800, 800).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: agua }), 0, -7, 140); piscina.castShadow = false
  const sobe = []
  for (let i = 0; i < 46; i++) {
    const s = i * 6.6 - 6, lado = i % 2 ? 1 : -1, x = lado * (17 + ((i * 37) % 23)), cor = LISTA[i % 6]
    const m = i % 3 ? add(new T.TorusGeometry(2.6, 1, 10, 22).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ map: repete(listra(cor, '#ffffff'), 8, 2), roughness: 0.5 }), x, -6.6, s) : add(new T.SphereGeometry(2.4, 18, 12), liso(cor), x, -6, s)
    m.castShadow = false; sobe.push([m, m.position.y, i])
  }
  const nuvem = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), 120), tmp = new T.Object3D()
  for (let i = 0; i < 120; i++) { const k = Math.floor(i / 4), lado = k % 2 ? 1 : -1; tmp.position.set(lado * (46 + (k * 29) % 60) + (i % 4) * 7 - 10, 6 + (k * 17) % 34 + (i % 2) * 2.4, -(k * 13 - 20)); const q = 4 + (i * 7) % 4; tmp.scale.set(q * 1.4, q, q); tmp.updateMatrix(); nuvem.setMatrixAt(i, tmp.matrix) } cena.add(nuvem)
  for (let i = 0; i < 26; i++) {   // balões
    const g = grupo((i % 2 ? 1 : -1) * (12 + (i * 13) % 12), 3 + (i * 7) % 9, i * 11.5 + 4), b = add(new T.SphereGeometry(1, 16, 12).scale(1, 1.2, 1), liso(LISTA[i % 6], { roughness: 0.25 }), 0, 0, 0, g); b.castShadow = false
    add(new T.CylinderGeometry(0.02, 0.02, 4, 4), liso('#ffffff'), 0, -3, 0, g).castShadow = false; sobe.push([g, g.position.y, i * 1.7])
  }

  // chão
  const moveis = []; let troncoMapa
  for (const c of CHAO) {
    if (c.k === 'disco') {
      const g = grupo(c.x, c.y, c.s), cor = LISTA[Math.round(c.s) % 6]
      add(new T.CylinderGeometry(c.r, c.r * 0.86, 1.1, 32), new T.MeshStandardMaterial({ color: cor, roughness: 0.25 }), 0, -0.56, 0, g)
      add(new T.TorusGeometry(c.r - 0.15, 0.24, 10, 32).rotateX(Math.PI / 2), liso('#ffffff'), 0, -0.06, 0, g); add(new T.CylinderGeometry(c.r * 0.5, c.r * 0.5, 0.06, 24), liso('#ffffff'), 0, 0.01, 0, g)
      moveis.push({ c, g, disco: 1 }); continue
    }
    const d = c.s1 - c.s0, dy = c.y1 - c.y0, comp = Math.hypot(d, dy)
    let m
    if (c.tronco) {
      troncoMapa = repete(listra(CORES.laranja, '#fff3dc'), 3, 5)
      m = add(new T.CylinderGeometry(1, 1, d, 28).rotateX(Math.PI / 2).scale(2.3, 1, 1), new T.MeshStandardMaterial({ map: troncoMapa, roughness: 0.55 }), 0, c.y0 - 0.96, (c.s0 + c.s1) / 2)
    } else {
      const map = repete((c.onda ? pinta : seta)(CORES[c.cor]), c.w / 4, comp / 4)
      m = add(new RoundedBoxGeometry(c.w, 1.6, comp + (dy ? 0.6 : 0), 4, 0.35), new T.MeshStandardMaterial({ map, roughness: c.escorrega ? 0.12 : 0.65 }), c.x, (c.y0 + c.y1) / 2 - 0.8 * (d / comp), (c.s0 + c.s1) / 2)
      m.rotation.x = Math.atan2(dy, d)
      if (c.escorrega || c.nome) for (const l of [-1, 1]) add(new T.CapsuleGeometry(0.4, comp - 0.8, 4, 10).rotateX(Math.PI / 2), liso('#ffffff'), l * (c.w / 2 - 0.1), 0.95, 0, m)
    }
    if (c.onda) moveis.push({ c, g: m })
  }
  // bandeirinhas de cada volta
  for (const [s, y] of VOLTAS.slice(1)) for (const l of [-1, 1]) { add(new T.CylinderGeometry(0.09, 0.09, 3, 8), liso('#ffffff'), l * 4.6, y + 1.5, s + 0.6); add(new T.ConeGeometry(0.5, 1.2, 3).rotateZ(-l * Math.PI / 2), liso('#ff5fa2'), l * 5.2, y + 2.6, s + 0.6) }
  // arcos
  function arco(s, y, w, txt, cor) {
    for (const l of [-1, 1]) add(new T.CylinderGeometry(0.7, 0.8, 7, 18), new T.MeshStandardMaterial({ map: repete(listra(cor, '#ffffff'), 3, 4) }), l * w / 2, y + 3.5, s)
    add(new RoundedBoxGeometry(w + 2.4, 2.5, 1, 3, 0.35), [0, 1, 2, 3, 4, 5].map((i) => i === 4 || i === 5 ? new T.MeshStandardMaterial({ map: letreiro(txt, cor) }) : liso(cor)), 0, y + 7.4, s)
    for (let i = 0; i < 9; i++) add(new T.SphereGeometry(0.26, 10, 8), new T.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : '#ffe14d' }), (i - 4) * (w / 8.6), y + 8.75, s).castShadow = false
  }
  const portao = new T.Group(); cena.add(portao)
  const inicia = (async () => { try { await document.fonts.load('150px "Bagel Fat One"', 'Largada') } catch {} arco(PORTAO + 0.7, 0, 16, 'Gincana', '#ff5fa2'); arco(CHEGADA + 0.8, 2, 16, 'Chegada', '#7a57d1') })()
  for (let i = 0; i < 9; i++) add(new RoundedBoxGeometry(1.75, 1.3, 0.35, 3, 0.15), liso(LISTA[i % 6]), (i - 4) * 1.9, 0.75, PORTAO, portao)
  const xadrez = add(new T.PlaneGeometry(19, 2.4).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: repete(tela(64, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#15233f'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32) }), 9, 1.2) }), 0, 2.02, CHEGADA + 0.9); xadrez.castShadow = false

  // giradores: pirulito no meio e barras listradas
  const bala = repete(listra('#ff4f7b', '#ffffff'), 2, 7), gir = GIRADORES.map((q) => {
    const g = grupo(q.x, q.y, q.s); add(new T.CylinderGeometry(0.55, 0.75, 1.3, 18), liso('#ffffff'), 0, 0.65, 0, g); add(new T.SphereGeometry(0.95, 20, 14), new T.MeshStandardMaterial({ map: repete(listra('#ff4f7b', '#ffe9f1'), 6, 3), roughness: 0.2 }), 0, 1.9, 0, g)
    const b = new T.Group(); g.add(b); for (let i = 0; i < q.n; i++) { const m = add(new T.CapsuleGeometry(0.34, q.l * 2 - 0.6, 6, 14).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ map: bala, roughness: 0.3 }), 0, 0.6, 0, b); m.rotation.y = (i * Math.PI) / q.n } return b
  })
  const mar = MARTELOS.map((m, i) => {
    for (const l of [-1, 1]) add(new T.CylinderGeometry(0.3, 0.4, m.alto + 5, 12), liso('#ffffff'), l * 8.6, m.y + m.alto / 2 - 2.5, m.s); add(new T.CylinderGeometry(0.35, 0.35, 17.6, 12).rotateZ(Math.PI / 2), liso('#ffffff'), 0, m.y + m.alto, m.s)
    const g = grupo(0, m.y + m.alto, m.s), L = m.alto - 1.4; add(new T.CylinderGeometry(0.2, 0.2, L, 10), liso('#ffd23f'), 0, -L / 2, 0, g)
    add(new T.CylinderGeometry(1.2, 1.2, 1.9, 24).rotateZ(Math.PI / 2), liso(LISTA[(i * 2) % 6], { roughness: 0.35 }), 0, -L, 0, g); for (const l of [-1, 1]) add(new T.CylinderGeometry(1.35, 1.35, 0.55, 24).rotateZ(Math.PI / 2), liso('#ffffff'), l * 1.05, -L, 0, g)
    return g
  })
  const mapaBola = tela(256, 128, (g) => { ['#ff5fa2', '#fff', '#ffd23f', '#fff', '#45bdfb', '#fff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 43, 0, 43, 128) }) }), bol = Array.from({ length: 7 }, () => add(new T.SphereGeometry(BOLAS.r, 24, 16), new T.MeshStandardMaterial({ map: mapaBola, roughness: 0.35 }), 0, -50, 0))

  // paredes de portas
  const portasM = [], larg = LARGURA / PORTAS, rosto = (cor) => tela(256, 320, (g) => { g.fillStyle = cor; g.fillRect(0, 0, 256, 320); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(22, 22, 212, 276); g.fillStyle = '#15233f'; for (const x of [90, 166]) { g.beginPath(); g.ellipse(x, 140, 13, 21, 0, 0, 7); g.fill() } g.strokeStyle = '#15233f'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(128, 172, 30, 0.35, Math.PI - 0.35); g.stroke() })
  PAREDES.forEach((s, i) => {
    add(new RoundedBoxGeometry(LARGURA + 0.8, 0.9, 1.1, 3, 0.3), liso('#ffffff'), 0, 4.5, s)
    for (let j = 0; j <= PORTAS; j++) add(new T.CylinderGeometry(0.28, 0.28, 4.4, 12), liso('#ffffff'), j * larg - LARGURA / 2, 2.2, s)
    for (let j = 0; j < PORTAS; j++) { const cor = LISTA[(i * 2 + j) % 6], m = add(new RoundedBoxGeometry(larg - 0.6, 4, 0.4, 2, 0.12), [0, 1, 2, 3, 4, 5].map((f) => f > 3 ? new T.MeshStandardMaterial({ map: rosto(cor) }) : liso(cor)), (j + 0.5) * larg - LARGURA / 2, 2.05, s); portasM.push({ m, casa: m.position.clone(), voa: 0 }) }
  })

  // confete, gotas e poeira
  const N = 420, part = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.22, 0.07), new T.MeshBasicMaterial(), N), ps = Array.from({ length: N }, () => ({ v: 0 })), cor = new T.Color(); let ip = 0; part.frustumCulled = false; cena.add(part)
  for (let i = 0; i < N; i++) { part.setColorAt(i, cor.set('#fff')); tmp.scale.setScalar(0); tmp.updateMatrix(); part.setMatrixAt(i, tmp.matrix) }
  function estourar(x, y, s, n, cores, forca = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, f = forca * (0.4 + Math.random()); Object.assign(ps[ip], { x, y, z: -s, vx: Math.cos(a) * f * 0.7, vy: f * (0.7 + Math.random() * 0.7), vz: Math.sin(a) * f * 0.7, v: 0.7 + Math.random() * 0.9, g: Math.random() * 6 }); part.setColorAt(ip, cor.set(cores[i % cores.length])); ip = (ip + 1) % N } part.instanceColor.needsUpdate = true }
  const alvo = new T.Mesh(new T.RingGeometry(0.38, 0.58, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false })); cena.add(alvo)

  let qual = Math.min(devicePixelRatio, leve ? 1.3 : 1.75), soma = 0, quadros = 0
  function medir() { r.setPixelRatio(qual); r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 0.8 ? 74 : 60; cam.updateProjectionMatrix() }
  addEventListener('resize', medir); medir()
  let velho = -1
  return {
    cena, cam, estourar, alvo, LISTA, pronto: inicia,
    atualizar(t, dt, mundo, aberto, foco) {
      agua.offset.set(t * 0.006, t * 0.004); ceu.position.copy(cam.position)
      for (const [m, y, f] of sobe) { m.position.y = y + Math.sin(t * 1.1 + f) * 0.35 }
      for (const q of moveis) q.disco ? q.g.scale.y += (1 - q.g.scale.y) * Math.min(1, dt * 9) : (q.g.position.x = q.c.x + desvio(q.c, t))
      if (troncoMapa) { const e = CHAO.find((c) => c.tronco).esteira; troncoMapa.offset.x = (e.a / e.w) * Math.cos(t * e.w) / 5 }
      gir.forEach((b, i) => { b.rotation.y = giro(GIRADORES[i], t) }); mar.forEach((g, i) => { g.rotation.z = martelo(MARTELOS[i], t).a })
      const l = bolas(mundo, t); bol.forEach((m, i) => { const b = l[i]; m.visible = !!b; if (b) { m.position.set(b.x, b.y, -b.s); m.rotation.x = b.s / BOLAS.r; m.scale.setScalar(Math.min(1, (1 - b.u) * 12, b.u * 12 + 0.1)) } })
      portao.position.y += ((aberto ? -2.6 : 0) - portao.position.y) * Math.min(1, dt * 12)
      if (velho !== mundo.semente) { velho = mundo.semente; for (const p of portasM) { p.voa = 0; p.m.visible = true; p.m.position.copy(p.casa); p.m.rotation.set(0, 0, 0) } }
      portasM.forEach((p, i) => { if (!mundo.quebradas.has(i) || p.voa > 1.6) return; if (!p.voa) estourar(p.casa.x, 1.5, -p.casa.z, 16, LISTA, 6); p.voa += dt; p.m.position.z -= dt * 9; p.m.position.y = p.casa.y + p.voa * 6 - p.voa * p.voa * 13; p.m.rotation.x -= dt * 7; p.m.rotation.z += dt * (i % 2 ? 3 : -3); if (p.voa > 1.6) p.m.visible = false })
      for (let i = 0; i < N; i++) { const p = ps[i]; if (p.v <= 0) continue; p.v -= dt; p.vy -= 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(p.g + t * 7, p.g * 2 + t * 5, 0); tmp.scale.setScalar(p.v > 0 ? Math.min(1, p.v * 3) : 0); tmp.updateMatrix(); part.setMatrixAt(i, tmp.matrix) } part.instanceMatrix.needsUpdate = true
      sol.target.position.set(0, foco.y, -foco.s - 6); sol.position.set(9, foco.y + 34, -foco.s + 12)
    },
    quicar(s) { const q = moveis.find((m) => m.disco && Math.abs(m.c.s - s) < 3.5); if (q) q.g.scale.y = 0.45 },
    desenhar(dt) {
      r.render(cena, cam); soma += dt; quadros++
      if (soma > 1.5) { const f = quadros / soma; soma = quadros = 0; if (f < 42 && qual > 0.65) { qual = Math.max(0.65, qual * 0.82); if (f < 24) r.shadowMap.enabled && (sol.castShadow = false); medir() } }
    },
  }
}
