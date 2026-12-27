// Monta o cenário do percurso em uso: chão, água, pista, o que fica na pista e o entorno de cada mapa.
import { M, L, point, frame, meia, curva, canteiro, bola, RAMPA, ALTO } from './course.js'
import { T, align, tela, sorteio, suave, criarPecas, criarMedidor, criarTerreno, criarPista, caixa, bolota, bolinha, tubo, cone, piramide, anel } from './terreno.js'
import { escola } from './mapa-escola.js'
import { rio } from './mapa-rio.js'
export { align }
const pi = Math.PI,
  MAPAS = [escola, rio]

function geoEstrela() {
  const f = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (pi * i) / 5,
      r = i % 2 ? 0.48 : 0.98
    f[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a))
  }
  f.closePath()
  return new T.ExtrudeGeometry(f, { depth: 0.21, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 2 })
}

export function construir(indice) {
  const { tema, cenario } = MAPAS[indice]
  const cena = new T.Group()
  cena.fog = new T.Fog(tema.nevoa, tema.perto, tema.longe) // a água usa; o render copia pra cena de verdade
  const { peca, luz, fechar } = criarPecas(cena),
    medir = criarMedidor(),
    r = sorteio(tema.semente),
    vivos = [] // funções chamadas a cada quadro
  const eixo = new T.Object3D()
  // matriz de um lugar ao lado da pista (x positivo = direita de quem corre) ou solto no mapa
  const naPista = (s, x = 0, h = 0, giro = 0) => {
    align(eixo, s, x, h)
    eixo.rotateY(giro)
    eixo.updateMatrix()
    return eixo.matrix.clone()
  }
  const solto = (x, y, z, giro = 0, k = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), giro), new T.Vector3(k, k, k))
  const terreno = criarTerreno(cena, medir, tema.terreno)
  // ao lado da pista, mas de pé e com a base no chão do terreno
  const aoLado = (s, x, giro = 0) => {
    const p = point(s, x),
      t = frame(s).t
    return solto(p.x, Math.max(tema.terreno.agua?.nivel ?? -99, terreno.altura(p.x, p.z)), p.z, Math.atan2(t.x, t.z) + giro)
  }
  if (terreno.relogio) vivos.push(terreno.relogio)

  const pista = criarPista(cena, (s, w0, w1, faixa, dobra) => {
    const tipo = M.pontes[s],
      tunel = M.tuneis[s],
      c = tema.pista(s, tipo, tunel)
    if (c.tabua) {
      faixa(-w0 - 0.5, 0, w0 + 0.5, 0, c.tabua, -w1 - 0.5, w1 + 0.5)
      for (const j of [-1, 1]) {
        faixa(j * (w0 - 0.5), 0.03, j * (w0 - 0.3), 0.03, c.linha, j * (w1 - 0.5), j * (w1 - 0.3))
        faixa(j * (w0 + 0.5), 0, j * (w0 + 0.5), -0.7, c.lado, j * (w1 + 0.5))
      }
      return
    }
    // asfalto em três tons: o miolo por onde todo mundo passa fica mais gasto
    faixa(-w0, 0, -w0 * 0.55, 0, c.asfalto, -w1, -w1 * 0.55)
    faixa(-w0 * 0.55, 0, w0 * 0.55, 0, c.miolo, -w1 * 0.55, w1 * 0.55)
    faixa(w0 * 0.55, 0, w0, 0, c.asfalto, w1 * 0.55, w1)
    if (s % 9 < 4 && !canteiro(s)) for (const x of [-0.33, 0.33]) faixa(w0 * x - 0.09, 0.025, w0 * x + 0.09, 0.025, c.faixa, w1 * x - 0.09, w1 * x + 0.09)
    for (const j of [-1, 1]) {
      faixa(j * (w0 - 0.52), 0.025, j * (w0 - 0.3), 0.025, c.linha, j * (w1 - 0.52), j * (w1 - 0.3))
      const zebra = dobra > 0.008 && !tipo
      faixa(j * w0, 0.02, j * (w0 + 0.75), zebra ? 0.13 : 0.08, zebra ? c.zebra[Math.floor(s / 3) % 2] : c.guia, j * w1, j * (w1 + 0.75))
      if (tipo) {
        faixa(j * (w0 + 0.75), 0.08, j * (w0 + 0.75), -1.3, c.lado, j * (w1 + 0.75))
        continue
      }
      faixa(j * (w0 + 0.75), 0.05, j * (w0 + 3), 0, c.beira, j * (w1 + 0.75), j * (w1 + 3))
      faixa(j * (w0 + 3), 0, j * (w0 + 6), -0.35, c.grama, j * (w1 + 3), j * (w1 + 6))
      faixa(j * (w0 + 6), -0.35, j * (w0 + 14), -3.6, c.grama2, j * (w1 + 6), j * (w1 + 14))
    }
  })

  // ---------- o que é igual nos dois mapas ----------
  const w0 = meia(0)
  for (let i = 0; i * 0.7 < w0 * 2; i++) for (let j = 0; j < 3; j++) peca(naPista(j * 0.7, i * 0.7 - w0 + 0.35, 0.03), (i + j) % 2 ? 0xffffff : 0x1d2b4a, 0, 0, 0, 0.7, 0.03, 0.7)
  for (let i = 0; i < 12; i++) {
    const d = -1 - Math.floor(i / 4) * 5.8,
      x = ((i % 4) - 1.5) * 3.15
    peca(naPista(d + 2.2, x, 0.03), 0xffffff, 0, 0, 0, 2.75, 0.03, 0.16)
    for (const l of [-1, 1]) peca(naPista(d + 1.5, x + l * 1.32, 0.03), 0xffffff, 0, 0, 0, 0.14, 0.03, 1.4)
  }
  // pórtico da largada com semáforo de verdade
  const largada = naPista(6)
  for (const j of [-1, 1]) {
    peca(largada, tema.cores[0], j * (w0 + 1.6), 4.2, 0, 1.1, 8.4, 1.1)
    peca(largada, 0xffffff, j * (w0 + 1.6), 1, 0, 1.5, 2, 1.5)
  }
  peca(largada, 0x1d2b4a, 0, 8.7, 0, w0 * 2 + 5.4, 2.5, 1.2)
  for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) peca(largada, (i + j) % 2 ? 0xffffff : 0x1d2b4a, (i - 7.5) * ((w0 * 2 + 5) / 16), 10.3 + j * 0.6, 0, (w0 * 2 + 5) / 16, 0.6, 1)
  const luzes = []
  for (let j = 0; j < 3; j++) {
    const m = new T.Mesh(bolota, new T.MeshBasicMaterial())
    m.position.set(1.9 - j * 1.9, 8.7, -0.55).applyMatrix4(largada)
    m.scale.setScalar(0.72)
    cena.add(m)
    luzes.push(m)
  }
  vivos.push((_, v) => {
    luzes.forEach((m, j) => m.material.color.setHex(v.t == null ? (Math.floor(performance.now() / 700) % 3 === j ? 0xffc53d : 0x3b4a6b) : v.t >= 0 && v.t < 9000 ? 0x35f28d : v.t < 0 && v.t >= -3000 + j * 1000 ? 0xff4630 : 0x3b4a6b))
  })

  // setas no chão que correm
  const seta = tela(128, 128, (c) => {
    c.strokeStyle = '#fff'
    c.lineWidth = 26
    c.lineJoin = 'miter'
    c.beginPath()
    c.moveTo(8, 100)
    c.lineTo(64, 40)
    c.lineTo(120, 100)
    c.stroke()
  })
  seta.wrapT = T.RepeatWrapping
  seta.repeat.set(1, 3)
  const setaMat = new T.MeshBasicMaterial({ map: seta, color: 0xffffff, transparent: true, depthWrite: false })
  const setaGeo = new T.PlaneGeometry(3.4, 7)
  setaGeo.rotateX(-pi / 2)
  setaGeo.rotateY(pi)
  for (const [s, x] of M.setas) {
    peca(naPista(s, x, 0.035), tema.seta, 0, 0, 0, 3.8, 0.04, 7.6)
    for (const j of [-1, 1]) luz(naPista(s, x, 0.05), 0xfff3b0, j * 1.9, 0.04, 0, 0.14, 0.12, 7.6)
    const m = new T.Mesh(setaGeo, setaMat)
    align(m, s, x, 0.085)
    cena.add(m)
  }
  vivos.push((t) => (seta.offset.y = -((t / 420) % 1)))

  // rampas listradas, com setinha em cima avisando
  for (const [s, x, w] of M.rampas) {
    const ang = Math.atan2(ALTO, RAMPA)
    for (let i = 0; i < 7; i++) {
      const y = ((i + 0.5) / 7) * ALTO
      peca(naPista(s - RAMPA + i + 0.5, x), i % 2 ? 0xffffff : tema.cores[1], 0, y, 0, w * 2, 0.12, 1.02, caixa, -ang)
      peca(naPista(s - RAMPA + i + 0.5, x), 0x2b3b5e, 0, y / 2, 0, w * 2 - 0.2, y, 1)
    }
    for (const j of [-1, 1]) luz(naPista(s, x), 0xffd84a, j * w, ALTO + 0.05, -RAMPA / 2 + 0.2, 0.16, 0.16, RAMPA * 0.2)
  }
  // cones: três juntos com fita
  for (const [s, x] of M.cones) {
    const g = naPista(s, x)
    for (const j of [-1.15, 0, 1.15]) {
      peca(g, 0x2b3b5e, j, 0.06, 0, 0.95, 0.12, 0.95)
      peca(g, 0xff6a2b, j, 0.75, 0, 0.42, 1.35, 0.42, cone)
      peca(g, 0xffffff, j, 0.66, 0, 0.3, 0.26, 0.3, tubo)
    }
    peca(g, 0xffd23f, 0, 0.95, -0.05, 2.4, 0.18, 0.06)
  }
  // canteiros
  for (const [a, b] of M.canteiro) {
    for (let s = a + 0.5; s < b; s += 1) {
      const w = canteiro(s)
      peca(naPista(s, 0), 0xf4ead2, 0, 0.16, 0, w * 2, 0.4, 1.04)
      if (w > 0.7) peca(naPista(s, 0), tema.grama[0], 0, 0.4, 0, w * 2 - 0.7, 0.16, 1.04)
    }
    tema.canteiro?.({ a, b, naPista, peca, luz, r })
    for (const s of [a + 1, b - 1]) {
      const g = naPista(s, 0)
      peca(g, 0xffffff, 0, 1.2, 0, 0.16, 2.2, 0.16)
      luz(g, 0xffcf33, 0, 2.1, -0.12, 1.5, 1.5, 0.12, caixa, 0, 0, pi / 4)
      for (const j of [-1, 1]) peca(g, 0x1d2b4a, j * 0.28, 2.1, -0.2, 0.62, 0.16, 0.06, caixa, 0, 0, j * -0.7)
    }
  }
  // estrelas
  const estrela = geoEstrela(),
    dourada = new T.MeshStandardMaterial({ color: 0xffc21f, emissive: 0xffa000, emissiveIntensity: 0.55, roughness: 0.4 })
  for (const [s, x, h] of M.estrelas) {
    const g = align(new T.Group(), s, x),
      m = new T.Mesh(estrela, dourada)
    m.scale.setScalar(h ? 1.15 : 0.95)
    g.add(m)
    cena.add(g)
    vivos.push((t, v) => {
      if (!(g.visible = v.d < s || v.d > s + 14)) return
      m.rotation.y = t * 0.0026 + s
      m.position.y = 1.45 + (h ? h - 0.4 : 0) + 0.16 * Math.sin(t * 0.004 + s)
    })
  }
  // bolas que atravessam a pista
  const gomos = tela(256, 128, tema.bola)
  const bolaGeo = new T.SphereGeometry(1.7, 18, 12)
  for (const q of M.bolas) {
    const g = new T.Group(),
      m = new T.Mesh(bolaGeo, new T.MeshStandardMaterial({ map: gomos, roughness: 0.6 }))
    m.castShadow = true
    g.add(m)
    cena.add(g)
    // trilho no chão, pra dar pra ler de longe
    for (let i = -4; i <= 4; i++) if (i % 2 === 0) peca(naPista(q[0], (i / 4) * q[1], 0.03), 0xffd23f, 0, 0, 0, 0.9, 0.03, 0.4)
    vivos.push((t, v) => {
      const x = bola(q, v.t ?? t)
      align(g, q[0], x, 1.7)
      m.rotation.z = x / 1.7
    })
  }
  // placas de curva fechada
  for (let s = 20; s < L; s += 9) {
    const k = curva(s)
    if (Math.abs(k) < 0.0135 || M.pontes[s] || M.tuneis[s] || medir(...['x', 'z'].map((e) => point(s, Math.sign(-k) * (meia(s) + 5.5))[e]))[0] < meia(s) + 4) continue
    // do lado de fora, apontando pra dentro
    const fora = -Math.sign(k),
      g = naPista(s, fora * (meia(s) + 4.2), 0, fora * 0.5)
    peca(g, 0x2b3b5e, 0, 0.7, 0.1, 0.2, 1.6, 0.2)
    peca(g, tema.cores[1], 0, 1.75, 0, 2.3, 1.5, 0.16)
    for (const j of [-1, 1]) peca(g, 0xffffff, fora * -0.15 + fora * 0.3, 1.75 + j * 0.28, -0.12, 1.05, 0.26, 0.06, caixa, 0, 0, fora * j * -0.75)
  }

  cenario({ cena, peca, luz, naPista, aoLado, solto, altura: terreno.altura, medir, vivos, r, tela })
  const blocos = fechar()
  const lado = new T.Vector3()
  return {
    cena,
    tema,
    aguaPerto: terreno.neblina,
    update(t, v, cam, alcance) {
      for (const f of vivos) f(t, v)
      for (const o of blocos) {
        const b = o.geometry.boundingSphere
        o.visible = lado.copy(b.center).sub(cam).length() - b.radius < alcance
      }
      for (const o of pista) {
        const b = o.geometry.boundingSphere
        o.visible = lado.copy(b.center).sub(cam).length() - b.radius < alcance + 60
      }
    },
  }
}
