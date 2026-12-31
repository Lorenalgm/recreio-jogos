// A loja em 3D: paredes, chão, móveis, luz do dia, chuva e partículas. Não sabe nada das regras.
import * as T from 'three'
import { criarQualidade } from '../qualidade.js'
import { prepararVinil } from '../gincana/boneco.js'
import { LARG, FUNDO, MOVEIS, CAIXAS, DEPOSITO, GATO, VENTO, PRODUTOS, MELHORIAS } from './loja.js'
import { folha, formas, caixote, Molde, curva } from './produtos.js'
import * as Mv from './moveis.js'
const ALT = 4.1, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mistura = (a, b, k) => a + (b - a) * k
// parede, barrado, letra, sombra da letra, piso claro, piso escuro
export const TEMAS = [['#ffd651', '#f58bb0', '#e23a30', '#fff6dc', '#fff3dc', '#a9d8ee'], ['#3fbfb0', '#ffd23f', '#fff6dc', '#17635f', '#fff3dc', '#ffc9a3'], ['#ff94a8', '#2a8f78', '#fff6dc', '#c02d5a', '#fff6e4', '#a8dccb'], ['#7cc4f2', '#e2453b', '#fff6dc', '#2467bb', '#fff3dc', '#ffd98a']]
const tela = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return m }
const PINCEL = 'Knewave,"Bagel Fat One",sans-serif'
function pintado(g, t, x, y, corpo, cor, sombra, max, gira = 0) { g.save(); g.translate(x, y); g.rotate(gira); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${corpo}px ${PINCEL}`; while (g.measureText(t).width > max && corpo > 14) g.font = `${corpo -= 3}px ${PINCEL}`; g.fillStyle = sombra; for (let i = 7; i > 0; i--) g.fillText(t, i * corpo / 90, i * corpo / 80); g.fillStyle = cor; g.fillText(t, 0, 0); g.restore() }

// cartaz de preço feito a pincel, colado com fita
function cartaz(g, x, y, nome, preco, gira) { g.save(); g.translate(x, y); g.rotate(gira); g.fillStyle = 'rgba(70,20,60,.22)'; g.fillRect(-72, -56, 152, 122); g.fillStyle = '#ffee5e'; g.fillRect(-76, -62, 152, 122); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-20, -72, 40, 18); g.restore(); pintado(g, nome, x, y - 30, 40, '#1b4fa8', 'rgba(0,0,0,0)', 130, gira); pintado(g, preco, x, y + 22, 66, '#d9261c', 'rgba(0,0,0,0)', 136, gira) }

export function criarCena(tela3d) {
  const r = new T.WebGLRenderer({ canvas: tela3d, antialias: true, alpha: true, powerPreference: 'high-performance' }), toque = matchMedia('(pointer:coarse)').matches
  r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; prepararVinil(r)
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, 10, 140), mapa = folha()
  const mat = new T.MeshStandardMaterial({ vertexColors: true, map: mapa, roughness: 0.62 }), brilho = new T.MeshPhysicalMaterial({ vertexColors: true, map: mapa, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3 })
  const add = (g, m = mat, pai = cena, sombra = true) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = sombra; pai.add(o); return o }

  /* ---------- miniaturas dos produtos e das melhorias ---------- */
  const F = formas(), icones = [], retratos = {}
  {
    const c = new T.Scene(), k = new T.OrthographicCamera(-0.42, 0.42, 0.42, -0.42, 0.1, 40); c.add(new T.HemisphereLight('#ffffff', '#e8c9a8', 2.4)); const d = new T.DirectionalLight('#ffffff', 2.2); d.position.set(3, 6, 5); c.add(d)
    r.setPixelRatio(1); r.setSize(168, 168, false); r.setClearColor(0, 0); r.shadowMap.enabled = false
    const bater = (geo, ry = 0.42, rx = 0.3) => { const o = new T.Mesh(geo, brilho); c.add(o); geo.computeBoundingBox(); const b = geo.boundingBox, m = b.getCenter(new T.Vector3()), t = b.getSize(new T.Vector3()).length() * 0.5; k.left = k.bottom = -t; k.right = k.top = t; k.position.set(m.x + Math.sin(ry) * 9, m.y + rx * 9, m.z + Math.cos(ry) * 9); k.lookAt(m); k.updateProjectionMatrix(); r.render(c, k); const s = document.createElement('canvas'); s.width = s.height = 168; s.getContext('2d').drawImage(r.domElement, 0, 0); c.remove(o); return s }
    F.forEach((g) => icones.push(bater(g, 0.3, 0.22)))
    const v = Mv.ventilador(), ch = new Molde(); for (const s of [-1, 1]) { const g = new Molde(); g.geo(new T.CapsuleGeometry(0.17, 0.42, 6, 16).rotateX(1.571).scale(1, 0.26, 1), '#2467bb'); g.geo(new T.CapsuleGeometry(0.15, 0.4, 6, 16).rotateX(1.571).scale(1, 0.26, 1).translate(0, 0.045, 0), '#ffce2e'); g.geo(curva([[-0.16, 0.06, 0.02], [0, 0.2, -0.16], [0.16, 0.06, 0.02]], 0.03, 10, 7), '#2467bb'); for (const q of g.p) ch.p.push(q.rotateY(s * -0.2).translate(s * 0.24, 0, 0)) }
    const motor = new Molde(); motor.geo(new T.CylinderGeometry(0.3, 0.3, 0.6, 22).rotateZ(1.571), '#e2453b'); for (let i = 0; i < 5; i++) motor.geo(new T.CylinderGeometry(0.33, 0.33, 0.04, 22).rotateZ(1.571).translate(-0.24 + i * 0.12, 0, 0), '#b9342c'); motor.geo(new T.CylinderGeometry(0.06, 0.06, 0.3, 10).rotateZ(1.571).translate(0.42, 0, 0), '#c5d3dd'); motor.caixa(0.5, 0.1, 0.5, 0, -0.33, 0, '#28344c')
    const tinta = new Molde(); tinta.tubo(0.3, 0.3, 0.5, 0, 0.25, 0, '#dbe6ec', 22); tinta.tubo(0.27, 0.27, 0.02, 0, 0.5, 0, '#3fbfb0', 22); tinta.tubo(0.305, 0.305, 0.26, 0, 0.24, 0, '#ffce2e', 22); tinta.caixa(0.32, 0.2, 0.06, 0.16, 0.92, 0.1, '#3fbfb0', 0.02); tinta.p.at(-1).rotateZ(-0.4); tinta.caixa(0.07, 0.36, 0.06, 0.16, 1.18, 0.1, '#a9683c', 0.02); tinta.p.at(-1).rotateZ(-0.4)
    const band = new Molde(); bandeiras(band, [-1, 0.6, 0], [1, 0.6, 0], 7, 0.3, 0.28)
    const pl = new Molde(); pl.caixa(1.5, 0.7, 0.12, 0, 0.4, 0, '#e2312f', 0.05); for (let i = 0; i < 9; i++) for (const y of [0.1, 0.7]) pl.bola(0.045, -0.68 + i * 0.17, y, 0.07, '#ffe98a', 1, 1, 1, 8); pl.cola('acai', 0.9, 0.42, 0, 0.4, 0.065)
    const aj = new Molde(); { const p = caixote(); aj.p.push(p) }
    for (const [k2, g, a, b] of [['vento', v.corpo], ['radio', Mv.radinho(), 0.2, 0.15], ['cx2', Mv.balcao('#7fd0b8'), -0.5, 0.5], ['prat', Mv.FAZ[0]().g, 0.5, 0.35], ['pressa', ch.junta(), 0.5, 0.7], ['turbo', motor.junta(), 0.5, 0.3], ['pint', tinta.junta(), 0.3, 0.3], ['band', band.junta(), 0, 0], ['rede', Mv.rede(), 0.35, 0.3], ['placa', pl.junta(), 0.2, 0.1], ['ajud', aj.junta(), 0.4, 0.45]]) retratos[k2] = bater(g, a, b)
    for (const k2 in MELHORIAS) if ('prod' in MELHORIAS[k2]) retratos[k2] = [3, 5].includes(MELHORIAS[k2].prod) ? bater(Mv.FAZ[MELHORIAS[k2].prod]().g, 0.45, 0.35) : icones[MELHORIAS[k2].prod]
    r.shadowMap.enabled = true
  }
  function bandeiras(m, a, b, n, tam, cai) { const C = ['#e2453b', '#ffffff', '#2467bb', '#ffce2e', '#2f9e5b', '#d8416f']; let ant = null; for (let i = 0; i <= n; i++) { const u = i / n, p = a.map((v, k) => v + (b[k] - v) * u); p[1] -= Math.sin(u * Math.PI) * cai; if (ant) { const dx = p[0] - ant[0], dy = p[1] - ant[1], dz = p[2] - ant[2], s = new T.Shape([[0, 0], [tam, 0], [tam, -tam * 1.25], [tam / 2, -tam * 0.92], [0, -tam * 1.25]].map((q) => new T.Vector2(...q))), g = new T.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }); g.translate(-tam / 2, 0, 0).rotateY(-Math.atan2(dz, dx)).translate((p[0] + ant[0]) / 2, (p[1] + ant[1]) / 2, (p[2] + ant[2]) / 2); m.geo(g, C[i % 6]); void dy } ant = p } const pts = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * cai, a[2] + (b[2] - a[2]) * u] }); m.geo(curva(pts, 0.012, 20, 4), '#fff4df') }

  /* ---------- luz ---------- */
  const ceu = new T.HemisphereLight('#ffffff', '#ffd9b0', 2), sol = new T.DirectionalLight('#fff2dc', 2.4), lampada = new T.PointLight('#ffc874', 0, 22, 1.1); lampada.position.set(7.5, 5.4, 5.6); cena.add(ceu, sol, sol.target, lampada)
  sol.castShadow = true; sol.shadow.mapSize.setScalar(toque ? 1536 : 2048); Object.assign(sol.shadow.camera, { left: -15, right: 14, top: 13, bottom: -12, near: 1, far: 60 }); sol.shadow.normalBias = 0.045; sol.shadow.bias = -0.0004; sol.shadow.radius = 4; sol.target.position.set(6.5, 0, 6)

  /* ---------- o que não muda: rua, calçada, base, árvores ---------- */
  {
    const m = new Molde(); m.caixa(29.6, 0.9, 22.4, 4.8, -0.82, 6.4, '#1c3a78', 0.35); m.caixa(20.9, 0.5, 5.4, 8.85, -0.31, -1.75, '#6cc070', 0.08); m.caixa(1.5, 0.5, 12, -0.85, -0.311, 5.4, '#6cc070', 0.08); m.caixa(0.34, 0.62, 15, -1.65, -0.3, 3.3, '#e8dcc8', 0.08); m.caixa(4, 0.2, 12, 17.3, -0.161, 5.4, '#57b368', 0.08)
    for (let i = 0; i < 34; i++) { const x = (i * 7.31) % 19, z = i % 3 ? -0.7 - (i * 1.37) % 3 : 1 + (i * 2.3) % 8, fx = i % 3 ? x : i % 2 ? -0.6 - (i % 5) * 0.16 : 15.9 + (i % 4) * 0.7; m.geo(new T.ConeGeometry(0.05, 0.34, 4).rotateZ(0.3).translate(fx, 0.08, z), '#3f9a55'); m.geo(new T.ConeGeometry(0.05, 0.28, 4).rotateZ(-0.35).translate(fx + 0.08, 0.06, z), '#7fd07c') }
    add(m.junta())
    const chao = tela(2048, 512, (g, w, h) => { // calçada e rua: 25 m por 6,25 m
      const M = w / 25; g.fillStyle = '#e9cfc0'; g.fillRect(0, 0, w, h); for (let x = 0; x < 20; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#e2c4b4' : '#efd8ca'; g.fillRect(x * M * 1.25 + 2, y * M * 1.2 + 2, M * 1.25 - 4, M * 1.2 - 4) }
      g.fillStyle = '#ffce2e'; g.fillRect(0, M * 2.4, w, M * 0.22); g.fillStyle = '#6d7690'; g.fillRect(0, M * 2.62, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(20,30,60,.09)'; g.fillRect((i * 97.3) % w, M * 2.62 + (i * 53.7) % (h - M * 2.62), 5, 3) }
      g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) g.fillRect(i * M * 3 + 30, M * 5, M * 1.5, M * 0.16)
      // a linha do Equador passa bem na porta
      g.fillStyle = '#fff'; g.fillRect(M * 19.9, 0, M * 0.62, h); g.fillStyle = '#ffce2e'; g.fillRect(M * 20.05, 0, M * 0.32, h); g.save(); g.translate(M * 21, M * 4.15); pintado(g, $t('Linha do Equador'), M * 1.7, 0, 44, '#fff', 'rgba(20,30,60,.4)', M * 3.4); g.restore()
      const s = g.createLinearGradient(0, 0, 0, M * 0.9); s.addColorStop(0, 'rgba(60,30,70,.28)'); s.addColorStop(1, 'rgba(60,30,70,0)'); g.fillStyle = s; g.fillRect(M * 5.4, 0, M * 15, M * 0.9)
    })
    const p = new T.Mesh(new T.PlaneGeometry(25.4, 6.25).rotateX(-1.571).translate(6.6, 0, FUNDO + 3.12), new T.MeshStandardMaterial({ map: chao, roughness: 0.9 })); p.receiveShadow = true; cena.add(p)
    const v = new Molde(), por = (g, x, z, ry = 0, s = 1) => { v.p.push(g.scale(s, s, s).rotateY(ry).translate(x, 0, z)) }
    por(Mv.acaizeiro(5.4, 0.5), 1.4, -1.5); por(Mv.acaizeiro(6.5, -0.4), 2.8, -2.4, 1); por(Mv.acaizeiro(4.7, 0.7), 12.6, -1.9, 0.4); por(Mv.acaizeiro(6, 0.35), 14.3, -2.7, 2.2); por(Mv.acaizeiro(4.6, -0.5), -0.9, 0.4, 1.5); por(Mv.mangueira(), 8.2, -2.7, 0.3, 0.95); por(Mv.trapiche(), -1.7, 7.4)
    por(Mv.moto(), 2.4, 14.5, 0.12)
    const placa = new Molde(); placa.tubo(0.05, 0.05, 1.5, 0, 0.75, 0, '#c5d3dd', 8); placa.caixa(0.98, 0.42, 0.07, 0, 1.42, 0, '#2467bb', 0.04); placa.cola('sul', 0.88, 0.33, 0, 1.42, 0.04); por(placa.junta(), 15.9, 12.1, 0.1); por(Mv.garrafoes(), 14.2, 9.5, 0.2); por(Mv.vassouras(), 0.55, 10, 0.4); por(Mv.banquinho(), 9.6, 7.4, 0.3)
    add(juntar(v.p))
  }
  // o rio passa do lado, com o popopô encostado
  const rioM = tela(512, 512, (g, w, h) => { g.fillStyle = '#4f9fc4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = i % 3 ? 'rgba(255,255,255,.2)' : 'rgba(20,70,120,.2)'; g.lineWidth = 5; g.lineCap = 'round'; const x = (i * 181) % w, y = (i * 97) % h, L = 26 + (i * 13) % 50; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 9, x + L, y); g.stroke() } }); rioM.wrapS = rioM.wrapT = T.RepeatWrapping; rioM.repeat.set(1.1, 2.3)
  const rio = new T.Mesh(new T.PlaneGeometry(8, 14.6).rotateX(-1.571).translate(-5.75, -0.34, 3.2), new T.MeshStandardMaterial({ map: rioM, roughness: 0.18 })); rio.receiveShadow = true; cena.add(rio); const popopo = add(Mv.barco()); popopo.position.set(-3.6, -0.2, 3.9); let viagem = 1
  function juntar(p) { const m = new Molde(); m.p = p; return m.junta() }

  /* ---------- paredes e piso: repintam com o tema ---------- */
  const paredeZ = add(new T.PlaneGeometry(LARG, ALT).translate(LARG / 2, ALT / 2, 0.002), new T.MeshStandardMaterial({ roughness: 0.85 }), cena), paredeX = add(new T.PlaneGeometry(FUNDO, ALT).rotateY(1.571).translate(0.002, ALT / 2, FUNDO / 2), new T.MeshStandardMaterial({ roughness: 0.85 }), cena), piso = add(new T.PlaneGeometry(LARG, FUNDO).rotateX(-1.571).translate(LARG / 2, 0.004, FUNDO / 2), new T.MeshStandardMaterial({ roughness: 0.5 }), cena); paredeZ.castShadow = paredeX.castShadow = piso.castShadow = false
  { const m = new Molde(); m.caixa(LARG + 0.5, ALT + 0.24, 0.24, LARG / 2 - 0.12, ALT / 2, -0.125, '#fff4df', 0.05); m.caixa(0.24, ALT + 0.24, FUNDO + 0.12, -0.125, ALT / 2, FUNDO / 2 - 0.06, '#fff4df', 0.05); m.caixa(LARG + 0.3, 0.16, FUNDO + 0.3, LARG / 2, -0.082, FUNDO / 2, '#e6b8a0', 0.03); m.caixa(0.2, ALT, 0.24, LARG - 0.02, ALT / 2, 0.02, '#fff4df', 0.05)
    // quadro de luz
    m.caixa(0.12, 0.8, 0.62, 0.07, 1.75, 8.9, '#c5d3dd', 0.03); m.cola('perigo', 0.34, 0.34, 0.135, 1.75, 8.9, 1.571); m.tubo(0.025, 0.025, 1.6, 0.05, 3, 8.9, '#c5d3dd', 6); add(m.junta()) }
  const troca = (m, t) => { m.material.map?.dispose(); m.material.map = t; m.material.needsUpdate = true }
  function pintar(tema, dono, donos) {
    const [P, B, L, S, C1, C2] = TEMAS[tema % 4]
    const fundo = (g, w, h) => { g.fillStyle = P; g.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(120,50,40,.035)'; g.fillRect((i * 331) % w, (i * 97) % h, 90, 12) } const y = h * 0.74; g.fillStyle = B; g.fillRect(0, y, w, h); g.fillStyle = '#fff6dc'; g.fillRect(0, y - 9, w, 9); const q = g.createLinearGradient(0, h * 0.86, 0, h); q.addColorStop(0, 'rgba(70,20,60,0)'); q.addColorStop(1, 'rgba(70,20,60,.3)'); g.fillStyle = q; g.fillRect(0, 0, w, h) }
    const canto = (g, x0, x1, h) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, 'rgba(70,20,60,.3)'); q.addColorStop(1, 'rgba(70,20,60,0)'); g.fillStyle = q; g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), h) }
    troca(paredeZ, tela(2048, 560, (g, w, h) => { fundo(g, w, h); canto(g, 0, 130, h); const t = dono ? $t`Minibox ${dono}` : $t('Minibox'); pintado(g, t, w * 0.44, 128, 190, L, S, w * 0.62, -0.012); g.strokeStyle = L; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.2, 236); g.bezierCurveTo(w * 0.36, 214, w * 0.5, 252, w * 0.68, 226); g.stroke(); for (const [x, a, b, r] of [[1.35, $t('Farinha'), '6,00', -0.05], [8.95, $t('Guaraná'), '5,00', 0.04], [11.8, $t('Ovo'), '12,00', -0.03]]) cartaz(g, x / LARG * w, 232, a, b, r); pintado(g, $t('Depósito'), w * 0.937, 170, 62, '#fff6dc', 'rgba(70,20,60,.35)', w * 0.1, 0.03) }))
    troca(paredeX, tela(1448, 560, (g, w, h) => { fundo(g, w, h); canto(g, w, w - 130, h); const x = (z) => w - z / FUNDO * w; g.save(); g.translate(x(6.1), 150); g.rotate(-0.03); g.fillStyle = '#fffaf0'; g.fillRect(-230, -92, 460, 184); g.strokeStyle = '#e2453b'; g.lineWidth = 10; g.strokeRect(-216, -78, 432, 156); g.restore(); pintado(g, $t('Fiado,'), x(6.1), 112, 84, '#e2453b', 'rgba(0,0,0,0)', 380, -0.03); pintado(g, $t('só amanhã'), x(6.1), 192, 84, '#2467bb', 'rgba(0,0,0,0)', 390, -0.03); pintado(g, $t('Tem gelo'), x(3.1), 108, 88, L, S, 330, 0.03); cartaz(g, x(3.5), 262, $t('Pupunha'), '8,00', 0.05); cartaz(g, x(9.9), 200, $t('Vela'), '2,50', -0.05) }))
    troca(piso, tela(1500, 1060, (g, w, h) => {
      const M = 100; for (let x = 0; x < 15; x++) for (let y = 0; y < 11; y++) { g.fillStyle = (x + y) % 2 ? C2 : C1; g.fillRect(x * M, y * M, M, M); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x * M, y * M, M, 3); g.fillRect(x * M, y * M, 3, M) }
      // sombra macia embaixo e em volta dos móveis
      const s = (q, f = 26) => { g.save(); g.shadowColor = 'rgba(60,20,70,.55)'; g.shadowBlur = f; g.fillStyle = 'rgba(60,20,70,.35)'; g.fillRect(q[0] * M + 5, q[1] * M + 5, (q[2] - q[0]) * M - 10, (q[3] - q[1]) * M - 8); g.restore() }
      s([-1, -1, 16, 0], 60); s([-1, -1, 0, 12], 60); for (const m of MOVEIS) if (donos.has(m.e)) s(m.r); s(DEPOSITO.r); s(GATO.r); s(CAIXAS[0].r); if (donos.cx2) s(CAIXAS[1].r)
      // vaga pintada de quem ainda não chegou
      g.lineWidth = 6; g.lineCap = 'round'; for (const m of [...MOVEIS.filter((m) => !donos.has(m.e)), ...(donos.cx2 ? [] : [CAIXAS[1]])]) { g.strokeStyle = 'rgba(36,103,187,.42)'; g.setLineDash([20, 18]); g.strokeRect(m.r[0] * M + 10, m.r[1] * M + 10, (m.r[2] - m.r[0]) * M - 20, (m.r[3] - m.r[1]) * M - 20) } g.setLineDash([])
      const F0 = CAIXAS[0].paga; g.fillStyle = '#ffce2e'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse((F0[0] - i * 0.95) * M, F0[1] * M, 25, 25, 0, 0, 7); g.fill() }
    }))
  }

  /* ---------- móveis ---------- */
  const moveis = new Map(), tmp = new T.Object3D(), CX = ['#e2453b', '#3fbfa0'], cor0 = new T.Color()
  function pulsar(o, v) { o.pulo = v; }
  function porMovel(e) {
    const M = MOVEIS.find((m) => m.e === e), f = Mv.FAZ[e](), g = new T.Group(); g.position.set(M.gira ? 0 : (M.r[0] + M.r[2]) / 2, 0, M.gira ? (M.r[1] + M.r[3]) / 2 : M.r[1]); if (M.gira) g.rotation.y = 1.571; add(f.g, mat, g)
    const max = f.vagas.length + (PRODUTOS[e].maq ? 4 : 0), inst = new T.InstancedMesh(F[e], brilho, max); inst.castShadow = true; inst.receiveShadow = true; inst.frustumCulled = false; g.add(inst)
    const o = { g, inst, M, vagas: f.vagas, esc: f.esc, n: -1, s: new Float32Array(max), pulo: 0, disco: null, brasa: null, ficha: f.ficha ? new T.Vector3(...f.ficha).applyEuler(g.rotation).add(g.position) : new T.Vector3((M.r[0] + M.r[2]) / 2, M.alt + 0.35, (M.r[1] + M.r[3]) / 2) }
    if (f.disco) { const d = new Molde(); d.geo(new T.CylinderGeometry(0.28, 0.28, 0.04, 22), '#6b1f5e'); for (let i = 0; i < 3; i++) d.geo(new T.TorusGeometry(0.1 + i * 0.07, 0.014, 5, 18, 2.4).rotateX(1.571).rotateY(i * 2).translate(0, 0.025, 0), '#a24c93'); o.disco = add(d.junta(), brilho, g); o.disco.position.set(...f.disco) }
    if (f.brasa) { o.brasa = new T.Mesh(new T.PlaneGeometry(0.7, 0.36), new T.MeshBasicMaterial({ color: '#4a2a22' })); o.brasa.position.set(...f.brasa); g.add(o.brasa) }
    cena.add(g); moveis.set(e, o); return o
  }
  function porInstancia(o, i, s) { const [x, y, z, rx = 0] = o.vagas[i % o.vagas.length]; tmp.position.set(x, y + (i >= o.vagas.length ? 0.22 : 0), z); tmp.rotation.set(rx, ((i * 37) % 7 - 3) * 0.05, 0); tmp.scale.setScalar(Math.max(0.0001, s * o.esc)); tmp.updateMatrix(); o.inst.setMatrixAt(i, tmp.matrix) }
  const extra = {}, ganha = (k, f) => { if (!extra[k]) extra[k] = f() }
  add(Mv.deposito()).position.set(14.05, 0, 0.05); add(Mv.sacas()).position.set(0.95, 0, 0.1)
  const cx1 = add(Mv.balcao(CX[0])); cx1.position.set(12.4, 0, 7.75)
  const bichano = new T.Group(), G = Mv.gato(); add(G.corpo, mat, bichano); const cab = add(G.cab, mat, bichano), rabo = add(G.rabo, mat, bichano); cab.position.set(0.27, 0.25, 0.16); rabo.position.set(-0.3, 0.08, 0); bichano.position.set(0.98, 0.76, 0.5); bichano.rotation.y = 0.5; cena.add(bichano)
  // fio de lâmpadas
  const bulbo = new T.MeshBasicMaterial({ color: '#fff0c2' }), fio = new Molde(), BU = [], corda = (a, b, n) => { const pt = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.55, a[2] + (b[2] - a[2]) * u]; fio.geo(curva(Array.from({ length: 9 }, (_, i) => pt(i / 8)), 0.014, 18, 4), '#28344c'); for (let i = 1; i < n; i++) BU.push(pt(i / n)) }
  corda([0.1, 4, 0.3], [0.1, 4, 10.4], 8); corda([0.1, 4.05, 0.3], [14.9, 4.05, 0.3], 11); add(fio.junta(), mat, cena, false); const luzes = new T.InstancedMesh(new T.SphereGeometry(0.1, 10, 8), bulbo, BU.length); BU.forEach((p, i) => { tmp.position.set(p[0] + 0.02, p[1] - 0.1, p[2] + 0.02); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); luzes.setMatrixAt(i, tmp.matrix) }); cena.add(luzes)

  let assinatura = '', helice = null, som = null, letreiro = null
  function montar(tem, abertos, dono) {
    const s = new Set(abertos); s.cx2 = tem.cx2 > 0; const a = [abertos, tem.pint || 0, s.cx2, dono].join('|'); if (a !== assinatura) { assinatura = a; pintar(tem.pint || 0, dono, s) }
    for (const e of abertos) if (!moveis.has(e)) { const o = porMovel(e); if (pronta) o.pulo = 1 }
    if (tem.cx2) ganha('cx2', () => { const m = add(Mv.balcao(CX[1])); m.position.set(3.8, 0, 8.05); return m })
    if (tem.vento) ganha('vento', () => { const v = Mv.ventilador(), g = new T.Group(); add(v.corpo, mat, g); helice = add(v.helice, mat, g); helice.position.set(0, 1.6, 0.1); g.position.set(VENTO[0], 0, VENTO[1]); g.rotation.y = -1; cena.add(g); return g })
    if (tem.radio) ganha('radio', () => { som = add(Mv.radinho(), brilho); som.position.set(3.5, 2.35, 0.5); som.rotation.y = 0.2; return som })
    if (tem.band) ganha('band', () => { const m = new Molde(); bandeiras(m, [0.2, 3.95, 8.4], [9.2, 3.95, 0.2], 17, 0.36, 0.9); bandeiras(m, [0.2, 3.8, 4.4], [4.6, 3.8, 0.2], 9, 0.36, 0.5); return add(m.junta(), new T.MeshStandardMaterial({ vertexColors: true, map: mapa, side: T.DoubleSide, roughness: 0.8 })) })
    if (tem.rede) ganha('rede', () => { const m = add(Mv.rede()); m.position.set(17.4, 0, 9.2); m.rotation.y = -0.9; const v = [add(Mv.vaso(0)), add(Mv.vaso(1))]; v[0].position.set(-0.7, 0, 10.9); v[1].position.set(15.6, 0, 10.1); return m })
    if (tem.placa) ganha('placa', () => { const g = new T.Group(), t = tela(1024, 256, (c, w, h) => { c.fillStyle = '#e2312f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffce2e'; c.lineWidth = 12; c.strokeRect(20, 20, w - 40, h - 40); pintado(c, $t('Aberto até tarde'), w / 2, h / 2, 128, '#fff6dc', '#8f1a1f', w * 0.86) }), p = new T.Mesh(new T.PlaneGeometry(4.6, 1.15), new T.MeshBasicMaterial({ map: t })); p.position.z = 0.08; const m = new Molde(); m.caixa(4.8, 1.32, 0.14, 0, 0, 0, '#ffce2e', 0.05); for (const x of [-1.8, 1.8]) m.tubo(0.05, 0.05, 1.1, x, -1, 0, '#c5d3dd', 8); add(m.junta(), mat, g); g.add(p); letreiro = p; g.position.set(4.4, ALT + 1.25, 0); cena.add(g); return g })
    pronta = true
  }
  let pronta = false

  /* ---------- partículas: poeira, moeda, papel, coração ---------- */
  const N = 170, ps = [], bolinha = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), N), ME = 60, moeda = new T.InstancedMesh(new T.CylinderGeometry(0.17, 0.17, 0.05, 16).rotateX(1.571), new T.MeshStandardMaterial({ color: '#ffc21f', metalness: 0.25, roughness: 0.3, emissive: '#c97a00', emissiveIntensity: 0.4 }), ME), ms = []
  for (const [m, n, l] of [[bolinha, N, ps], [moeda, ME, ms]]) { m.frustumCulled = false; for (let i = 0; i < n; i++) { l.push({ v: 0 }); tmp.scale.setScalar(0); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); if (m === bolinha) m.setColorAt(i, cor0.set('#fff')) } cena.add(m) }
  let ip = 0, im = 0
  const solta = (x, y, z, n, cores, f = 3, tam = 0.09, g = 9, vida = 0.7) => { for (let i = 0; i < n; i++) { const p = ps[ip = (ip + 1) % N], a = Math.random() * 6.283, v = f * (0.35 + Math.random() * 0.65); Object.assign(p, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: f * (0.4 + Math.random() * 0.8), v: vida * (0.6 + Math.random() * 0.5), g, r: tam * (0.6 + Math.random() * 0.8) }); p.v0 = p.v; bolinha.setColorAt(ip, cor0.set(cores[i % cores.length])) } bolinha.instanceColor.needsUpdate = true }
  const moedas = (x, y, z, n) => { for (let i = 0; i < n; i++) { const p = ms[im = (im + 1) % ME], a = Math.random() * 6.283, v = 0.6 + Math.random() * 1.9; Object.assign(p, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 4.2 + Math.random() * 3, v: 1.05 + Math.random() * 0.3, w: 9 + Math.random() * 9 }) } }
  const POCA = new T.MeshStandardMaterial({ color: '#8fd8f5', roughness: 0.05, transparent: true, opacity: 0.78 }), pocas = new Map(), pocaG = (() => { const s = new T.Shape(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.283, q = 0.52 + Math.sin(a * 3) * 0.07 + Math.sin(a * 5 + 1) * 0.05; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * 0.86) } return new T.ShapeGeometry(s).rotateX(-1.571) })()
  const GOTA = 420, chuva = new T.InstancedMesh(new T.BoxGeometry(0.018, 0.62, 0.018), new T.MeshBasicMaterial({ color: '#dff1ff', transparent: true, opacity: 0.6 }), GOTA), gt = Array.from({ length: GOTA }, () => { let x, z; do { x = Math.random() * 25 - 5.5; z = Math.random() * 20 - 3.6 } while (x > -0.4 && x < LARG + 0.3 && z > -0.4 && z < FUNDO + 0.4); return [x, Math.random() * 8, z] }); chuva.visible = false; chuva.frustumCulled = false; cena.add(chuva)
  const anel = new T.Mesh(new T.RingGeometry(0.3, 0.42, 30).rotateX(-1.571), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); anel.visible = false; anel.position.y = 0.03; cena.add(anel); let anelT = 1

  /* ---------- câmera ---------- */
  const DIR = new T.Vector3(0.56, 0.86, 1).normalize(), MEIO = new T.Vector3(7.1, 0.9, 5.9), alvo = MEIO.clone(), foco = new T.Vector3(7, 0, 7), v3 = new T.Vector3(); let dist = 50, perto = false, treme = 0, soco = 0
  const CANTOS = [[-0.3, 0, 0], [-0.3, ALT, 0], [LARG, ALT, 0], [LARG, 0, 0], [0, 0, 12.6], [LARG, 0, 12.6], [0, ALT, FUNDO]].map((p) => new T.Vector3(...p))
  function medir() {
    const w = innerWidth, h = innerHeight; cam.aspect = w / h; cam.updateProjectionMatrix(); r.setSize(w, h, false);
    let a = 18, b = 130; for (let i = 0; i < 22; i++) { const d = (a + b) / 2; cam.position.copy(MEIO).addScaledVector(DIR, d); cam.lookAt(MEIO); cam.updateMatrixWorld(); const cabe = CANTOS.every((p) => { v3.copy(p).project(cam); return Math.abs(v3.x) < 0.985 && v3.y < 0.93 && v3.y > -0.97 }); cabe ? (b = d) : (a = d) }
    const px = Math.min(w, h) > 520 ? 27 : w > h ? 25 : 33, dp = h / (2 * Math.tan(cam.fov * Math.PI / 360) * px); perto = dp < b; dist = Math.min(b, dp)
  }
  addEventListener('resize', medir)
  const ajustar = criarQualidade({ max: Math.min(devicePixelRatio || 1, 2), min: toque ? 1 : 0.8, mudar: (q) => { r.setPixelRatio(q); r.setSize(innerWidth, innerHeight, false) }, semSaida: () => { meio = true } }); let meio = false, par = 0
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); medir(); alvo.copy(MEIO)

  /* ---------- luz do dia ---------- */
  //            hora, céu, chão, força, sol, força, posição do sol, fundo alto, fundo baixo, lâmpada
  const HORAS = [[0, '#fff4e6', '#ffc9a0', 1.75, '#ffe2b8', 2.5, [-6, 13, 17], '#4aa3ea', '#ffd9a8', 0], [0.3, '#ffffff', '#ffdcc0', 1.95, '#fff6e6', 2.5, [5, 19, 15], '#2e8be0', '#8fd0ff', 0], [0.62, '#ffeeda', '#ffb98c', 1.65, '#ffc784', 2.9, [17, 12, 12], '#4a8fdc', '#ffcf9a', 0.1], [0.82, '#ffcfc4', '#d98aa0', 1.35, '#ff9a5c', 2.6, [21, 7, 9], '#6a5cc0', '#ff9f7c', 0.7], [1, '#a9b0ff', '#7a5aa8', 1.15, '#8f9aff', 0.9, [14, 14, 10], '#1d2560', '#5a4a9e', 1]]
  const cA = new T.Color(), cB = new T.Color(); let escuro = 0, molha = 0, corFundo = ''
  function hora(u, dt, luzCaiu, toro) {
    escuro += ((luzCaiu ? 1 : 0) - escuro) * Math.min(1, dt * 9); molha += ((toro ? 1 : 0) - molha) * Math.min(1, dt * 1.6)
    let i = 0; while (i < HORAS.length - 2 && u > HORAS[i + 1][0]) i++; const a = HORAS[i], b = HORAS[i + 1], k = lim((u - a[0]) / (b[0] - a[0]), 0, 1), e = 1 - escuro * 0.66, m = 1 - molha * 0.3
    const c = (n, q) => cA.set(a[n]).lerp(cB.set(b[n]), k).lerp(cB.set(q), molha * 0.55 + escuro * 0.3)
    ceu.color.copy(c(1, '#8ea6d8')); ceu.groundColor.copy(c(2, '#6a78a8')); ceu.intensity = mistura(a[3], b[3], k) * m * e; sol.color.copy(c(4, '#a9bde8')); sol.intensity = mistura(a[5], b[5], k) * (1 - molha * 0.6) * (1 - escuro * 0.82); sol.position.set(6.5 + mistura(a[6][0], b[6][0], k), mistura(a[6][1], b[6][1], k), 6 + mistura(a[6][2], b[6][2], k) - 4)
    const l = Math.max(mistura(a[9], b[9], k), molha * 0.5) * (1 - escuro); lampada.intensity = l * 42; bulbo.color.set('#c9b48e').lerp(cB.set('#ffe28a'), l).multiplyScalar(1 - escuro * 0.6); if (letreiro) letreiro.material.color.setScalar(0.72 + l * 0.28 - escuro * 0.5)
    const f1 = '#' + c(7, '#4d6795').getHexString(), f2 = '#' + c(8, '#8fa5c4').getHexString(); if (f1 + f2 !== corFundo) { corFundo = f1 + f2; document.documentElement.style.setProperty('--ceu1', f1); document.documentElement.style.setProperty('--ceu2', f2) }
  }

  const raio = new T.Raycaster(), rato = new T.Vector2(), cxA = new T.Box3(), cxB = new T.Vector3(), plano = new T.Plane(new T.Vector3(0, 1, 0), 0), api = {
    cena, cam, mat, brilho, icones, retratos, solta, moedas, montar, moveis, formas: F, caixa: caixote(),
    pulsar(e) { const o = moveis.get(e); if (o) pulsar(o, 1) }, pulsarCaixa(i) { (i ? extra.cx2 : cx1)?.scale.set(1.06, 0.88, 1.06) },
    tremer(v) { treme = Math.max(treme, v) }, socar(v) { soco = Math.max(soco, v) },
    atracar() { viagem = 0 },
    marcar(x, z) { anel.position.x = x; anel.position.z = z; anelT = 0 },
    // o que tem embaixo do dedo: um móvel, uma poça ou um ponto do chão
    apontar(px, py, lista) {
      rato.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); raio.setFromCamera(rato, cam); let m = null, md = 1e9
      for (const o of lista) { cxA.min.set(o.r[0] - 0.05, o.y0 || 0, o.r[1] - 0.05); cxA.max.set(o.r[2] + 0.05, o.alt, o.r[3] + 0.05); if (raio.ray.intersectBox(cxA, cxB)) { const d = cxB.distanceTo(raio.ray.origin); if (d < md) { md = d; m = o } } }
      if (m) return m; const p = raio.ray.intersectPlane(plano, new T.Vector3()); return p && { chao: [p.x, p.z] }
    },
    projetar(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight] },
    atualizar(dt, t, d) {   // d: { u, est, poc, luz, toro, carinho, eu, turbo }
      hora(d.u, dt, d.luz, d.toro)
      for (const [e, o] of moveis) {
        const q = d.est[e]; if (!q) continue; const n = Math.min(q.n, o.s.length); let mexeu = o.n < 0; if (o.n !== n) o.n = n
        for (let i = 0; i < o.s.length; i++) { const a = i < n ? 1 : 0; if (Math.abs(o.s[i] - a) > 0.004) { const antes = o.s[i]; o.v ||= new Float32Array(o.s.length); if (a && antes === 0 && i > 0 && o.s[i - 1] < 0.35) continue; o.v[i] += ((a - o.s[i]) * 420 - o.v[i] * 24) * Math.min(dt, 0.03); o.s[i] = Math.max(0, o.s[i] + o.v[i] * Math.min(dt, 0.03)); if (!a && o.s[i] < 0.06) { o.s[i] = 0; o.v[i] = 0 } mexeu = true } else if (o.s[i] !== a) { o.s[i] = a; o.v && (o.v[i] = 0); mexeu = true } if (mexeu) porInstancia(o, i, o.s[i]) }
        if (mexeu) o.inst.instanceMatrix.needsUpdate = true
        if (o.pulo > 0) { o.pulo = Math.max(0, o.pulo - dt * 2.4); const k = Math.sin(o.pulo * 15) * o.pulo * 0.13; o.g.scale.set(1 + k, 1 - k * 1.2, 1 + k) }
        const roda = q.m === 1 && !d.luz; if (o.disco) { o.disco.rotation.y += dt * (roda ? 15 : 0); o.g.position.x = (o.M.r[0] + o.M.r[2]) / 2 + (roda ? Math.sin(t * 70) * 0.012 : 0) } if (o.brasa) o.brasa.material.color.set(roda ? '#ff9a2e' : q.m === 2 ? '#ffcf5a' : '#4a2a22').multiplyScalar(roda ? 0.88 + Math.sin(t * 9) * 0.12 : 1)
        if (q.m === 3 && Math.random() < dt * 7) solta(o.ficha.x + 0.1, o.ficha.y - 0.8, o.ficha.z, 1, ['#6d6577', '#938b9c'], 0.7, 0.2, -1.6, 1.2)
      }
      viagem = Math.min(1, viagem + dt / 5); const ve = 1 - (1 - viagem) ** 3; popopo.position.set(-3.6, -0.2 + Math.sin(t * 1.5) * 0.045, -9 + ve * 12.9); popopo.rotation.set(Math.sin(t * 1.1) * 0.015, Math.sin(t * 0.5) * 0.03, Math.sin(t * 1.3) * 0.035); popopo.visible = viagem > 0.12; rioM.offset.y = t * 0.012; rioM.offset.x = Math.sin(t * 0.4) * 0.02
      for (const c of [cx1, extra.cx2]) if (c) { const k = Math.min(1, dt * 10); c.scale.x += (1 - c.scale.x) * k; c.scale.y += (1 - c.scale.y) * k; c.scale.z += (1 - c.scale.z) * k }
      if (helice) helice.rotation.z += dt * (d.luz ? 2 : 17); if (som) { const b = Math.max(0, Math.sin(t * 12)); som.scale.set(1 + b * 0.03, 1 + b * 0.06, 1) }
      const cx = 1 + Math.sin(t * 1.9) * 0.022; bichano.children[0].scale.set(1, cx, 1); cab.position.y = 0.25 + Math.sin(t * 1.9) * 0.008 + (d.carinho ? 0.07 : 0); cab.rotation.z = d.carinho ? Math.sin(t * 5) * 0.16 : 0; rabo.rotation.y = Math.sin(t * (d.carinho ? 5 : 0.9)) * 0.22
      for (const [id, m] of pocas) if (!d.poc.some((q) => q[0] === id)) { cena.remove(m); pocas.delete(id) } for (const [id, x, z] of d.poc) { let m = pocas.get(id); if (!m) { m = new T.Mesh(pocaG, POCA); m.position.set(x, 0.022, z); m.rotation.y = id; m.scale.setScalar(0.01); m.receiveShadow = true; cena.add(m); pocas.set(id, m) } m.scale.x = m.scale.z += (1.15 - m.scale.z) * Math.min(1, dt * 6); m.scale.y = 1 }
      let vivas = 0; ps.forEach((p, i) => { if (p.v <= 0) return; vivas++; p.v -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(0.03, p.y + p.vy * dt); p.z += p.vz * dt; p.vx *= 1 - dt * 2; p.vz *= 1 - dt * 2; tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(Math.max(0, p.v / p.v0) * p.r); tmp.updateMatrix(); bolinha.setMatrixAt(i, tmp.matrix) }); bolinha.visible = vivas > 0; if (vivas) bolinha.instanceMatrix.needsUpdate = true
      vivas = 0; ms.forEach((p, i) => { if (p.v <= 0) return; vivas++; p.v -= dt; p.vy -= 15 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; if (p.y < 0.17 && p.vy < 0) { p.y = 0.17; p.vy *= -0.45 } tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(0, t * p.w, 0); tmp.scale.setScalar(lim(p.v * 5, 0, 1)); tmp.updateMatrix(); moeda.setMatrixAt(i, tmp.matrix) }); moeda.visible = vivas > 0; if (vivas) moeda.instanceMatrix.needsUpdate = true
      chuva.visible = molha > 0.05; if (chuva.visible) { gt.forEach((p, i) => { p[1] -= dt * 17; if (p[1] < 0) p[1] += 9; tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, 0, 0.05); tmp.scale.set(1, molha, 1); tmp.updateMatrix(); chuva.setMatrixAt(i, tmp.matrix) }); chuva.instanceMatrix.needsUpdate = true }
      anelT += dt * 2.6; anel.visible = anelT < 1; if (anel.visible) { anel.scale.setScalar(0.6 + anelT * 1.1); anel.material.opacity = (1 - anelT) * 0.9 }
      // câmera: a loja inteira quando cabe; no celular ela chega perto e acompanha
      if (d.eu) foco.set(d.eu.x, 0, d.eu.z); const emPe = cam.aspect < 0.8, vx = emPe ? 6.4 : 2.6, vz = emPe ? 3.6 : 2.9; v3.copy(MEIO); if (perto) { v3.x = lim(foco.x, MEIO.x - vx, MEIO.x + vx); v3.z = lim(foco.z + (d.baixo || 0), MEIO.z - vz, MEIO.z + vz + (d.baixo || 0)); v3.y = 0.9 } alvo.lerp(v3, 1 - Math.exp(-dt * 3.4))
      soco *= Math.exp(-dt * 8); cam.position.copy(alvo).addScaledVector(DIR, dist * (1 - soco * 0.035)); cam.lookAt(alvo); if (treme > 0) { treme = Math.max(0, treme - dt); cam.position.x += (Math.random() - 0.5) * treme * 0.8; cam.position.y += (Math.random() - 0.5) * treme * 0.8 } cam.updateMatrixWorld()
    },
    desenhar() { if (meio) { r.shadowMap.autoUpdate = false; if (par++ % 2) r.shadowMap.needsUpdate = true } r.render(cena, cam); ajustar() },
    info: () => r.info.render,
  }
    return api
}
