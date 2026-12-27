// Morro da Escola: dia claro, morro com a escola em cima e material escolar gigante pelo caminho.
import { M, L, point, frame, meia, ponte, canteiro } from './course.js'
import { T, tela, suave, ruido, caixa, bolota, bolinha, tubo, cone, piramide, anel } from './terreno.js'
import { criarEnfeites, cartazes } from './enfeites.js'
const pi = Math.PI
const LAGO = [-292, -76],
  MORRO = [88, 40]
const cor = new T.Color(),
  verde1 = new T.Color(0x7cc653),
  verde2 = new T.Color(0x9ad85c),
  verde3 = new T.Color(0x56a850),
  areia = new T.Color(0xf3deaa),
  pedra = new T.Color(0xb9b7a6)

export const escola = {
  tema: {
    semente: 892,
    nevoa: 0xcfeaf5,
    perto: 130,
    longe: 520,
    ceu: { alto: 0x3f9fe8, baixo: 0xd4eef8, sol: [-0.55, 0.62, 0.35], halo: 0xfff3c4 },
    luz: { sol: 0xfff0cf, forca: 2.7, ceu: 0xdaf0ff, chao: 0xb9d98a, ambiente: 1.55, dir: [-58, 70, 34] },
    nuvem: 0xffffff,
    cores: [0xef5a40, 0x2e8fe0],
    seta: 0xff8a1f,
    grama: [0x7cc653, 0x6cb84d],
    pista: (s, tipo, tunel) => {
      if (tipo === 'madeira') return { tabua: [0xd39a5f, 0xc68c52, 0xdca769][(s * 7) % 3], linha: 0xfff4d8, lado: 0x8f5f3a }
      const roxo = tunel ? 0x565a86 : 0x5b6480
      return { asfalto: roxo, miolo: tunel ? 0x4e5280 : 0x525a76, faixa: 0xf2efe2, linha: 0xffffff, guia: 0xe9e4d6, zebra: [0xef4b3a, 0xffffff], lado: 0xf3c53a, beira: 0xeed9a4, grama: 0x86cd58, grama2: 0x74bd50 }
    },
    bola: (c, w, h) => {
      c.fillStyle = '#fff'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#1d2b4a'
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
        c.beginPath()
        c.arc((i + (j % 2) / 2) * (w / 6) + 12, j * (h / 3.2) + 8, 11, 0, 7)
        c.fill()
      }
    },
    terreno: {
      natural(x, z) {
        const ond = ruido(x / 62 + 9, z / 62 + 4) * 9 + ruido(x / 23, z / 23) * 2.2 - 2
        const m = Math.hypot(x - MORRO[0], z - MORRO[1]),
          centro = Math.hypot(x + 80, z + 60)
        let h = ond + 27 * (1 - suave(24, 74, m))
        h += suave(270, 420, centro) * (16 + 34 * ruido(x / 95 + 3, z / 95 + 8))
        const l = Math.hypot((x - LAGO[0]) / 1.5, z - LAGO[1])
        return h + (-8 - h) * (1 - suave(34, 66, l))
      },
      cores(h, inc, x, z, d) {
        const n = ruido(x / 34 + 5, z / 34)
        cor.copy(verde1).lerp(n > 0.5 ? verde2 : verde3, Math.abs(n - 0.5) * 1.5)
        if (inc > 0.62) cor.lerp(pedra, Math.min(0.8, (inc - 0.62) * 2.4))
        if (Math.hypot((x - LAGO[0]) / 1.5, z - LAGO[1]) < 95 && h < -1.4) cor.copy(areia)
        return cor
      },
      agua: { nivel: -2.7, raso: 0x7fe3dc, fundo: 0x2596c9, brilho: 0xffffff, sol: new T.Vector3(-0.55, 0.62, 0.35) },
    },
    canteiro({ a, b, naPista, peca, r }) {
      const m = (a + b) / 2,
        g = naPista(m, 0)
      // chafariz no meio e lápis de cor em volta
      peca(g, 0xf4ead2, 0, 0.8, 0, 2.1, 0.8, 2.1, tubo)
      peca(g, 0x5cc6e8, 0, 1.22, 0, 1.8, 0.06, 1.8, tubo)
      peca(g, 0xf4ead2, 0, 1.8, 0, 0.4, 1.8, 0.4, tubo)
      peca(g, 0xbdeaf6, 0, 3, 0, 0.7, 0.9, 0.7, bolota)
      for (let s = a + 7; s < b - 5; s += 4.4) if (Math.abs(s - m) > 5) lapis(peca, naPista(s, 0), [0xef5a40, 0xffce2e, 0x2e8fe0, 0x7a57d1, 0x2fb37a][Math.floor(r() * 5)], 3.6, 0.42)
    },
  },
  cenario,
}

function lapis(peca, g, c, h, k = 0.7, giro = 0, x = 0) {
  peca(g, 0xf29ab0, x, 0.25 * k, 0, k, 0.5 * k, k, tubo, 0, giro)
  peca(g, 0xc9d2dc, x, 0.7 * k, 0, k * 1.04, 0.4 * k, k * 1.04, tubo, 0, giro)
  peca(g, c, x, h / 2 + 0.9 * k, 0, k, h, k, tubo, 0, giro)
  peca(g, 0xf6d7a5, x, h + 0.9 * k + 0.9 * k, 0, k, 1.8 * k, k, cone, 0, giro)
  peca(g, c, x, h + 2.35 * k, 0, k * 0.36, 0.95 * k, k * 0.36, cone, 0, giro)
}

function cenario(w) {
  const { cena, peca, luz, naPista, aoLado, solto, altura, medir, vivos, r } = w
  const e = criarEnfeites(w)
  const folhas = [0x4fae57, 0x74c04a, 0x3c9f6a, 0x9acb45, 0xf0a23c, 0xf28ba8],
    flores = [0xffffff, 0xffce2e, 0xff8fb1, 0xef5a40, 0xb59cff],
    giz = [0xef5a40, 0xffce2e, 0x2e8fe0, 0x2fb37a, 0x7a57d1, 0xff8fb1, 0xff9a3d]
  const reservado = [[MORRO[0], MORRO[1], 40]]
  const livre = (x, z, k) => medir(x, z)[0] > k + meia(medir(x, z)[3]) && reservado.every(([a, b, q]) => Math.hypot(a - x, b - z) > q)
  const reservar = (g, k) => reservado.push([g.elements[12], g.elements[14], k])

  // ---------- largada ----------
  for (const [s, x] of [[34, 15.5], [34, -15.5], [62, 15.5], [-26, -15.5], [-26, 15.5]]) {
    const g = aoLado(s, x, x > 0 ? -pi / 2 : pi / 2)
    e.arquibancada(g, 24, s === 34 ? 0xef5a40 : s > 34 ? 0x2e8fe0 : 0x2fb37a)
    reservar(g, 17)
  }
  for (const s of [-34, -20, 22, 38, 54]) e.varal(naPista(s), meia(s) + 2.2, 7.4, giz)
  e.painel(naPista(6), 0, 8.7, -0.62, 6.2, 1.16, e.letreiro('')).visible = false
  const saida = naPista(78),
    ws = meia(78) + 2
  for (const j of [-1, 1]) lapis(peca, saida, j > 0 ? 0xffce2e : 0x2e8fe0, 8.2, 0.95, 0, j * ws)
  peca(saida, 0xffffff, 0, 8.2, 0, ws * 2, 2.5, 0.5)
  peca(saida, 0xef5a40, 0, 6.85, 0, ws * 2, 0.24, 0.6)
  e.painel(saida, 0, 8.2, -0.3, 12.5, 2.3, e.letreiro('RECREIO', '#ef5a40'))

  // ---------- escola no alto ----------
  {
    const y = altura(...MORRO) - 0.6,
      g = solto(MORRO[0], y, MORRO[1], pi / 2, 1.15),
      parede = 0xf7e3bd,
      telha = 0xe2573f
    const janela = (x, yy, z, giro = 0) => {
      peca(g, 0xffffff, x, yy, z, giro ? 0.3 : 2.1, 2.3, giro ? 2.1 : 0.3)
      peca(g, 0x5cb6e0, x + (giro ? Math.sign(x) * 0.1 : 0), yy, z - (giro ? 0 : 0.1), giro ? 0.3 : 1.6, 1.8, giro ? 1.6 : 0.3)
    }
    peca(g, parede, 0, 4.4, 0, 34, 8.8, 11)
    peca(g, telha, 0, 9.6, 0, 26, 3.4, 9.2, piramide)
    for (const j of [-1, 1]) {
      peca(g, parede, j * 15, 5.2, -2, 8, 10.4, 15)
      peca(g, telha, j * 15, 12.2, -2, 7, 4, 11.5, piramide)
      for (const k of [2.6, 6.6]) for (const x of [-2, 2]) janela(j * 15 + x, k, -9.5)
      for (const k of [2.6, 6.6]) for (const z of [-6, -1.5, 3]) janela(j * 19.1, k, z, 1)
    }
    for (const k of [2.6, 6.6]) for (let x = -9; x <= 9; x += 3) if (Math.abs(x) > 3.2) janela(x, k, -5.6)
    // torre do relógio
    peca(g, 0xfff4dc, 0, 9, -5, 6.4, 18, 5)
    peca(g, telha, 0, 20.6, -5, 4.9, 5.4, 4.2, piramide)
    peca(g, 0xffce2e, 0, 24, -5, 0.4, 2.2, 0.4)
    peca(g, 0x7a4a34, 0, 1.9, -7.6, 3, 3.8, 0.4)
    for (let i = 0; i < 4; i++) peca(g, 0xe8dcc2, 0, 0.2 + i * 0.25 - 0.3, -10.6 + i * 0.7, 9 - i, 0.5, 1.6)
    const relogio = tela(256, 256, (c) => {
      c.fillStyle = '#fff'
      c.beginPath()
      c.arc(128, 128, 124, 0, 7)
      c.fill()
      c.strokeStyle = '#1d2b4a'
      c.lineWidth = 12
      c.beginPath()
      c.arc(128, 128, 116, 0, 7)
      c.stroke()
      c.lineWidth = 15
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(128, 50)
      c.lineTo(128, 128)
      c.lineTo(178, 152)
      c.stroke()
    })
    e.painel(g, 0, 14.2, -7.56, 4.4, 4.4, relogio)
    for (const [a, b] of [[-26, -14], [26, -14], [-26, 10], [26, 10], [-12, -17], [12, -17]]) e.arvore(solto(MORRO[0] - b * 1.1, altura(MORRO[0] - b * 1.1, MORRO[1] + a) - 0.3, MORRO[1] + a, 0, 1.2), 1, folhas, true)
    const mastro = solto(MORRO[0] - 22, altura(MORRO[0] - 22, MORRO[1] + 7), MORRO[1] + 7)
    peca(mastro, 0xffffff, 0, 6, 0, 0.16, 12, 0.16, tubo)
    const pano = new T.Mesh(new T.PlaneGeometry(4.4, 2.6, 8, 1), new T.MeshStandardMaterial({ color: 0xffce2e, side: T.DoubleSide }))
    pano.position.set(MORRO[0] - 22, mastro.elements[13] + 10.6, MORRO[1] + 9.3)
    pano.rotation.y = -pi / 2
    cena.add(pano)
    vivos.push((t) => {
      const p = pano.geometry.attributes.position
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.6 - t * 0.005) * 0.32 * (p.getX(i) + 2.2) * 0.35)
      p.needsUpdate = true
    })
  }

  // ---------- cerca de lápis de cor na subida ----------
  const temLugar = (s, x) => {
    const p = point(s, x)
    return medir(p.x, p.z)[0] > Math.abs(x) - 1.5
  }
  for (const [a, b, lado] of [[116, 250, 1], [270, 440, 1], [716, 850, 1], [1000, 1084, -1], [1204, 1276, 1]])
    for (let s = a, i = 0; s < b; s += 5.5, i++) {
      const l = lado * (meia(s) + 3.6)
      if (temLugar(s, l)) lapis(peca, naPista(s, l, -0.5), giz[i % 7], 1.5 + (i % 3) * 0.45, 0.42)
    }

  // ---------- viaduto de régua ----------
  for (let s = 590; s < 708; s += 2) {
    for (const j of [-1, 1]) {
      const g = naPista(s, j * (meia(s) + 0.45))
      peca(g, 0xffd23f, 0, 0.45, 0, 0.34, 1.5, 2.06)
      peca(g, 0x1d2b4a, j * -0.18, 0.98, 0, 0.04, s % 10 === 0 ? 0.85 : 0.42, 0.14)
      peca(g, 0x1d2b4a, j * 0.18, 0.98, 0, 0.04, s % 10 === 0 ? 0.85 : 0.42, 0.14)
      peca(g, 0xffffff, 0, 1.24, 0, 0.44, 0.12, 2.06)
    }
    if (s % 22 === 8) {
      const p = point(s),
        [d] = medir(p.x, p.z, true)
      if (d < 13) continue // embaixo passa a outra parte da pista
      const y = altura(p.x, p.z) - 2,
        t = frame(s).t,
        g = solto(p.x, y, p.z, Math.atan2(t.x, t.z)),
        h = p.y - 1 - y
      for (const j of [-1, 1]) {
        peca(g, 0xf4ead2, j * 4.6, h / 2, 0, 1.7, h, 2)
        peca(g, 0xe2d4b4, j * 4.6, 0.6, 0, 2.6, 2.6, 3)
      }
      peca(g, 0xf4ead2, 0, h - 0.5, 0, 14, 1.2, 2.4)
    }
  }
  for (let s = 600; s < 700; s += 20)
    for (const j of [-1, 1])
      e.painel(naPista(s, j * (meia(s) + 0.26), 0, j * -pi / 2 + pi), 0, 0.62, 0, 1.4, 0.7, tela(128, 64, (c) => {
        c.fillStyle = '#1d2b4a'
        c.font = '900 52px Arial'
        c.textAlign = 'center'
        c.fillText((s - 600) / 10 + 1, 64, 50)
      }))

  // ---------- pilhas de livros, cubos, globo e borracha gigantes ----------
  const capas = [0xef5a40, 0x2e8fe0, 0x2fb37a, 0xffce2e, 0x7a57d1, 0xff8fb1]
  const pilha = (g, n, k = 1) => {
    let y = 0
    for (let i = 0; i < n; i++) {
      const a = (r() - 0.5) * 0.6,
        l = (7 - i * 0.55) * k,
        h = (1.1 + r() * 0.7) * k,
        c = capas[Math.floor(r() * 6)],
        m = g.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(0, y, 0))
      peca(m, 0xfffaf0, 0.12 * k, h / 2, 0, l * 0.94, h * 0.72, l * 0.66)
      for (const j of [0.06, 0.94]) peca(m, c, 0, h * j, 0, l, h * 0.13, l * 0.72)
      peca(m, c, -l / 2, h / 2, 0, 0.2 * k, h, l * 0.72)
      y += h
    }
    return y
  }
  for (const [s, x, n, k] of [[128, -17, 5, 1.1], [262, 19, 6, 1.2], [474, -20, 4, 1.2], [738, 18, 6, 1.1], [1030, 18, 5, 1.2], [1288, -19, 6, 1.25], [1554, 20, 5, 1.1]]) {
    const g = aoLado(s, x, r())
    if (medir(g.elements[12], g.elements[14])[0] < 13) continue
    reservar(g, 9)
    pilha(g, n, k)
  }
  for (const [s, x, txt] of [[150, 17, 'A'], [156, 20, 'B'], [980, -18, 'C'], [1408, 18, 'X'], [1414, 21, 'Y']]) {
    const g = aoLado(s, x, 0.4 + r())
    reservar(g, 6)
    peca(g, tomDe(capas, txt), 0, 2, 0, 4, 4, 4)
    peca(g, 0xfff6e0, 0, 2, 0, 3.2, 3.2, 4.1)
    peca(g, 0xfff6e0, 0, 2, 0, 4.1, 3.2, 3.2)
    const m = tela(128, 128, (c) => {
      c.fillStyle = '#1d2b4a'
      c.font = '900 118px Arial'
      c.textAlign = 'center'
      c.fillText(txt, 64, 106)
    })
    e.painel(g, 0, 2, -2.08, 2.9, 2.9, m)
    e.painel(g.clone().multiply(new T.Matrix4().makeRotationY(pi / 2)), 0, 2, -2.08, 2.9, 2.9, m)
    e.painel(g.clone().multiply(new T.Matrix4().makeRotationY(-pi / 2)), 0, 2, -2.08, 2.9, 2.9, m)
  }
  {
    // globo terrestre girando na curva do lago
    const g = aoLado(1010, 27)
    reservar(g, 13)
    peca(g, 0x9a6238, 0, 0.6, 0, 4.4, 1.2, 4.4, tubo)
    peca(g, 0xffce2e, 0, 7.2, 0, 6.6, 6.6, 6.6, anel)
    const terra = tela(512, 256, (c, W, H) => {
      c.fillStyle = '#3aa3e0'
      c.fillRect(0, 0, W, H)
      c.fillStyle = '#7fcf5a'
      for (const [x, y, a, b] of [[110, 80, 60, 38], [150, 165, 34, 58], [285, 70, 44, 30], [290, 140, 42, 55], [390, 75, 85, 42], [440, 180, 34, 22]]) {
        c.beginPath()
        c.ellipse(x, y, a, b, 0.3, 0, 7)
        c.fill()
      }
      c.fillStyle = '#fff'
      c.fillRect(0, 0, W, 16)
      c.fillRect(0, H - 16, W, 16)
    })
    const b = new T.Mesh(new T.SphereGeometry(5.8, 28, 18), new T.MeshStandardMaterial({ map: terra, roughness: 0.6 }))
    b.position.set(g.elements[12], g.elements[13] + 7.2, g.elements[14])
    b.castShadow = true
    b.rotation.z = 0.3
    cena.add(b)
    vivos.push((t) => (b.rotation.y = t * 0.0003))
  }

  // ---------- quadra e parquinho ----------
  {
    const g = aoLado(1226, -31)
    g.elements[13] += 0.8
    reservar(g, 21)
    peca(g, 0x2f9e8f, 0, -1.4, 0, 20, 4, 32)
    peca(g, 0xef8a4e, 0, 0.62, 0, 15, 0.1, 27)
    for (const j of [-1, 1]) {
      peca(g, 0xffffff, 7.4 * j, 0.69, 0, 0.16, 0.05, 27)
      peca(g, 0xffffff, 0, 0.69, 13.4 * j, 15, 0.05, 0.16)
      peca(g, 0x3b4a6b, 0, 2.8, 14.4 * j, 0.24, 4.6, 0.24)
      peca(g, 0xffffff, 0, 5, 14 * j, 3.2, 2, 0.2)
      peca(g, 0xef5a40, 0, 4.5, 13.3 * j, 0.6, 0.6, 0.6, anel, pi / 2)
    }
    peca(g, 0xffffff, 0, 0.69, 0, 15, 0.05, 0.16)
    peca(g, 0xffffff, 0, 0.69, 0, 2.4, 2.4, 0.4, anel, pi / 2)
    for (let i = 0; i < 9; i++) e.pessoa(g, (r() - 0.5) * 13, 0.68, (r() - 0.5) * 24)
  }
  {
    const g = aoLado(866, 24, -pi / 2)
    reservar(g, 13)
    // escorregador e balanço
    peca(g, 0xffce2e, -4, 2.4, 0, 2.2, 0.3, 2.2)
    for (const x of [-5, -3]) for (const z of [-1, 1]) peca(g, 0x2e8fe0, x, 1.2, z, 0.22, 2.4, 0.22)
    peca(g, 0xef5a40, -4, 1.25, -3.2, 1.6, 0.16, 5, caixa, -0.5)
    peca(g, 0xef5a40, -4, 4.7, 0, 2, 1.8, 2, piramide)
    peca(g, 0x7a57d1, 4, 4.4, 0, 7, 0.24, 0.24)
    for (const x of [0.7, 7.3]) for (const j of [-1, 1]) peca(g, 0x7a57d1, x, 2.2, j * 0.9, 0.22, 4.7, 0.22, caixa, j * -0.38)
    for (const x of [2.6, 5.4]) {
      for (const j of [-0.4, 0.4]) peca(g, 0x3b4a6b, x + j, 2.8, 0, 0.06, 3.2, 0.06)
      peca(g, 0xffce2e, x, 1.2, 0, 1.1, 0.14, 0.5)
    }
  }

  // ---------- ponte de madeira e barquinhos de papel ----------
  e.grade(naPista, 1088, 1192, meia, 0x9a6238, 0xfff1d4)
  for (let s = 1092; s < 1192; s += 8)
    for (const j of [-1, 1]) {
      const p = point(s, j * 6)
      peca(solto(p.x, -9, p.z), 0x8f5f3a, 0, (p.y + 8.6) / 2, 0, 0.5, p.y + 8.6, 0.5, tubo)
    }
  const papel = new T.BufferGeometry()
  {
    const a = [-2.6, 1.3, 0], b = [2.6, 1.3, 0], c = [0, 0, 1], d = [0, 0, -1], q = [0, 2.6, 0], k = [-1.1, 0.9, 0.7], l = [1.1, 0.9, 0.7], m = [-1.1, 0.9, -0.7], n = [1.1, 0.9, -0.7], z = [0, -0.4, 0]
    papel.setAttribute('position', new T.Float32BufferAttribute([a, z, k, k, z, l, l, z, b, a, m, z, m, n, z, n, b, z, k, l, q, n, m, q].flat(2), 3))
    papel.computeVertexNormals()
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      b = new T.Mesh(papel, new T.MeshStandardMaterial({ color: [0xffffff, 0xffe08a, 0xffb3c8, 0xaee3ff][i % 4], side: T.DoubleSide, flatShading: true })),
      x = LAGO[0] + Math.cos(a) * (16 + i * 4.2),
      z = LAGO[1] + Math.sin(a) * (10 + i * 2.7)
    if (medir(x, z)[0] < 13) continue
    b.scale.setScalar(1.5)
    cena.add(b)
    vivos.push((t) => {
      b.position.set(x + Math.sin(t * 0.0002 + i) * 3, -2.3 + Math.sin(t * 0.0016 + i) * 0.14, z)
      b.rotation.set(0, i + t * 0.0001, Math.sin(t * 0.0013 + i) * 0.09)
    })
  }

  // ---------- túnel de arco-íris ----------
  const arco = [0xef4b3a, 0xff9a3d, 0xffd23f, 0x35c27a, 0x38b6e8, 0x3f6fe0, 0x8a5be0]
  for (let s = 1450, i = 0; s < 1536; s += 3, i++) {
    const g = naPista(s),
      R = meia(s) + 1.5,
      n = 11
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n) * pi
      ;(i % 4 === 3 ? luz : peca)(g, i % 4 === 3 ? 0xfff6cf : arco[(i - Math.floor(i / 4)) % 7], Math.cos(a) * R, Math.sin(a) * R * 0.98 - 0.4, 0, 0.55, (R * pi) / n + 0.3, i % 4 === 3 ? 0.9 : 3.04, caixa, 0, 0, a)
    }
  }
  for (const s of [1448, 1537]) {
    const g = naPista(s)
    for (const j of [-1, 1]) for (let i = 0; i < 4; i++) peca(g, 0xffffff, j * (9.6 + (i % 2) * 1.7), 0.7 + i * 0.4, (i - 1.5) * 1.1, 1.9, 1.5, 1.7, bolota)
  }

  // ---------- cartazes dos jogos ----------
  const cz = cartazes()
  for (const [i, [s, x]] of [[1300, 16], [1340, 17], [1378, 17], [1416, -14.5]].entries()) {
    const g = aoLado(s, x, x > 0 ? -0.5 : 0.5)
    reservar(g, 6)
    for (const j of [-1, 1]) peca(g, 0x9a6238, j * 3.6, 2.4, 0.2, 0.36, 5, 0.36)
    peca(g, 0xffffff, 0, 5, 0, 10, 6.4, 0.4)
    e.painel(g, 0, 5, -0.24, 9.4, 5.87, cz[i])
  }

  // ---------- vila colorida no meio da volta ----------
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996,
      q = 9 + 13.5 * Math.sqrt(i),
      x = -165 + Math.cos(a) * q * 1.1,
      z = -205 + Math.sin(a) * q
    if (!livre(x, z, 15)) continue
    const giro = Math.round(a) * (pi / 4),
      g = solto(x, altura(x, z) - 0.6, z, giro, 0.95 + r() * 0.35),
      c = e.tom(0xfff0d2, 0xffd9c4, 0xd9f0e4, 0xdbe8fb, 0xfbe39b),
      t = e.tom(0xe2573f, 0xf08a3c, 0x2e8fe0, 0x7a57d1),
      h = r() < 0.4 ? 6 : 3.6
    reservado.push([x, z, 7])
    peca(g, c, 0, h / 2, 0, 6.4, h + 0.8, 5.4)
    peca(g, t, 0, h + 1.5, 0, 5.4, 2.8, 4.6, piramide)
    peca(g, 0x7a4a34, 0, 1.4, -2.75, 1.2, 2.2, 0.12)
    for (let k = 2.2; k < h; k += 2.6) for (const j of [-2, 2]) peca(g, 0x5cb6e0, j, k, -2.75, 1.1, 1.2, 0.12)
    if (r() < 0.5) peca(g, 0xc8604a, 1.8, h + 2, 0.8, 0.7, 2.2, 0.7)
  }

  // ---------- árvores e flores ----------
  for (let i = 0; i < 1500; i++) {
    const x = -400 + r() * 720,
      z = -400 + r() * 700,
      d = medir(x, z)[0]
    if (ruido(x / 40 + 2, z / 40 + 6) < 0.42 + (d > 130 ? 0.08 : 0) || !livre(x, z, 7.5)) continue
    const y = altura(x, z)
    if (y < -1.6) continue
    e.arvore(solto(x, y - 0.3, z, r() * 6), 0.95 + r() * 0.8, folhas, d < 45)
  }
  for (let s = 0; s < L; s += 5)
    for (const j of [-1, 1]) {
      if (ponte(s) || r() < 0.45) continue
      const x = j * (meia(s) + 5 + r() * 2.5)
      if (!temLugar(s, x)) continue
      e.moita(naPista(s, x, -0.35), [0x58b04e, 0x7cc653, 0x46a05a], r() < 0.6 && flores)
    }

  // ---------- céu: balões e aviõezinhos ----------
  for (const [i, [x, y, z, a, b]] of [[-60, 52, 150, 0xef5a40, 0xffffff], [170, 66, -90, 0xffce2e, 0x2e8fe0], [-230, 58, 70, 0x7a57d1, 0xff8fb1], [-90, 74, -120, 0x2fb37a, 0xfff1d4]].entries()) {
    const g = new T.Group(),
      gomo = new T.SphereGeometry(7, 16, 10),
      cs = []
    for (let k = 0; k < gomo.attributes.position.count; k++) cs.push(...new T.Color(Math.floor((k % 17) / 2) % 2 ? a : b).toArray())
    gomo.setAttribute('color', new T.Float32BufferAttribute(cs, 3))
    const bal = new T.Mesh(gomo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }))
    bal.scale.y = 1.16
    const cesto = new T.Mesh(caixa, new T.MeshStandardMaterial({ color: 0x9a6238 }))
    cesto.scale.set(2.2, 1.8, 2.2)
    cesto.position.y = -12
    g.add(bal, cesto)
    cena.add(g)
    vivos.push((t) => g.position.set(x + Math.sin(t * 0.00005 + i) * 22, y + Math.sin(t * 0.0004 + i * 2) * 3, z + Math.cos(t * 0.00006 + i) * 18))
  }
  const dobra = new T.BufferGeometry()
  dobra.setAttribute('position', new T.Float32BufferAttribute([0, 0, 2, -1.3, 0.2, -1.4, -0.15, 0, -1.4, 0, 0, 2, 0.15, 0, -1.4, 1.3, 0.2, -1.4, 0, 0, 2, -0.15, 0, -1.4, 0, -0.6, -1.4, 0, 0, 2, 0, -0.6, -1.4, 0.15, 0, -1.4], 3))
  dobra.computeVertexNormals()
  const branco = new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, flatShading: true })
  for (let i = 0; i < 6; i++) {
    const m = new T.Mesh(dobra, branco)
    m.scale.setScalar(1.6)
    cena.add(m)
    const s0 = (i * L) / 6
    const c = point(s0),
      R = 26 + i * 4
    vivos.push((t) => {
      const a = t * 0.0005 * (i % 2 ? 1 : -1) + i
      m.position.set(c.x + Math.cos(a) * R, c.y + 13 + Math.sin(t * 0.001 + i) * 3, c.z + Math.sin(a) * R)
      m.rotation.set(0, -a + (i % 2 ? 0 : pi), 0.35 * (i % 2 ? -1 : 1))
    })
  }
  e.fecharGente()
}
const tomDe = (l, t) => l[t.charCodeAt(0) % l.length]
