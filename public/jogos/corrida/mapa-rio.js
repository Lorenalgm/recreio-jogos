// Beira-rio: fim de tarde, trapiche por cima da água, palafitas, barcos, açaizeiros e a mata no alto.
import { M, L, point, frame, meia, ponte } from './course.js'
import { T, suave, ruido, caixa, bolota, bolinha, tubo, cone, piramide, juntar } from './terreno.js'
import { criarEnfeites, cartazes } from './enfeites.js'
const pi = Math.PI,
  NIVEL = -1.6
const cor = new T.Color(),
  mata1 = new T.Color(0x5fa648),
  mata2 = new T.Color(0x86bd4b),
  mata3 = new T.Color(0x3f8a4d),
  areia = new T.Color(0xf2cf94),
  barro = new T.Color(0xc27a4a)
const SOL = [0.42, 0.2, -0.88]
// o rio vem do horizonte (z negativo) e termina numa enseada redonda onde fica o trapiche
const margemDoRio = (x, z) => {
  const cx = 158 + Math.sin(z / 90) * 10,
    r = 122 + suave(0, -300, z) * 60 + (ruido(x / 30, z / 30) - 0.5) * 14
  return z < 40 ? Math.abs(x - cx) - r : Math.hypot(x - cx, z - 40) - r
}
const ILHA = [150, 34]

export const rio = {
  tema: {
    semente: 4177,
    nevoa: 0xffc99a,
    perto: 120,
    longe: 540,
    ceu: { alto: 0x5a62b8, baixo: 0xffc58c, sol: SOL, halo: 0xffe2a0 },
    luz: { sol: 0xffc07a, forca: 2.9, ceu: 0xd9c4ff, chao: 0xe09a68, ambiente: 1.6, dir: [34, 44, -66] },
    nuvem: 0xffc3b0,
    cores: [0x7a4fd0, 0xff6f91],
    seta: 0x7a4fd0,
    grama: [0x6db04a, 0x5a9c43],
    pista: (s, tipo, tunel) => {
      if (tipo) return { tabua: [0xc98d5c, 0xb97d4e, 0xd59c69, 0xc08455][(s * 7) % 4], linha: 0xfff0cf, lado: 0x7d5236 }
      return { asfalto: 0x6a6486, miolo: 0x605a7c, faixa: 0xffe7b8, linha: 0xfff4dc, guia: 0xe9cfae, zebra: [0x2bb5a8, 0xfff4dc], lado: 0xb97d4e, beira: 0xf0cd95, grama: 0x79b54b, grama2: 0x5fa648 }
    },
    bola: (c, w, h) => {
      for (let i = 0; i < 6; i++) {
        c.fillStyle = ['#ff6f91', '#fff4dc', '#ffce2e', '#fff4dc', '#2bb5a8', '#fff4dc'][i]
        c.fillRect((i * w) / 6, 0, w / 6 + 1, h)
      }
    },
    terreno: {
      natural(x, z) {
        const m = margemDoRio(x, z)
        let h = 1.2 + ruido(x / 48 + 3, z / 48) * 4 + ruido(x / 19, z / 19) * 1.4
        h += suave(150, 260, z) * 22 // a serra do lado da mata
        const centro = Math.hypot(x - 40, z - 20)
        h += suave(290, 430, centro) * (8 + 30 * ruido(x / 90, z / 90 + 5)) * suave(-10, 90, m)
        h = -8 + (h + 8) * suave(-34, 8, m)
        const i = Math.hypot(x - ILHA[0], z - ILHA[1])
        return Math.max(h, -8 + 10.5 * (1 - suave(6, 30, i)))
      },
      cores(h, inc, x, z, d) {
        const n = ruido(x / 30 + 5, z / 30)
        cor.copy(mata1).lerp(n > 0.5 ? mata2 : mata3, Math.abs(n - 0.5) * 1.7)
        if (inc > 0.55) cor.lerp(barro, Math.min(0.85, (inc - 0.55) * 2.6))
        const m = Math.min(margemDoRio(x, z), Math.hypot(x - ILHA[0], z - ILHA[1]) - 20)
        if (h < 1.3 && m < 26) cor.lerp(areia, 1 - suave(0.2, 1.3, h))
        return cor
      },
      agua: { nivel: NIVEL, raso: 0xe0a56e, fundo: 0x5b5a9c, brilho: 0xffe2ad, sol: new T.Vector3(...SOL), longe: true },
    },
    canteiro({ a, b, naPista, peca, luz, r }) {
      for (let s = a + 6; s < b - 4; s += 6) {
        const g = naPista(s, 0)
        peca(g, 0x3b3560, 0, 2.4, 0, 0.14, 4.4, 0.14, tubo)
        luz(g, 0xffe9a8, 0, 4.8, 0, 0.42, 0.42, 0.42, bolota)
        for (let i = 0; i < 5; i++) peca(naPista(s + 3, 0), [0xff6f91, 0xffce2e, 0xfff4dc][i % 3], (r() - 0.5) * 2.4, 0.75, (r() - 0.5) * 3, 0.3, 0.34, 0.3, bolinha)
        peca(naPista(s + 3, 0), 0x4f9a4a, 0, 0.55, 0, 1.3, 0.3, 1.7, bolinha)
      }
    },
  },
  cenario,
}

function cenario(w) {
  const { cena, peca, luz, naPista, aoLado, solto, altura, medir, vivos, r } = w
  const e = criarEnfeites(w)
  const folhas = [0x3f9a56, 0x5cb04e, 0x2f8757, 0x79b84a, 0x45a06a],
    flores = [0xff6f91, 0xffce2e, 0xfff4dc, 0xb07af0],
    luzinhas = [0xffe08a, 0xff8f6b, 0xffc1d8, 0x9df0df],
    casa = [0xff8f6b, 0xffd166, 0x5cc8b8, 0x7fb2f0, 0xf58fb5, 0xb59cff, 0xfff0d2]
  const reservado = []
  const livre = (x, z, k) => {
    const m = medir(x, z)
    return m[0] > k + m[2] && reservado.every(([a, b, q]) => Math.hypot(a - x, b - z) > q)
  }
  const reservar = (g, k) => reservado.push([g.elements[12], g.elements[14], k])
  const temLugar = (s, x) => {
    const p = point(s, x)
    return medir(p.x, p.z)[0] > Math.abs(x) - 1.5
  }

  // ---------- palafita ----------
  function palafita(g, c, k = 1, agua) {
    const y = agua ? NIVEL - g.elements[13] + 2.4 : 1.7
    for (const x of [-3, 0, 3]) for (const z of [-2.6, 2.6]) peca(g, 0x7d5236, x * k, y / 2 - 1.5, z * k, 0.26, y + 3, 0.26, tubo)
    peca(g, 0xb97d4e, 0, y, -0.8, 7.6 * k, 0.3, 8 * k)
    peca(g, c, 0, y + 1.85 * k, 0.4, 6.4 * k, 3.4 * k, 5 * k)
    for (let i = 0; i < 4; i++) peca(g, 0xfff4dc, 0, y + (0.6 + i * 0.85) * k, 0.4, 6.46 * k, 0.07, 5.06 * k)
    peca(g, 0x9c4f3a, 0, y + 4.4 * k, 0, 5.6 * k, 2 * k, 5.4 * k, piramide)
    peca(g, 0x5b3a4a, -1.5 * k, y + 1.4 * k, -2.14 * k, 1.2 * k, 2.4 * k, 0.12)
    luz(g, 0xffe39a, 1.3 * k, y + 1.9 * k, -2.14 * k, 1.5 * k, 1.2 * k, 0.12)
    peca(g, 0xfff4dc, 1.3 * k, y + 1.9 * k, -2.2 * k, 0.1, 1.2 * k, 0.12)
    for (const x of [-3.6, -1.2, 1.2, 3.6]) peca(g, 0x7d5236, x * k, y + 0.6, -4.6 * k, 0.14, 1.1, 0.14)
    peca(g, 0xfff4dc, 0, y + 1.1, -4.6 * k, 7.5 * k, 0.12, 0.14)
  }
  const poste = (s, j) => {
    const g = naPista(s, j * (meia(s) + 2.3))
    peca(g, 0x3b3560, 0, 2.6, 0, 0.14, 5.4, 0.14, tubo)
    peca(g, 0x3b3560, -j * -0.55, 5.2, 0, 1.2, 0.12, 0.12)
    luz(g, 0xffe9a8, j * 1.05, 4.9, 0, 0.36, 0.42, 0.36, bolota)
  }

  // ---------- orla da largada ----------
  for (const [s, x] of [[34, -15.5], [62, -15.5], [-26, -15.5]]) {
    const g = aoLado(s, x, pi / 2)
    // na pista, x positivo é a direita; a mureta e o rio ficam à esquerda
    e.arquibancada(g, 24, s === 34 ? 0xff6f91 : s > 34 ? 0x2bb5a8 : 0x7a4fd0)
    reservar(g, 17)
  }
  for (let s = -60; s < 112; s += 14) for (const j of [-1, 1]) poste(s, j)
  for (const s of [-34, -20, 24, 44, 66, 88]) e.varal(naPista(s), meia(s) + 2.4, 7.6, luzinhas, true)
  const saida = naPista(80),
    ws = meia(80) + 2.4
  for (const j of [-1, 1]) {
    peca(saida, 0xb97d4e, j * ws, 4.4, 0, 0.9, 8.8, 0.9, tubo)
    for (let i = 0; i < 4; i++) peca(saida, 0xffce2e, j * ws, 1.4 + i * 2, 0, 1, 0.2, 1, tubo)
  }
  peca(saida, 0x7a4fd0, 0, 8.6, 0, ws * 2 + 1, 2.7, 0.6)
  for (let i = 0; i < 18; i++) for (const y of [7.35, 9.85]) luz(saida, luzinhas[i % 4], (i - 8.5) * ((ws * 2) / 18), y, -0.36, 0.24, 0.24, 0.2, bolinha)
  e.painel(saida, 0, 8.6, -0.36, 13, 2.4, e.letreiro($t('BEIRA-RIO'), '#fff4dc'))

  // ---------- barraquinhas ----------
  const nomes = ['Açaí', 'Tapioca', $t('Suco'), $t('Pipoca'), $t('Sorvete')]
  for (const [i, [s, x]] of [[100, -14], [112, -14], [124, -14.5], [1756, -14], [1744, -14.5], [1306, -15], [1318, -15.5]].entries()) {
    const g = aoLado(s, x, (x < 0 ? pi / 2 : -pi / 2) * 0.92),
      c = casa[(i * 3) % 6]
    if (!temLugar(s, x)) continue
    reservar(g, 5)
    peca(g, c, 0, 1, 0, 4.6, 2, 2.2)
    peca(g, 0xfff4dc, 0, 2.1, -0.3, 5, 0.18, 2.9)
    for (const j of [-1, 1]) peca(g, 0xfff4dc, j * 2.2, 2.4, 0.8, 0.14, 4.8, 0.14)
    for (let k = 0; k < 6; k++) peca(g, k % 2 ? 0xfff4dc : c, (k - 2.5) * 0.92, 4.5, -0.3, 0.92, 0.16, 3.7, caixa, -0.22)
    luz(g, 0xffe39a, 0, 4, 0.4, 3.6, 0.12, 0.12)
    e.painel(g, 0, 1.05, -1.16, 4, 1.1, e.letreiro(nomes[i % 5], '#fff'))
    e.pessoa(g, 0.4, 0.8, 0.4)
    for (let k = 0; k < 3; k++) e.pessoa(g, k * 1.3 - 1.4, 0, -2.6 - r())
  }

  // ---------- trapiche ----------
  for (const [a, b] of M.ponte) {
    e.grade(naPista, a, b, meia, 0x7d5236, 0xfff0cf)
    for (let s = a + 3; s < b; s += 7) {
      for (const j of [-1, 1]) {
        const p = point(s, j * (meia(s) + 0.1)),
          g = solto(p.x, -9, p.z)
        peca(g, 0x7d5236, 0, (p.y + 9) / 2, 0, 0.42, p.y + 9, 0.42, tubo)
      }
    }
    for (let s = a + 10; s < b - 4; s += 18) e.varal(naPista(s), meia(s) + 0.4, 6.6, luzinhas, true)
  }

  // ---------- palafitas na água, com barquinhos do lado ----------
  let n = 0
  for (const [s, x] of [[196, 22], [214, -21], [240, 23], [262, -23], [286, 24], [312, -22], [338, 24], [366, -23], [388, 22], [496, -22], [516, 23], [548, -23], [566, 24], [180, -24], [300, 40], [330, -40], [250, -42], [530, 42]]) {
    const p = point(s, x)
    if (medir(p.x, p.z)[0] < 15 || altura(p.x, p.z) > NIVEL + 0.8) continue
    const t = frame(s).t,
      g = solto(p.x, NIVEL, p.z, Math.atan2(t.x, t.z) + (x < 0 ? pi / 2 : -pi / 2) + (r() - 0.5) * 0.5)
    reservar(g, 9)
    palafita(g, casa[n % 7], 1 + r() * 0.25, true)
    n++
  }
  // vila de palafitas em terra, do outro lado da volta
  for (let s = 1290, i = 0; s < 1730; s += 13, i++)
    for (const j of [-1, 1]) {
      const x = j * (meia(s) + 15 + r() * 5),
        g = aoLado(s, x, (j < 0 ? pi / 2 : -pi / 2) + (r() - 0.5) * 0.3)
      if ((i + (j > 0)) % 4 === 0 || !livre(g.elements[12], g.elements[14], 7.5) || altura(g.elements[12], g.elements[14]) < NIVEL + 1) continue
      reservar(g, 8.5)
      palafita(g, casa[(i * 2 + (j > 0)) % 7], 0.95 + r() * 0.3)
    }

  // ---------- barcos ----------
  function barco(c, k) {
    // barco de linha de dois andares, com redes
    const g = new T.Group(),
      m = (cc, x, y, z, a, b, d) => {
        const o = new T.Mesh(caixa, new T.MeshStandardMaterial({ color: cc, roughness: 0.8 }))
        o.position.set(x, y, z)
        o.scale.set(a, b, d)
        g.add(o)
        return o
      }
    m(0xffffff, 0, 0.7, 0, 5, 1.8, 17)
    m(c, 0, 1.4, 0, 5.2, 0.4, 17.2)
    const bico = m(0xffffff, 0, 0.75, 9, 3.4, 1.7, 3.4)
    bico.rotation.y = pi / 4
    for (const y of [4, 6.7]) m(0xffffff, 0, y, -0.8, 5, 0.25, 14.4)
    m(c, 0, 7, -0.8, 5.4, 0.3, 15)
    m(0xffffff, 0, 5.4, 4.6, 3.8, 2.4, 2.4)
    m(0x5b5a9c, 0, 5.8, 5.84, 3.2, 1, 0.1)
    for (const y of [2.7, 5.35]) for (const x of [-2.3, 2.3]) for (let z = -7; z <= 3; z += 2.5) m(0xffffff, x, y, z, 0.14, 2.6, 0.14)
    for (let i = 0; i < 6; i++) m([0xff6f91, 0xffce2e, 0x2bb5a8][i % 3], (i % 2) * 2 - 1, 2.8, -6 + i * 1.6, 1.7, 0.4, 0.5)
    juntar(g)
    g.scale.setScalar(k)
    cena.add(g)
    return g
  }
  // um atracado, dois passando ao longe
  for (const [i, [cx, z0, vel, c, k]] of [[120, -215, 5.5, 0x2bb5a8, 1.5], [190, -260, -4, 0xff6f91, 1.7]].entries()) {
    const g = barco(c, k)
    vivos.push((t) => {
      const u = ((((t / 1000) * vel + i * 200) % 460) + 460) % 460
      g.position.set(cx, NIVEL + 0.1 + Math.sin(t * 0.0012 + i) * 0.12, z0 - (u - 230) * 0.6)
      g.rotation.set(0, vel > 0 ? pi : 0, Math.sin(t * 0.001 + i) * 0.02)
    })
  }
  const parado = barco(0x7a4fd0, 1.15)
  parado.position.set(48, NIVEL + 0.1, 40)
  if (medir(48, 40)[0] < 16) parado.position.x = 56
  vivos.push((t) => (parado.rotation.z = Math.sin(t * 0.0011) * 0.025))
  // canoas
  for (let i = 0; i < 9; i++) {
    const x = 90 + r() * 130,
      z = -60 + r() * 150
    if (medir(x, z)[0] < 14 || altura(x, z) > NIVEL - 0.7 || reservado.some(([a, b, q]) => Math.hypot(a - x, b - z) < q)) continue
    const o = new T.Mesh(bolota, new T.MeshStandardMaterial({ color: casa[i % 7], roughness: 0.8, flatShading: true }))
    o.scale.set(0.8, 0.5, 2.9)
    cena.add(o)
    vivos.push((t) => {
      o.position.set(x + Math.sin(t * 0.00015 + i) * 4, NIVEL + 0.14 + Math.sin(t * 0.0015 + i) * 0.1, z)
      o.rotation.y = i + Math.sin(t * 0.0002) * 0.3
    })
  }

  // ---------- farol na ilhota ----------
  {
    const y = altura(...ILHA) - 0.4,
      g = solto(ILHA[0], y, ILHA[1])
    if (medir(...ILHA)[0] > 16) {
      reservar(g, 9)
      for (let i = 0; i < 6; i++) peca(g, i % 2 ? 0xfff4dc : 0xff6f91, 0, 1.6 + i * 2.6, 0, 2.7 - i * 0.24, 2.6, 2.7 - i * 0.24, tubo)
      peca(g, 0x3b3560, 0, 16.5, 0, 2.3, 0.4, 2.3, tubo)
      luz(g, 0xffefb0, 0, 17.7, 0, 1.1, 2, 1.1, tubo)
      peca(g, 0x7a4fd0, 0, 19.6, 0, 1.9, 1.8, 1.9, cone)
    }
  }

  // ---------- mata: gigantes, arcos de galhos e vaga-lumes ----------
  for (const [s, x] of [[640, -19], [688, 19], [736, -20], [792, 20], [846, -21], [1000, 20], [1066, -20], [1120, 19]]) {
    const g = aoLado(s, x, r() * 6)
    if (!temLugar(s, x)) continue
    reservar(g, 9)
    const k = 1 + r() * 0.35
    peca(g, 0xa38a72, 0, 9 * k, 0, 1.2 * k, 19 * k, 1.2 * k, tubo)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * pi * 2
      peca(g, 0x96806a, Math.cos(a) * 1.7 * k, 1.3 * k, Math.sin(a) * 1.7 * k, 0.45, 4.4 * k, 1.5, caixa, 0, -a + pi / 2, 0)
      peca(g, folhas[i % 5], Math.cos(a) * 4.6 * k, (18 + (i % 2) * 1.4) * k, Math.sin(a) * 4.6 * k, 4 * k, 2.1 * k, 4 * k, bolota, 0, a)
    }
    peca(g, folhas[1], 0, 20.4 * k, 0, 5.2 * k, 2.5 * k, 5.2 * k, bolota)
  }
  for (let s = 1178, i = 0; s < 1262; s += 7, i++) {
    const g = naPista(s),
      R = meia(s) + 2
    for (let k = 0; k < 9; k++) {
      const a = ((k + 0.5) / 9) * pi
      peca(g, 0x7d5236, Math.cos(a) * R, Math.sin(a) * R * 0.92 - 0.3, 0, 0.6, (R * pi) / 9 + 0.4, 0.6, caixa, 0, 0, a)
      if (k > 0 && k < 8) peca(g, folhas[(k + i) % 5], Math.cos(a) * (R + 1), Math.sin(a) * (R + 1) * 0.94, (r() - 0.5) * 3, 2.4, 1.9, 3.4, bolinha, 0, r() * 3)
      if (k % 2) luz(g, luzinhas[(k + i) % 4], Math.cos(a) * (R - 0.7), Math.sin(a) * (R - 0.7) * 0.92 - 0.3, 0, 0.26, 0.26, 0.26, bolinha)
    }
  }
  // ---------- mirante ----------
  {
    const s = 906,
      g = aoLado(s, -24, pi / 2)
    reservar(g, 11)
    peca(g, 0xb97d4e, 0, 0.6, 0, 13, 1.4, 9)
    for (const x of [-5.6, 5.6]) for (const z of [-3.6, 3.6]) peca(g, 0x7d5236, x, 3.6, z, 0.36, 5.4, 0.36)
    peca(g, 0xff6f91, 0, 7.6, 0, 10.4, 3, 7.4, piramide)
    e.painel(g, 0, 5.8, -4.6, 7, 1.3, e.letreiro($t('Mirante'), '#fff4dc', '#7a4fd0'))
    for (let i = 0; i < 7; i++) e.pessoa(g, i * 1.5 - 4.6, 1.3, -2 + r() * 2)
  }
  const cz = cartazes()
  for (const [i, [s, x]] of [[136, 15.5], [610, -16], [1160, -16], [1500, 15]].entries()) {
    const g = aoLado(s, x, x > 0 ? -0.5 : 0.5)
    if (!temLugar(s, x)) continue
    reservar(g, 6)
    for (const j of [-1, 1]) peca(g, 0x7d5236, j * 3.6, 2.4, 0.2, 0.36, 6, 0.36)
    peca(g, 0xfff4dc, 0, 5, 0, 10, 6.4, 0.4)
    e.painel(g, 0, 5, -0.24, 9.4, 5.87, cz[i])
  }

  // ---------- postes, plantas ----------
  for (let s = 1290; s < 1740; s += 22) for (const j of [-1, 1]) if (temLugar(s, j * 9.5)) poste(s, j)
  for (let s = 0; s < L; s += 5)
    for (const j of [-1, 1]) {
      if (ponte(s) || r() < 0.4) continue
      const x = j * (meia(s) + 5 + r() * 2.5)
      if (!temLugar(s, x)) continue
      const g = naPista(s, x, -0.35)
      if (r() < 0.2 && livre(g.elements[12], g.elements[14], 4)) e.palmeira(g, 0.85 + r() * 0.35, true)
      else e.moita(g, [0x4f9a4a, 0x6db04a, 0x3f8a55], r() < 0.6 && flores)
    }
  for (let i = 0; i < 1900; i++) {
    const x = -330 + r() * 740,
      z = -330 + r() * 700
    if (!livre(x, z, 7.5)) continue
    const y = altura(x, z),
      d = medir(x, z)[0]
    if (y < NIVEL + 0.8) continue
    const praia = y < 1.6 || margemDoRio(x, z) < 26,
      serra = z > 120
    if (r() > (serra ? 0.95 : praia ? 0.4 : 0.6) || (!serra && ruido(x / 40, z / 40) < 0.34)) continue
    const g = solto(x, y - 0.3, z, r() * 6)
    if (praia || r() < 0.34) {
      if (d < 150) e.palmeira(g, 0.95 + r() * 0.5, r() < 0.7)
    } else e.arvore(g, 1 + r() * 0.95, folhas, d < 45)
  }

  // ---------- céu: pipas e garças ----------
  const pipa = new T.BufferGeometry()
  pipa.setAttribute('position', new T.Float32BufferAttribute([0, 1.7, 0, -1.2, 0.3, 0, 0, 0.3, 0.12, 0, 1.7, 0, 0, 0.3, 0.12, 1.2, 0.3, 0, -1.2, 0.3, 0, 0, -1.7, 0, 0, 0.3, 0.12, 1.2, 0.3, 0, 0, 0.3, 0.12, 0, -1.7, 0], 3))
  pipa.computeVertexNormals()
  for (let i = 0; i < 12; i++) {
    const g = new T.Group(),
      m = new T.Mesh(pipa, new T.MeshBasicMaterial({ color: casa[i % 7], side: T.DoubleSide, fog: false }))
    g.add(m)
    for (let k = 0; k < 5; k++) {
      const f = new T.Mesh(caixa, new T.MeshBasicMaterial({ color: casa[(i + 2) % 7], fog: false }))
      f.position.set(Math.sin(k) * 0.3, -2.2 - k * 0.75, 0)
      f.scale.set(0.5, 0.22, 0.04)
      g.add(f)
    }
    juntar(g, { basico: true })
    g.scale.setScalar(1.5)
    cena.add(g)
    const s = [20, 50, 90, 1350, 1420, 1480, 1560, 1620, 1690, 1760, 440, 900][i],
      c = point(s, i % 2 ? 26 : -26)
    vivos.push((t) => {
      g.position.set(c.x + Math.sin(t * 0.0005 + i * 2) * 7, c.y + 23 + (i % 4) * 5 + Math.sin(t * 0.0009 + i) * 3, c.z + Math.cos(t * 0.0004 + i) * 5)
      g.rotation.set(0.25, Math.sin(t * 0.0003 + i), Math.sin(t * 0.0012 + i) * 0.4)
    })
  }
  const asa = new T.BufferGeometry()
  asa.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.5, 0, 0, -0.5, 2, 0, -0.2], 3))
  asa.computeVertexNormals()
  const branca = new T.MeshBasicMaterial({ color: 0xfff6ea, side: T.DoubleSide })
  for (let i = 0; i < 9; i++) {
    const g = new T.Group(),
      a = new T.Mesh(asa, branca),
      b = new T.Mesh(asa, branca)
    b.scale.x = -1
    g.add(a, b)
    cena.add(g)
    vivos.push((t) => {
      const u = t * 0.00012 + (i % 3) * 0.05 + Math.floor(i / 3) * 2.1,
        R = 95 + Math.floor(i / 3) * 14
      g.position.set(150 + Math.cos(u) * R, 17 + Math.floor(i / 3) * 5 + (i % 3) * 1.4, 10 + Math.sin(u) * R)
      g.rotation.y = -u
      a.rotation.z = Math.sin(t * 0.008 + i) * 0.55
      b.rotation.z = -a.rotation.z
    })
  }
  e.fecharGente()
}
