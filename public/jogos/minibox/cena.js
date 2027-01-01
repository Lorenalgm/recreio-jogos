// A loja em 3D: paredes, chão, móveis, rua, luz do dia, chuva e partículas. Não sabe nada das regras.
import * as T from 'three'
import { criarQualidade } from '../qualidade.js'
import { prepararVinil } from '../gincana/boneco.js'
import { CALCADA, COISAS, PRODUTOS, PAREDES, PISOS, TAMANHOS, chaoDe, local, BOLO } from './loja.js'
import { folha, formas, caixote, cestinha, sacola, rodo, balde, carro, Molde, curva } from './produtos.js'
import * as Mv from './moveis.js'
import { construirCidade, pintura } from './cidade.js'
const ALT = 4.75, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mistura = (a, b, k) => a + (b - a) * k
const tela = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return m }
// tudo que é escrito na loja é letra de cartazista: pincel grosso, sombra seca
const PINCEL = 'Cartaz,Impact,sans-serif', TINTAS = [['#e2342c', '#fff6dc'], ['#fff6dc', '#17635f'], ['#fff6dc', '#c02d5a'], ['#e2342c', '#ffffff'], ['#fff6dc', '#6a3fb0'], ['#d9361f', '#ffffff']]
const cabe = (g, t, corpo, fonte, max) => { do g.font = `${corpo}px ${fonte}`; while (g.measureText(t).width > max && (corpo -= 3) > 14); return corpo }
function pintado(g, t, x, y, corpo, cor, sombra, max, gira = 0) { g.save(); g.translate(x, y); g.rotate(gira); g.textAlign = 'center'; g.textBaseline = 'middle'; corpo = cabe(g, t, corpo, PINCEL, max); if (sombra) { g.fillStyle = sombra; for (let i = 7; i > 0; i--) g.fillText(t, i * corpo / 90, i * corpo / 80) } g.fillStyle = cor; g.fillText(t, 0, 0); g.restore() }
// cartaz de preço de mercado: papel amarelo, nome em azul e o preço enorme em vermelho, com os centavos pequenos em cima
function cartaz(nome, preco) {
  return tela(368, 264, (g, w, h) => {
    g.fillStyle = '#ffe62e'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 5; i++) g.fillRect(0, i * 60, w, 26); g.strokeStyle = '#e2231a'; g.lineWidth = 9; g.strokeRect(11, 11, w - 22, h - 22)
    pintado(g, nome, w / 2, 62, 68, '#1746a2', '', w * 0.82, -0.02); g.save(); g.translate(w / 2, 170); g.rotate(-0.03); const n = String(preco), c = (0).toLocaleString($local, { minimumFractionDigits: 2 }).slice(1); g.textBaseline = 'middle'; g.fillStyle = '#e2231a'; g.font = `168px ${PINCEL}`; const a = g.measureText(n).width; g.font = `70px ${PINCEL}`; const b = g.measureText(c).width, x = -(a + b + 52) / 2
    g.fillStyle = '#d98b12'; g.beginPath(); g.arc(x + 20, 2, 25, 0, 7); g.fill(); g.fillStyle = '#ffb917'; g.beginPath(); g.arc(x + 20, 0, 21, 0, 7); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x + 20, 0, 11, 0, 7); g.fill()
    g.fillStyle = '#e2231a'; g.textAlign = 'left'; g.fillText(c, x + 54 + a, -34); g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 62 + a, 12); g.lineTo(x + 52 + a + b, 8); g.stroke(); g.font = `168px ${PINCEL}`; g.fillText(n, x + 52, 4); g.restore()
  })
}

export function criarCena(tela3d) {
  const r = new T.WebGLRenderer({ canvas: tela3d, antialias: true, alpha: true, powerPreference: 'high-performance' }), toque = matchMedia('(pointer:coarse)').matches
  r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; prepararVinil(r)
  const cena = new T.Scene(); cena.fog = new T.Fog('#ffffff', 60, 110); const cam = new T.PerspectiveCamera(22, 1, 10, 160), mapa = folha(), tmp = new T.Object3D(), cor0 = new T.Color()
  const mat = new T.MeshStandardMaterial({ vertexColors: true, map: mapa, roughness: 0.62 }), brilho = new T.MeshPhysicalMaterial({ vertexColors: true, map: mapa, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3 }), dois = new T.MeshStandardMaterial({ vertexColors: true, map: mapa, side: T.DoubleSide, roughness: 0.8 }), dourado = new T.MeshPhysicalMaterial({ vertexColors: true, map: mapa, roughness: 0.2, metalness: 0.35, clearcoat: 1, emissive: '#a86400', emissiveIntensity: 0.22 })
  pintura(mat); pintura(brilho)
  const add = (g, m = mat, pai = cena, sombra = true) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = sombra; pai.add(o); return o }
  const juntar = (p) => { const m = new Molde(); m.p = p; return m.junta() }
  const joga = (g) => { g.removeFromParent(); g.traverse((o) => { if (o.isMesh && !o.userData.fica) o.geometry.dispose() }) }

  /* ---------- miniaturas ---------- */
  const F = formas(), icones = [], retratos = {}; let iconeRodo
  {
    const c = new T.Scene(), k = new T.OrthographicCamera(-0.42, 0.42, 0.42, -0.42, 0.1, 40); c.add(new T.HemisphereLight('#ffffff', '#e8c9a8', 2.4)); const d = new T.DirectionalLight('#ffffff', 2.2); d.position.set(3, 6, 5); c.add(d)
    r.setPixelRatio(1); r.setSize(168, 168, false); r.setClearColor(0, 0); r.shadowMap.enabled = false
    const bater = (geo, ry = 0.42, rx = 0.3, m = brilho) => { const o = new T.Mesh(geo, m); c.add(o); geo.computeBoundingBox(); const b = geo.boundingBox, q = b.getCenter(new T.Vector3()), t = b.getSize(new T.Vector3()).length() * 0.5; k.left = k.bottom = -t; k.right = k.top = t; k.position.set(q.x + Math.sin(ry) * 9, q.y + rx * 9, q.z + Math.cos(ry) * 9); k.lookAt(q); k.updateProjectionMatrix(); r.render(c, k); const s = document.createElement('canvas'); s.width = s.height = 168; s.getContext('2d').drawImage(r.domElement, 0, 0); c.remove(o); return s }
    F.forEach((g) => icones.push(bater(g, 0.3, 0.22))); iconeRodo = bater(rodo().rotateZ(0.6), 0.1, 0.1)
    for (const t in COISAS) if (COISAS[t].preco) {
      const f = Mv.fazer(t), p = [f.g]; if (f.vagas && !['e3', 'e5'].includes(t)) f.vagas.slice(0, 8).forEach(([x, y, z, rx = 0]) => p.push(F[COISAS[t].e].clone().scale(f.esc, f.esc, f.esc).rotateX(rx).translate(x, y, z)))
      if (f.helice) p.push(f.helice.translate(0, 1.6, 0.6)); if (f.luz) p.push(new Molde().bola(0.34, 0, 1.75, 0.5, '#fff0b8').junta()); retratos[t] = bater(juntar(p), 0.42, 0.42, f.ouro ? dourado : brilho)
    }
    const ch = new Molde(); for (const s of [-1, 1]) { const g = new Molde(); g.geo(new T.CapsuleGeometry(0.17, 0.42, 6, 16).rotateX(1.571).scale(1, 0.26, 1), '#4b9be8'); g.geo(new T.CapsuleGeometry(0.15, 0.4, 6, 16).rotateX(1.571).scale(1, 0.26, 1).translate(0, 0.045, 0), '#ffce2e'); g.geo(curva([[-0.16, 0.06, 0.02], [0, 0.2, -0.16], [0.16, 0.06, 0.02]], 0.03, 10, 7), '#4b9be8'); for (const q of g.p) ch.p.push(q.rotateY(s * -0.2).translate(s * 0.24, 0, 0)) }
    const motor = new Molde(); motor.geo(new T.CylinderGeometry(0.3, 0.3, 0.6, 22).rotateZ(1.571), '#ef6a5a'); for (let i = 0; i < 5; i++) motor.geo(new T.CylinderGeometry(0.33, 0.33, 0.04, 22).rotateZ(1.571).translate(-0.24 + i * 0.12, 0, 0), '#d9544a'); motor.geo(new T.CylinderGeometry(0.06, 0.06, 0.3, 10).rotateZ(1.571).translate(0.42, 0, 0), '#c5d3dd'); motor.caixa(0.5, 0.1, 0.5, 0, -0.33, 0, '#5b7fae')
    const band = new Molde(); bandeiras(band, [-1, 0.6, 0], [1, 0.6, 0], 7, 0.3, 0.28); const pl = new Molde(); pl.caixa(1.5, 0.7, 0.12, 0, 0.4, 0, '#ef6a5a', 0.05); pl.caixa(1, 0.14, 0.04, 0, 0.46, 0.06, '#fff4df', 0.02); pl.caixa(0.7, 0.1, 0.04, 0, 0.27, 0.06, '#fff4df', 0.02); for (let i = 0; i < 9; i++) for (const y of [0.1, 0.7]) pl.bola(0.045, -0.68 + i * 0.17, y, 0.07, '#ffe98a', 1, 1, 1, 8)
    const esp = new Molde(); for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) esp.caixa(0.48, 0.1, 0.48, x * 0.5, 0, z * 0.5, (x + z) % 2 ? '#a9d8ee' : '#fff3dc', 0.02); esp.geo(new T.ConeGeometry(0.2, 0.34, 4).rotateZ(-1.571).translate(1.62, 0.2, 0.5), '#ef6a5a'); esp.caixa(0.5, 0.13, 0.13, 1.22, 0.2, 0.5, '#ef6a5a', 0.03)
    for (const [k2, g, a, b] of [['prat', Mv.fazer('e0').g, 0.5, 0.35], ['pressa', ch.junta(), 0.5, 0.7], ['turbo', motor.junta(), 0.5, 0.3], ['band', band.junta(), 0, 0], ['placa', pl.junta(), 0.2, 0.1], ['ajud', caixote(), 0.4, 0.45], ['atend', Mv.fazer('cx0').g, 0.5, 0.45], ['espaco', esp.junta(), 0.6, 0.8]]) retratos[k2] = bater(g, a, b)
    r.shadowMap.enabled = true
  }
  function bandeiras(m, a, b, n, tam, cai) { const C = ['#ff8f7f', '#ffffff', '#7cc9ee', '#ffd23f', '#8fd99a', '#ff9ac0']; let ant = null; for (let i = 0; i <= n; i++) { const u = i / n, p = a.map((v, k) => v + (b[k] - v) * u); p[1] -= Math.sin(u * Math.PI) * cai; if (ant) { const s = new T.Shape([[0, 0], [tam, 0], [tam / 2, -tam * 1.2]].map((q) => new T.Vector2(...q))), g = new T.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }); g.translate(-tam / 2, 0, 0).rotateY(-Math.atan2(p[2] - ant[2], p[0] - ant[0])).translate((p[0] + ant[0]) / 2, (p[1] + ant[1]) / 2, (p[2] + ant[2]) / 2); m.geo(g, C[i % 6]) } ant = p } const pts = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * cai, a[2] + (b[2] - a[2]) * u] }); m.geo(curva(pts, 0.012, 20, 4), '#fff4df') }

  /* ---------- luz ---------- */
  const ceu = new T.HemisphereLight('#ffffff', '#ffd9b0', 2), sol = new T.DirectionalLight('#fff2dc', 2.4), lampada = new T.PointLight('#ffc874', 0, 22, 1.1); cena.add(ceu, sol, sol.target, lampada)
  sol.castShadow = true; sol.shadow.mapSize.setScalar(toque ? 2048 : 3072); Object.assign(sol.shadow.camera, { left: -21, right: 21, top: 18, bottom: -16, near: 1, far: 80 }); sol.shadow.normalBias = 0.045; sol.shadow.bias = -0.0004; sol.shadow.radius = 4
  const bulbo = new T.MeshBasicMaterial({ color: '#fff0c2' })

  /* ---------- a rua e a casa: refeitas quando a loja aumenta ---------- */
  let L = 0, D = 0, tam = -1, fora = null, casa = null, cidade = null, paredeZ, paredeX, piso, grade, noite = 0
  function construir() {
    if (fora) { joga(fora); joga(casa) } casa = new T.Group(); cidade = construirCidade({ L, D, mapa, tela, leve: toque }); fora = cidade.g; cena.add(fora, casa)
    // a casa
    const pl = (g, rg) => { const o = new T.Mesh(g, new T.MeshStandardMaterial({ roughness: rg })); o.receiveShadow = true; casa.add(o); return o }
    paredeZ = pl(new T.PlaneGeometry(L, ALT).translate(L / 2, ALT / 2, 0.002), 0.85); paredeX = pl(new T.PlaneGeometry(D, ALT).rotateY(1.571).translate(0.002, ALT / 2, D / 2), 0.85); piso = pl(new T.PlaneGeometry(L, D).rotateX(-1.571).translate(L / 2, 0.012, D / 2), 0.5)
    const c = new Molde(); c.caixa(L + 0.42, ALT + 0.2, 0.24, L / 2 - 0.05, ALT / 2, -0.125, '#fffaf0', 0.07); c.caixa(0.24, ALT + 0.2, D + 0.12, -0.125, ALT / 2, D / 2 - 0.06, '#fffaf0', 0.07); c.caixa(L + 0.24, 0.16, D + 0.24, L / 2, -0.075, D / 2, '#ffe9d2', 0.04)
    c.caixa(0.12, 0.74, 0.6, 0.07, 1.6, D - 1.2, '#b9c4cc', 0.05); c.cola('perigo', 0.34, 0.34, 0.135, 1.6, D - 1.2, 1.571); c.tubo(0.025, 0.025, 0.9, 0.05, 2.4, D - 1.2, '#b9c4cc', 6)
    const BU = [], corda = (a, b, n) => { const pt = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.12, a[2] + (b[2] - a[2]) * u]; c.geo(curva(Array.from({ length: 9 }, (_, i) => pt(i / 8)), 0.014, 18, 4), '#8f7f9a'); for (let i = 1; i < n; i++) BU.push(pt(i / n)) }
    corda([0.1, ALT - 0.1, 0.3], [0.1, ALT - 0.1, D - 0.1], Math.round(D * 0.8)); corda([0.1, ALT - 0.05, 0.3], [L - 0.1, ALT - 0.05, 0.3], Math.round(L * 0.8)); add(c.junta(), mat, casa)
    const luzes = new T.InstancedMesh(new T.SphereGeometry(0.1, 10, 8), bulbo, BU.length); BU.forEach((p, i) => { tmp.position.set(p[0] + 0.02, p[1] - 0.1, p[2] + 0.02); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); luzes.setMatrixAt(i, tmp.matrix) }); casa.add(luzes)
    const pts = []; for (let x = 0; x <= L; x += 0.5) pts.push(x, 0.02, 0, x, 0.02, D); for (let z = 0; z <= D; z += 0.5) pts.push(0, 0.02, z, L, 0.02, z); grade = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)), new T.LineBasicMaterial({ color: '#6b7fb8', transparent: true, opacity: 0.28 })); grade.visible = false; casa.add(grade)
    lampada.position.set(L / 2, 5, D / 2); sol.target.position.set(L / 2, 0, D / 2)
    gotas(); medir()
  }
  const troca = (m, t) => { m.material.map?.dispose(); m.material.map = t; m.material.needsUpdate = true }
  function pintar(par, pis, dono) {
    const [P, B] = PAREDES[par], [C1, C2] = PISOS[pis], [T1, T2] = TINTAS[par], M = 128, h = Math.round(ALT * M)
    // parede de comércio: tinta lisa passada no rolo e a barra de outra cor embaixo, pra não sujar
    const fundo = (g, w) => { g.fillStyle = P; g.fillRect(0, 0, w, h); for (let i = 0; i < 230; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.055)' : 'rgba(120,50,40,.032)'; g.fillRect((i * 331) % w, (i * 97) % h, 150, 14) } const y = h * 0.7; g.fillStyle = B; g.fillRect(0, y, w, h); g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 40; i++) g.fillRect((i * 283) % w, y + (i * 41) % (h - y), 120, 9); g.fillStyle = T1; g.fillRect(0, y - 13, w, 13); g.fillStyle = '#fff6dc'; g.fillRect(0, y - 19, w, 6); const q = g.createLinearGradient(0, h * 0.86, 0, h); q.addColorStop(0, 'rgba(70,20,60,0)'); q.addColorStop(1, 'rgba(70,20,60,.26)'); g.fillStyle = q; g.fillRect(0, 0, w, h) }
    const canto = (g, x0, x1) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, 'rgba(70,20,60,.26)'); q.addColorStop(1, 'rgba(70,20,60,0)'); g.fillStyle = q; g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), h) }
    // o nome da loja é pintado na própria parede, com um risco embaixo
    troca(paredeZ, tela(L * M, h, (g, w) => { fundo(g, w); canto(g, 0, 120); const x = w * 0.54; pintado(g, dono ? $t`Minibox ${dono}` : $t('Minibox'), x, 92, 172, T1, T2, w * 0.74, -0.012) }))
    troca(paredeX, tela(D * M, h, (g, w) => { fundo(g, w); canto(g, w, w - 120); const x = w * 0.47, y = 172; g.save(); g.translate(x, y); g.rotate(-0.03); g.fillStyle = 'rgba(70,20,60,.22)'; g.fillRect(-168, -76, 352, 164); g.fillStyle = '#fffaf0'; g.fillRect(-176, -84, 352, 164); g.strokeStyle = '#e2342c'; g.lineWidth = 8; g.strokeRect(-164, -72, 328, 140); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-26, -96, 52, 22); g.restore(); pintado(g, $t('Fiado,'), x, y - 38, 78, '#e2342c', '', 290, -0.03); pintado(g, $t('só amanhã'), x, y + 34, 74, '#1b4fa8', '', 296, -0.03) }))
    troca(piso, tela(L * 96, D * 96, (g, w, h) => { const q = 96; for (let x = 0; x < L; x++) for (let y = 0; y < D; y++) { g.fillStyle = (x + y) % 2 ? C2 : C1; g.fillRect(x * q, y * q, q, q); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x * q, y * q, q, 3); g.fillRect(x * q, y * q, 3, q) } for (const [a, b, c, d] of [[0, 0, 0, 80], [0, 0, 80, 0]]) { const s = g.createLinearGradient(a, b, c, d); s.addColorStop(0, 'rgba(90,40,70,.26)'); s.addColorStop(1, 'rgba(90,40,70,0)'); g.fillStyle = s; g.fillRect(0, 0, d ? w : 80, d ? 80 : h) } }))
  }

  /* ---------- móveis e enfeites ---------- */
  const itens = new Map(), porE = new Map(), sombraM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tela(128, 128, (g) => { g.filter = 'blur(9px)'; g.fillStyle = 'rgba(70,30,85,.62)'; g.fillRect(26, 26, 76, 76) }) }), vidro = new T.MeshPhysicalMaterial({ color: '#eaf8ff', transparent: true, opacity: 0.32, roughness: 0.05, clearcoat: 1 }), aguaM = new T.MeshPhysicalMaterial({ color: '#7fd4f5', transparent: true, opacity: 0.42, roughness: 0.05, clearcoat: 1 }), abajur = new T.MeshBasicMaterial({ color: '#fff0b8' })
  const G = Mv.gato()
  function montarCoisa(k) {
    const f = Mv.fazer(k), df = COISAS[k], g = new T.Group(), d = new T.Group(); d.position.z = -df.d / 2; g.add(d); add(f.g, f.ouro ? dourado : mat, d); const o = { k, g, d, f, n: -1, pulo: 0, e: df.e, anim: null }
    if (!df.plano) { const s = new T.Mesh(new T.PlaneGeometry(df.w * 1.6, df.d * 1.6).rotateX(-1.571).translate(0, 0.016, 0), sombraM); s.renderOrder = 1; g.add(s) }
    if (df.e !== undefined) {
      const max = f.vagas.length + (PRODUTOS[df.e].maq ? 4 : 0); o.inst = new T.InstancedMesh(F[df.e], brilho, max); o.inst.userData.fica = 1; o.inst.castShadow = o.inst.receiveShadow = true; o.inst.frustumCulled = false; d.add(o.inst); o.s = new Float32Array(max); o.v = new Float32Array(max); o.chega = new Float32Array(max); for (let i = 0; i < max; i++) porInstancia(o, i, 0)
      if (k === 'e5') { o.inst2 = new T.InstancedMesh(F[BOLO], brilho, f.vagas.length); o.inst2.userData.fica = 1; o.inst2.castShadow = true; o.inst2.frustumCulled = false; o.inst2.count = 0; d.add(o.inst2); o.b = -1 }
      if (f.disco) { const q = new Molde(); q.geo(new T.CylinderGeometry(0.26, 0.26, 0.04, 22), '#6b1f5e'); for (let i = 0; i < 3; i++) q.geo(new T.TorusGeometry(0.09 + i * 0.065, 0.014, 5, 18, 2.4).rotateX(1.571).rotateY(i * 2).translate(0, 0.025, 0), '#a24c93'); o.disco = add(q.junta(), brilho, d); o.disco.position.set(...f.disco) }
      if (f.brasa) { o.brasa = new T.Mesh(new T.PlaneGeometry(0.64, 0.36), new T.MeshBasicMaterial({ color: '#4a2a22' })); o.brasa.position.set(...f.brasa); d.add(o.brasa) }
    }
    if (df.e !== undefined) { // o cartaz fica em pé atrás do produto, preso em duas varetas
      const maq = !!PRODUTOS[df.e].maq, x = maq ? 0.5 : -0.05, y = maq ? 2.02 : df.alt + 0.5, q = new T.Group(), p = new T.Mesh(new T.PlaneGeometry(1.36, 0.98), new T.MeshStandardMaterial({ map: cartaz(PRODUTOS[df.e].nome, PRODUTOS[df.e].preco), roughness: 0.9, side: T.DoubleSide })), m = new Molde()
      for (const s of [-0.4, 0.4]) m.caixa(0.05, maq ? 1.4 : 0.95, 0.04, s, maq ? -0.55 : -0.38, -0.03, '#b98260', 0.01); p.castShadow = true; q.add(p); add(m.junta(), mat, q); q.position.set(x, y, 0.16); q.rotation.set(-0.1, 0, ((df.e * 37) % 5 - 2) * 0.014); d.add(q); o.cartaz = q; o.balanco = 0; o.vb = 0
    }
    if (k === 'gato') { const b = new T.Group(); add(G.corpo, mat, b).userData.fica = 1; const cab = add(G.cab, mat, b), rabo = add(G.rabo, mat, b); cab.userData.fica = rabo.userData.fica = 1; cab.position.set(0.24, 0.23, 0.14); rabo.position.set(-0.26, 0.08, 0); b.position.set(0, 0.12, 0.5); b.scale.setScalar(0.92); d.add(b); o.anim = (t, dt, q) => { b.children[0].scale.y = 1 + Math.sin(t * 1.9) * 0.022; cab.position.y = 0.23 + (q.carinho ? 0.07 : 0); cab.rotation.z = q.carinho ? Math.sin(t * 5) * 0.16 : 0; rabo.rotation.y = Math.sin(t * (q.carinho ? 5 : 0.9)) * 0.22 } }
    if (f.helice) { const h = add(f.helice, mat, d); h.position.set(0, 1.6, 0.6); o.anim = (t, dt, q) => { h.rotation.z += dt * (q.luz ? 2 : 17) } }
    if (k === 'radio') o.anim = (t) => { const b = Math.max(0, Math.sin(t * 12)); d.scale.set(1 + b * 0.02, 1 + b * 0.035, 1) }
    if (f.luz) { const b = new T.Mesh(new T.SphereGeometry(0.33, 20, 14), abajur); b.position.set(0, 1.75, 0.5); d.add(b) }
    if (f.vidro) { const [x, y, z, q] = f.vidro, b = new T.Mesh(new T.SphereGeometry(q, 22, 16), vidro); b.position.set(x, y, z); d.add(b) }
    if (f.agua) { const [x, y, z, w, h, q] = f.agua, b = new T.Mesh(new T.BoxGeometry(w, h, q), aguaM); b.position.set(x, y, z); d.add(b); const px = ['#ff9a3d', '#ff7fa6', '#ffd23f'].map((c, i) => { const p = new Molde(); p.bola(0.1, 0, 0, 0, c, 1.4, 1, 0.55, 12); p.geo(new T.ConeGeometry(0.08, 0.12, 4).rotateZ(-1.571).scale(1, 1, 0.4).translate(-0.17, 0, 0), c); p.bola(0.018, 0.08, 0.025, 0.05, '#2b3a55', 1, 1, 1, 6); const o2 = add(p.junta(), mat, d, false); o2.userData.i = i; return o2 }); o.anim = (t) => { for (const p of px) { const i = p.userData.i, a = t * (0.5 + i * 0.13) + i * 2.1; p.position.set(Math.cos(a) * 0.58, 1.08 + i * 0.15 + Math.sin(t * 1.7 + i) * 0.03, 0.5 + Math.sin(a) * 0.17); p.rotation.y = Math.sin(a) > 0 ? Math.PI : 0 } } }
    return o
  }
  function porInstancia(o, i, s) { const [x, y, z, rx = 0] = o.f.vagas[i % o.f.vagas.length]; tmp.position.set(x, y + (i >= o.f.vagas.length ? 0.2 : 0), z); tmp.rotation.set(rx, ((i * 37) % 7 - 3) * 0.05, 0); tmp.scale.setScalar(Math.max(0.0001, s * o.f.esc)); tmp.updateMatrix(); o.inst.setMatrixAt(i, tmp.matrix) }
  const situar = (o, x, z, r) => { o.g.position.set(x, 0, z); o.g.rotation.y = r * Math.PI / 2; o.x = x; o.z = z; o.r = r; const c = o.f.ficha; if (c) { const [a, b] = local({ x, z, r }, c[0], c[2] - COISAS[o.k].d / 2); o.ficha = { x: a, y: c[1], z: b } } else { const pr = COISAS[o.k].e !== undefined, [a, b] = local({ x, z, r }, 0, pr ? 0.35 : 0); o.ficha = { x: a, y: pr ? COISAS[o.k].alt * 0.42 : COISAS[o.k].alt + 0.35, z: b } } }
  let assinatura = '', movSig = '', bandG = null, letreiroG = null, letSig = '', pronta = false
  // com a melhoria, o nome pintado ganha uma moldura de lâmpadas
  function letreiro(dono) {
    const c = document.createElement('canvas').getContext('2d'), nome = dono ? $t`Minibox ${dono}` : $t('Minibox'); cabe(c, nome, 172, PINCEL, L * 128 * 0.74); const W = c.measureText(nome).width / 128 + 0.6, H = 1.12, l = [], n = Math.round(W / 0.34); for (let i = 0; i <= n; i++) for (const q of [-1, 1]) l.push([-W / 2 + W * i / n, q * H / 2]); for (const q of [-1, 1]) for (let i = 1; i < 4; i++) l.push([q * W / 2, -H / 2 + H * i / 4])
    const g = new T.Group(), b = new T.InstancedMesh(new T.SphereGeometry(0.062, 9, 7), bulbo, l.length); l.forEach(([x, y], i) => { tmp.position.set(x, y, 0.06); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); b.setMatrixAt(i, tmp.matrix) }); g.add(b); g.position.set(L * 0.54, ALT - 92 / 128, 0); return g
  }
  function montar(e, dono) {
    const t = e.tem.espaco || 0, novoTam = t !== tam; if (novoTam) { tam = t;[L, D] = TAMANHOS[t]; construir(); assinatura = '' }
    const a = [e.par, e.pis, dono].join('|'); if (a !== assinatura) { assinatura = a; pintar(e.par, e.pis, dono) }
    const s = JSON.stringify(e.mov); if (s !== movSig) { movSig = s; const vivos = new Set(); for (const [id, k, x, z, r] of e.mov) { vivos.add(id); let o = itens.get(id); if (!o) { o = montarCoisa(k); cena.add(o.g); itens.set(id, o); if (pronta) o.pulo = 1; if (o.e !== undefined) porE.set(o.e, o) } else if (o.x !== x || o.z !== z || o.r !== r) o.pulo = 1; if (mao?.id !== id) situar(o, x, z, r) } for (const [id, o] of itens) if (!vivos.has(id)) { joga(o.g); itens.delete(id); if (porE.get(o.e) === o) porE.delete(o.e) } }
    if (e.tem.band && (!bandG || novoTam)) { if (bandG) joga(bandG); const m = new Molde(), h = ALT - 0.15; bandeiras(m, [0.2, h, D - 0.4], [L * 0.42, h, 0.2], Math.round(L * 1.2), 0.34, 0.75); bandG = add(m.junta(), dois) }
    const ls = [dono, e.tem.placa || 0, t].join('|'); if (ls !== letSig) { letSig = ls; if (letreiroG) joga(letreiroG); letreiroG = null; if (e.tem.placa) cena.add(letreiroG = letreiro(dono)) }
    pronta = true
  }
  const auto = add(carro(), brilho); auto.visible = false
  // arrumando: o que está na mão aparece com o chão verde ou vermelho embaixo
  let mao = null; const base = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-1.571), new T.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false })), seta = new T.Mesh(new T.ShapeGeometry(new T.Shape([[-0.3, 0], [0.3, 0], [0, 0.34]].map((p) => new T.Vector2(...p)))).rotateX(1.571), new T.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false, side: T.DoubleSide })); base.visible = seta.visible = false; base.renderOrder = seta.renderOrder = 2; cena.add(base, seta)
  // põe cada coisa onde a loja diz que ela está
  const conferir = (mov, forca) => { for (const [id, , x, z, r] of mov) { const o = itens.get(id); if (o && mao?.id !== id && (forca || o.x !== x || o.z !== z || o.r !== r)) situar(o, x, z, r) } }
  function segurar(s, ok, alto = 0) {
    if (mao && (!s || mao.s !== (s.id || s.k))) { if (!mao.id) joga(mao.o.g); else mao.o.g.position.y = 0; mao = null }
    base.visible = seta.visible = !!s; if (!s) return
    if (!mao) { if (s.id) { const o = itens.get(s.id); if (!o) return; mao = { s: s.id, id: s.id, o } } else { const o = montarCoisa(s.k); cena.add(o.g); if (o.inst) { for (let i = 0; i < 6; i++) porInstancia(o, i, 1); o.inst.instanceMatrix.needsUpdate = true } mao = { s: s.k, o } } mao.o.pulo = 0.6 }
    situar(mao.o, s.x, s.z, s.r); mao.o.g.position.y = alto; const q = chaoDe(s.k, s.x, s.z, s.r); base.position.set(s.x, 0.03, s.z); base.scale.set(q[2] - q[0], 1, q[3] - q[1]); base.material.color.set(ok ? '#3fbf6a' : '#ef4a4a'); const f = local(s, 0, COISAS[s.k].d / 2 + 0.08); seta.position.set(f[0], 0.035, f[1]); seta.rotation.y = s.r * Math.PI / 2; seta.material.color.copy(base.material.color); seta.visible = COISAS[s.k].e !== undefined || COISAS[s.k].cx !== undefined
  }

  /* ---------- partículas: poeira, moeda, papel, coração ---------- */
  const N = 170, ps = [], bolinha = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), N), ME = 60, moeda = new T.InstancedMesh(new T.CylinderGeometry(0.17, 0.17, 0.05, 16).rotateX(1.571), new T.MeshStandardMaterial({ color: '#ffc21f', metalness: 0.25, roughness: 0.3, emissive: '#c97a00', emissiveIntensity: 0.4 }), ME), ms = []
  for (const [m, n, l] of [[bolinha, N, ps], [moeda, ME, ms]]) { m.frustumCulled = false; for (let i = 0; i < n; i++) { l.push({ v: 0 }); tmp.scale.setScalar(0); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); if (m === bolinha) m.setColorAt(i, cor0.set('#fff')) } cena.add(m) }
  let ip = 0, im = 0
  const solta = (x, y, z, n, cores, f = 3, tam = 0.09, g = 9, vida = 0.7) => { for (let i = 0; i < n; i++) { const p = ps[ip = (ip + 1) % N], a = Math.random() * 6.283, v = f * (0.35 + Math.random() * 0.65); Object.assign(p, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: f * (0.4 + Math.random() * 0.8), v: vida * (0.6 + Math.random() * 0.5), g, r: tam * (0.6 + Math.random() * 0.8) }); p.v0 = p.v; bolinha.setColorAt(ip, cor0.set(cores[i % cores.length])) } bolinha.instanceColor.needsUpdate = true }
  const moedas = (x, y, z, n) => { for (let i = 0; i < n; i++) { const p = ms[im = (im + 1) % ME], a = Math.random() * 6.283, v = 0.6 + Math.random() * 1.9; Object.assign(p, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 4.2 + Math.random() * 3, v: 1.05 + Math.random() * 0.3, w: 9 + Math.random() * 9 }) } }
  // produto jogado de um lugar pro outro, em arco, girando
  const voos = Array.from({ length: 34 }, () => { const m = new T.Mesh(F[0], brilho); m.visible = false; m.castShadow = true; m.frustumCulled = false; cena.add(m); return { m, u: 1 } }); let iv = 0
  const jogar = (e, de, ate, { t = 0.36, alto = 0.7, espera = 0, s = 0.8, pose, fim } = {}) => { const v = voos[iv = (iv + 1) % voos.length]; v.m.geometry = F[e]; v.m.visible = false; Object.assign(v, { de, ate, t, alto, s, pose, fim, u: -espera / t - 0.0001, g: (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 3) }) }
  // repor: cada produto pula até a sua vaga e só aparece nela quando chega, já na posição certa
  function encher(e, de) {
    const o = porE.get(e); if (!o) return; let n = 0
    for (let i = 0; i < o.f.vagas.length; i++) {
      if (o.s[i] >= 0.5 || o.chega[i] > 0) continue
      const [x, y, z, rx = 0] = o.f.vagas[i], [a, b] = local(o, x, z - COISAS[o.k].d / 2), espera = n++ * 0.035, t = 0.34
      o.s[i] = o.v[i] = 0; porInstancia(o, i, 0); o.chega[i] = espera + t
      jogar(e, de, [a, y, b], { espera, t, alto: 0.55, s: o.f.esc, pose: [rx, o.r * Math.PI / 2 + ((i * 37) % 7 - 3) * 0.05] })
    }
    if (n) o.inst.instanceMatrix.needsUpdate = true
  }
  // poças: água da chuva na porta e leite derramado
  const POCAS = ['#8fd8f5', '#ffffff'].map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.05, transparent: true, opacity: c === '#ffffff' ? 0.95 : 0.8 })), pocas = new Map(), pocaG = (() => { const s = new T.Shape(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.283, q = 0.52 + Math.sin(a * 3) * 0.07 + Math.sin(a * 5 + 1) * 0.05; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * 0.86) } return new T.ShapeGeometry(s).rotateX(-1.571) })()
  // a chuva cai só do lado de fora. Perto da câmera ela é baixinha, senão na tela parece que chove dentro da loja
  const GOTA = 700, chuva = new T.InstancedMesh(new T.BoxGeometry(0.018, 0.5, 0.018), new T.MeshBasicMaterial({ color: '#e6f4ff', transparent: true, opacity: 0.7 }), GOTA); let gt = []; chuva.visible = false; chuva.frustumCulled = false; cena.add(chuva)
  function gotas() { gt = Array.from({ length: GOTA }, () => { let x, z; do { x = Math.random() * (L + 26) - 13; z = Math.random() * (D + 16) - 10 } while (x > -0.5 && x < L + 0.4 && z > -0.5 && z < D + 0.5); const alto = Math.min(8, z > D ? 0.4 + (z - D) * 0.75 : 9, x > L ? 0.4 + (x - L) * 1.1 : 9); return [x, Math.random() * alto, z, alto] }) }
  const anel = new T.Mesh(new T.RingGeometry(0.3, 0.42, 30).rotateX(-1.571), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); anel.visible = false; anel.position.y = 0.03; cena.add(anel); let anelT = 1

  /* ---------- câmera ---------- */
  const DIR = new T.Vector3(0.56, 0.86, 1).normalize(), MEIO = new T.Vector3(), alvo = new T.Vector3(), foco = new T.Vector3(5, 0, 5), v3 = new T.Vector3(); let dist = 50, inteira = 50, dAgora = 0, perto = false, treme = 0, soco = 0, borda = [0, 0, 0, 0], ladoA = 0, sobeA = 0, CANTOS = [], arrK = '', arr = null
  // arrumando: a distância e o desvio que põem a loja inteira no meio do pedaço da tela que sobrou
  function noVao() {
    const w = innerWidth, h = innerHeight, k = [w, h, L, D, ...borda].join(); if (k === arrK) return arr; arrK = k; const c = new T.PerspectiveCamera(cam.fov, w / h, 1, 400), [t, r, b, l] = borda, vw = w - l - r, vh = h - t - b; let a = 14, z = 160, cx = 0, cy = 0
    const mede = (d) => { c.position.copy(MEIO).addScaledVector(DIR, d); c.lookAt(MEIO); c.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of CANTOS) { v3.set(...p).project(c); x0 = Math.min(x0, v3.x); x1 = Math.max(x1, v3.x); y0 = Math.min(y0, v3.y); y1 = Math.max(y1, v3.y) } cx = (x0 + x1 + 2) / 4 * w; cy = (2 - y0 - y1) / 4 * h; return (x1 - x0) / 2 * w < vw && (y1 - y0) / 2 * h < vh }
    for (let i = 0; i < 20; i++) { const d = (a + z) / 2; mede(d) ? (z = d) : (a = d) } mede(z); return (arr = [z, cx - l - vw / 2, cy - t - vh / 2])
  }
  function medir() {
    const w = innerWidth, h = innerHeight; cam.aspect = w / h; cam.updateProjectionMatrix(); r.setSize(w, h, false); if (!L) return
    MEIO.set(L / 2, 1.1, D / 2); CANTOS = [[-0.3, 0, 0], [-0.3, ALT, 0], [L, ALT, 0], [L + 0.4, 0, 0], [-0.3, 0, D + 0.5], [L + 0.4, 0, D + 0.5], [0, ALT, D]]
    let a = 14, b = 130; for (let i = 0; i < 22; i++) { const d = (a + b) / 2; cam.position.copy(MEIO).addScaledVector(DIR, d); cam.lookAt(MEIO); cam.updateMatrixWorld(); const todos = CANTOS.every((p) => { v3.set(...p).project(cam); return Math.abs(v3.x) < 0.985 && v3.y < 0.95 && v3.y > -0.93 }); todos ? (b = d) : (a = d) }
    const px = Math.min(w, h) > 520 ? 30 : w > h ? 25 : 33, dp = h / (2 * Math.tan(cam.fov * Math.PI / 360) * px); perto = dp < b; inteira = b; dist = Math.min(inteira, dp); if (!dAgora) { dAgora = dist; alvo.copy(MEIO) }
  }
  addEventListener('resize', medir)
  const ajustar = criarQualidade({ max: Math.min(devicePixelRatio || 1, 2), min: toque ? 1 : 0.8, mudar: (q) => { r.setPixelRatio(q); r.setSize(innerWidth, innerHeight, false) }, semSaida: () => { meio = true } }); let meio = false, par = 0
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); medir()

  /* ---------- luz do dia ---------- */
  //            hora, céu, chão, força, sol, força, posição do sol, fundo alto, fundo baixo, lâmpada
  const HORAS = [[0, '#fff6ea', '#f4c6ae', 1.7, '#ffeccb', 2.9, [-6, 13, 17], '#7cc8f7', '#ffe6cf', 0], [0.3, '#ffffff', '#f2c9b4', 1.72, '#fff3da', 2.95, [5, 19, 15], '#6bbdf5', '#cdeaff', 0], [0.62, '#fff0de', '#f2ae8c', 1.5, '#ffcb8c', 3.1, [17, 12, 12], '#7fb6ee', '#ffe0ba', 0.1], [0.82, '#ffdacc', '#e8a0b4', 1.45, '#ffae78', 2.4, [21, 8, 10], '#9a86dc', '#ffbd9c', 0.7], [1, '#c0c4ff', '#9a7ac4', 1.3, '#a6aeff', 0.9, [14, 14, 10], '#3f468f', '#8f7ac8', 1]]
  const cA = new T.Color(), cB = new T.Color(); let escuro = 0, molha = 0, corFundo = ''
  function hora(u, dt, luzCaiu, toro) {
    escuro += ((luzCaiu ? 1 : 0) - escuro) * Math.min(1, dt * 9); molha += ((toro ? 1 : 0) - molha) * Math.min(1, dt * 1.6)
    let i = 0; while (i < HORAS.length - 2 && u > HORAS[i + 1][0]) i++; const a = HORAS[i], b = HORAS[i + 1], k = lim((u - a[0]) / (b[0] - a[0]), 0, 1), e = 1 - escuro * 0.66, m = 1 - molha * 0.3
    const c = (n, q) => cA.set(a[n]).lerp(cB.set(b[n]), k).lerp(cB.set(q), molha * 0.55 + escuro * 0.3)
    ceu.color.copy(c(1, '#8ea6d8')); ceu.groundColor.copy(c(2, '#6a78a8')); ceu.intensity = mistura(a[3], b[3], k) * m * e; sol.color.copy(c(4, '#a9bde8')); sol.intensity = mistura(a[5], b[5], k) * (1 - molha * 0.6) * (1 - escuro * 0.82); sol.position.set(L / 2 + mistura(a[6][0], b[6][0], k), mistura(a[6][1], b[6][1], k), 6 + mistura(a[6][2], b[6][2], k) - 4)
    const l = Math.max(mistura(a[9], b[9], k), molha * 0.5) * (1 - escuro); lampada.intensity = l * 25; bulbo.color.set('#c9b48e').lerp(cB.set('#ffe28a'), l).multiplyScalar(1 - escuro * 0.6); noite = l
    const f1 = '#' + c(7, '#4d6795').getHexString(), f2 = '#' + c(8, '#8fa5c4').getHexString(); if (f1 + f2 !== corFundo) { corFundo = f1 + f2; document.documentElement.style.setProperty('--ceu1', f1); document.documentElement.style.setProperty('--ceu2', f2) } cena.fog.color.set(f2); cena.fog.near = dAgora + 14; cena.fog.far = dAgora + 42
  }


  const raio = new T.Raycaster(), rato = new T.Vector2(), cxA = new T.Box3(), cxB = new T.Vector3(), plano = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const mirar = (px, py) => { rato.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); raio.setFromCamera(rato, cam) }
  return {
    cena, cam, mat, brilho, icones, iconeRodo, retratos, solta, moedas, jogar, encher, montar, segurar, conferir, acenar() { let i = 0; for (const o of itens.values()) o.pulo = 0.5 + (i++ % 7) * 0.07 }, levar(id, x, z, alto) { const o = itens.get(id); if (o) o.g.position.set(x, alto, z) }, moveis: porE, itens, formas: F, caixa: caixote(), cesta: cestinha(), sacola: sacola(), rodo: rodo(), balde: balde(),
    pulsar(e) { const o = porE.get(e); if (o) o.pulo = 1 }, balancar(e) { const o = porE.get(e); if (o) o.vb += 0.9 }, pulsarId(id) { const o = itens.get(id); if (o) o.pulo = 1 },
    tremer(v) { treme = Math.max(treme, v) }, socar(v) { soco = Math.max(soco, v) },
    marcar(x, z) { anel.position.x = x; anel.position.z = z; anelT = 0 }, vao(...v) { borda = v }, get rotas() { return cidade?.rotas || [] },
    // a coisa que está mesmo embaixo do dedo, pela forma dela
    tocar(px, py) { mirar(px, py); let m = null, md = 1e9; for (const [id, o] of itens) for (const h of raio.intersectObject(o.d, true)) if (h.distance < md) { md = h.distance; m = id } return m },
    chao(px, py) { mirar(px, py); const p = raio.ray.intersectPlane(plano, new T.Vector3()); return p && [p.x, p.z] },
    // o que tem embaixo do dedo: uma coisa, uma poça ou um ponto do chão
    apontar(px, py, lista) {
      mirar(px, py); let m = null, md = 1e9
      for (const o of lista) { cxA.min.set(o.q[0] - 0.05, o.y0 || 0, o.q[1] - 0.05); cxA.max.set(o.q[2] + 0.05, o.alt, o.q[3] + 0.05); if (raio.ray.intersectBox(cxA, cxB)) { const d = cxB.distanceTo(raio.ray.origin); if (d < md) { md = d; m = o } } }
      if (m) return m; const p = raio.ray.intersectPlane(plano, new T.Vector3()); return p && { chao: [p.x, p.z] }
    },
    projetar(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight] },
    atualizar(dt, t, d) {   // d: { u, est, poc, luz, chuva, carinho, eu, arruma }
      hora(d.u, dt, d.luz, d.chuva); grade.visible = !!d.arruma; abajur.color.set('#fff0b8').multiplyScalar(d.luz ? 0.4 : 1)
      for (const o of itens.values()) {
        if (o.pulo > 0) { o.pulo = Math.max(0, o.pulo - dt * 2.4); const k = Math.sin(o.pulo * 15) * o.pulo * 0.13; o.g.scale.set(1 + k, 1 - k * 1.2, 1 + k) } o.anim?.(t, dt, d); if (o.e === undefined) continue
        if (o.pulo > 0.9) o.vb += 0.9; if (o.balanco || o.vb) { const h = Math.min(dt, 0.03); o.vb += (-o.balanco * 160 - o.vb * 5) * h; o.balanco += o.vb * h; if (Math.abs(o.balanco) + Math.abs(o.vb) < 0.002) o.balanco = o.vb = 0; o.cartaz.rotation.x = -0.1 + o.balanco }
        const q = d.est[o.e] || { n: 6, m: 0, t: 0 }, n = Math.min(q.n, o.s.length); let mexeu = false
        for (let i = 0; i < o.s.length; i++) { if (o.chega[i] > 0) { if ((o.chega[i] -= dt) <= 0) { o.chega[i] = 0; o.s[i] = 1; o.v[i] = 1.6; porInstancia(o, i, 1); mexeu = true } continue } const a = i < n ? 1 : 0; if (Math.abs(o.s[i] - a) > 0.004) { if (a && o.s[i] === 0 && i > 0 && o.s[i - 1] < 0.35) continue; const h = Math.min(dt, 0.03); o.v[i] += ((a - o.s[i]) * 420 - o.v[i] * 24) * h; o.s[i] = Math.max(0, o.s[i] + o.v[i] * h); if (!a && o.s[i] < 0.06) { o.s[i] = 0; o.v[i] = 0 } } else if (o.s[i] !== a) { o.s[i] = a; o.v[i] = 0 } else continue; porInstancia(o, i, o.s[i]); mexeu = true }
        if (mexeu) o.inst.instanceMatrix.needsUpdate = true
        if (o.inst2 && o.b !== (q.b || 0)) { o.b = q.b || 0; const L2 = o.f.vagas.length; o.inst2.count = Math.min(o.b, L2); for (let i = 0; i < o.inst2.count; i++) { const [x, y, z] = o.f.vagas[L2 - 1 - i]; tmp.position.set(x, y, z); tmp.rotation.set(0, i * 0.7, 0); tmp.scale.setScalar(0.72); tmp.updateMatrix(); o.inst2.setMatrixAt(i, tmp.matrix) } o.inst2.instanceMatrix.needsUpdate = true }
        const roda = q.m === 1 && !d.luz; if (o.disco) { o.disco.rotation.y += dt * (roda ? 15 : 0); o.d.position.x = roda ? Math.sin(t * 70) * 0.012 : 0 } if (o.brasa) o.brasa.material.color.set(roda ? '#ff9a2e' : q.m === 2 ? '#ffcf5a' : '#4a2a22').multiplyScalar(roda ? 0.88 + Math.sin(t * 9) * 0.12 : 1)
        if (q.m === 3 && Math.random() < dt * 7) solta(o.ficha.x + 0.1, o.ficha.y - 0.8, o.ficha.z, 1, ['#8d85a0', '#b3abbc'], 0.7, 0.2, -1.6, 1.2)
      }
      for (const v of voos) { if (!v.m.visible && v.u < 0) { v.u += dt / v.t; if (v.u >= 0) v.m.visible = true; continue } if (!v.m.visible) continue; v.u += dt / v.t; if (v.u >= 1) { v.m.visible = false; v.u = 1; v.fim?.(); continue } const [a, b] = [v.de, v.ate], u = v.u; v.m.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * v.alto * u * (1 - u), a[2] + (b[2] - a[2]) * u); if (v.pose) v.m.rotation.set(v.pose[0] * u, v.pose[1] + (1 - u) * v.g, 0); else v.m.rotation.set(u * v.g, u * v.g * 0.7, 0); v.m.scale.setScalar(v.s) }
      cidade?.atualizar(dt, t, noite, d.chuva, solta)
      if (d.carro && !auto.visible) auto.position.x = L + 5; auto.visible = !!d.carro; if (auto.visible) { auto.position.x += (L - 1.6 - auto.position.x) * Math.min(1, dt * 4); auto.position.z = D + CALCADA + 0.6 }
      for (const [id, m] of pocas) if (!d.poc.some((q) => q[0] === id)) { cena.remove(m); pocas.delete(id) } for (const [id, x, z, leite] of d.poc) { let m = pocas.get(id); if (!m) { m = new T.Mesh(pocaG, POCAS[leite ? 1 : 0]); m.position.set(x, 0.024, z); m.rotation.y = id; m.scale.setScalar(0.01); m.receiveShadow = true; cena.add(m); pocas.set(id, m) } m.scale.x = m.scale.z += ((d.limpando === id ? 0.15 : 1.15) - m.scale.z) * Math.min(1, dt * (d.limpando === id ? 3 : 6)); m.scale.y = 1 }
      let vivas = 0; ps.forEach((p, i) => { if (p.v <= 0) return; vivas++; p.v -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(0.03, p.y + p.vy * dt); p.z += p.vz * dt; p.vx *= 1 - dt * 2; p.vz *= 1 - dt * 2; tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(Math.max(0, p.v / p.v0) * p.r); tmp.updateMatrix(); bolinha.setMatrixAt(i, tmp.matrix) }); bolinha.visible = vivas > 0; if (vivas) bolinha.instanceMatrix.needsUpdate = true
      vivas = 0; ms.forEach((p, i) => { if (p.v <= 0) return; vivas++; p.v -= dt; p.vy -= 15 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; if (p.y < 0.17 && p.vy < 0) { p.y = 0.17; p.vy *= -0.45 } tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(0, t * p.w, 0); tmp.scale.setScalar(lim(p.v * 5, 0, 1)); tmp.updateMatrix(); moeda.setMatrixAt(i, tmp.matrix) }); moeda.visible = vivas > 0; if (vivas) moeda.instanceMatrix.needsUpdate = true
      chuva.visible = molha > 0.05; if (chuva.visible) { gt.forEach((p, i) => { p[1] -= dt * 15; if (p[1] < 0) p[1] += p[3]; tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, 0, 0.05); tmp.scale.set(1, molha, 1); tmp.updateMatrix(); chuva.setMatrixAt(i, tmp.matrix) }); chuva.instanceMatrix.needsUpdate = true }
      anelT += dt * 2.6; anel.visible = anelT < 1; if (anel.visible) { anel.scale.setScalar(0.6 + anelT * 1.1); anel.material.opacity = (1 - anelT) * 0.9 }
      // câmera: a loja inteira quando cabe; no celular ela chega perto e acompanha. Arrumando, sempre inteira
      if (d.eu) foco.set(d.eu.x, 0, d.eu.z); v3.copy(MEIO); let quer = dist, sobe = 0, vai = 0; if (d.arruma) { [quer, vai, sobe] = noVao(); v3.copy(MEIO) } else if (perto) { const emPe = cam.aspect < 0.8, vx = emPe ? L * 0.42 : L * 0.16, vz = emPe ? D * 0.34 : D * 0.26; v3.x = lim(foco.x, MEIO.x - vx, MEIO.x + vx); v3.z = lim(foco.z + (d.baixo || 0), MEIO.z - vz, MEIO.z + vz + (d.baixo || 0)) } const kc = d.parada ? 0 : 1 - Math.exp(-dt * 3.4); alvo.lerp(v3, kc); dAgora += (quer - dAgora) * kc; sobeA += (sobe - sobeA) * kc; ladoA += (vai - ladoA) * kc; if (Math.abs(sobeA) + Math.abs(ladoA) > 0.5) cam.setViewOffset(innerWidth, innerHeight, ladoA, sobeA, innerWidth, innerHeight); else if (cam.view?.enabled) cam.clearViewOffset()
      soco *= Math.exp(-dt * 8); cam.position.copy(alvo).addScaledVector(DIR, dAgora * (1 - soco * 0.035)); cam.lookAt(alvo); if (treme > 0) { treme = Math.max(0, treme - dt); cam.position.x += (Math.random() - 0.5) * treme * 0.8; cam.position.y += (Math.random() - 0.5) * treme * 0.8 } cam.updateMatrixWorld()
    },
    desenhar() { if (meio) { r.shadowMap.autoUpdate = false; if (par++ % 2) r.shadowMap.needsUpdate = true } r.render(cena, cam); ajustar() },
    info: () => r.info.render,
  }
}
