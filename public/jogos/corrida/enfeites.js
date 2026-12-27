// Peças que os dois mapas usam: plantas, gente, arquibancada, letreiros.
import { T, tela, caixa, bolota, bolinha, tubo, cone } from './terreno.js'
const pi = Math.PI

export function criarEnfeites({ cena, peca, luz, r, vivos }) {
  const tom = (...c) => c[Math.floor(r() * c.length)]
  function arvore(g, k, folhas, perto) {
    const geo = perto ? bolota : bolinha,
      f = tom(...folhas),
      h = (2.6 + r() * 1.4) * k
    peca(g, 0x8a5a3c, 0, h * 0.5, 0, 0.26 * k, h, 0.26 * k, tubo)
    if (r() < 0.24) {
      // pinheiro de três saias
      for (let i = 0; i < 3; i++) peca(g, tom(0x2f8a5f, 0x37996a), 0, h * 0.7 + i * 1.35 * k, 0, (2 - i * 0.5) * k, 2.3 * k, (2 - i * 0.5) * k, cone, 0, i)
      return
    }
    peca(g, f, 0, h + 0.9 * k, 0, 2.1 * k, 1.9 * k, 2.1 * k, geo, 0, r() * 3)
    peca(g, f, 1.25 * k, h + 0.1 * k, 0.4 * k, 1.35 * k, 1.2 * k, 1.35 * k, geo, 0, r() * 3)
    peca(g, f, -1.1 * k, h + 0.3 * k, -0.5 * k, 1.5 * k, 1.3 * k, 1.4 * k, geo, 0, r() * 3)
  }
  function moita(g, folhas, flores) {
    for (let i = 0; i < 3; i++) {
      const x = (r() - 0.5) * 2.4,
        z = (r() - 0.5) * 2.4,
        k = 0.6 + r() * 0.6
      peca(g, tom(...folhas), x, 0.3, z, k, k * 0.8, k, bolinha, 0, r() * 3)
      if (flores) for (let j = 0; j < 3; j++) peca(g, tom(...flores), x + (r() - 0.5) * k * 1.3, 0.35 + k * 0.7, z + (r() - 0.5) * k * 1.3, 0.16, 0.16, 0.16, bolinha)
    }
  }
  function palmeira(g, k, cachos) {
    const inc = (r() - 0.5) * 0.24
    let x = 0
    for (let i = 0; i < 5; i++) {
      peca(g, i % 2 ? 0x9b7a55 : 0x8a6a48, x, (i + 0.5) * 1.55 * k, 0, (0.24 - i * 0.022) * k, 1.6 * k, (0.24 - i * 0.022) * k, tubo, 0, 0, -inc)
      x += inc * 1.55 * k
    }
    const y = 7.8 * k,
      f = tom(0x3f9a56, 0x57ab4e, 0x2f8757),
      n = 8
    for (let i = 0; i < n; i++) {
      const a = (i / n) * pi * 2 + r() * 0.4,
        m = g.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x, y, 0))
      peca(m, f, 0, 0.35 * k, 1.1 * k, 0.5 * k, 0.1 * k, 2.3 * k, caixa, -0.25)
      peca(m, f, 0, 0.1 * k, 2.9 * k, 0.42 * k, 0.09 * k, 1.9 * k, caixa, 0.55)
      peca(m, f, 0, -0.85 * k, 3.9 * k, 0.24 * k, 0.08 * k, 1.2 * k, caixa, 1.1)
    }
    if (cachos) for (let i = 0; i < 3; i++) peca(g, 0x4a2a5e, x + Math.cos(i * 2.1) * 0.5 * k, y - 0.5 * k, Math.sin(i * 2.1) * 0.5 * k, 0.28 * k, 0.75 * k, 0.28 * k, bolinha)
  }
  // plateia com a cara dos bonecos do Recreio; uma parte pula
  const CORES = [0xffce2e, 0xff8fb1, 0x7fe0c3, 0xffffff, 0xff9a3d, 0xb59cff, 0x8ed0ff, 0x3b4a6b],
    pulam = []
  function pessoa(g, x, y, z) {
    const c = tom(...CORES),
      pele = tom(0xf3c9a3, 0xc98d63, 0x8d5a3b, 0xe0a97e)
    if (r() < 0.4) return pulam.push([new T.Matrix4().multiplyMatrices(g, new T.Matrix4().makeTranslation(x, y, z)), c, pele, r() * 6])
    peca(g, c, x, y + 0.55, z, 0.36, 1.1, 0.3, tubo)
    peca(g, pele, x, y + 1.4, z, 0.36, 0.38, 0.36, bolinha)
  }
  function arquibancada(g, larg, cor, gente = 0.75) {
    for (let i = 0; i < 5; i++) {
      peca(g, i % 2 ? 0xf6efe0 : cor, 0, 0.45 + i * 0.4, i * 1.25, larg, 0.9 + i * 0.8, 1.25)
      for (let x = -larg / 2 + 0.8; x < larg / 2 - 0.4; x += 1.15) if (r() < gente) pessoa(g, x + r() * 0.3, 0.9 + i * 0.8, i * 1.25)
    }
    for (const j of [-1, 0, 1]) peca(g, 0xffffff, j * (larg / 2 - 0.3), 4.6, 6.2, 0.2, 9.2, 0.2)
    for (let i = 0; i < larg / 2; i++) peca(g, i % 2 ? 0xffffff : cor, -larg / 2 + 1 + i * 2, 8.9, 3.1, 2, 0.18, 7.6, caixa, -0.12)
  }
  function fecharGente() {
    if (!pulam.length) return
    const corpo = new T.InstancedMesh(tubo, new T.MeshStandardMaterial({ roughness: 0.8 }), pulam.length),
      cabeca = new T.InstancedMesh(bolota, new T.MeshStandardMaterial({ roughness: 0.8 }), pulam.length),
      o = new T.Matrix4(),
      e = new T.Matrix4()
    pulam.forEach(([m, c, p], i) => {
      corpo.setColorAt(i, new T.Color(c))
      cabeca.setColorAt(i, new T.Color(p))
    })
    corpo.frustumCulled = cabeca.frustumCulled = false
    cena.add(corpo, cabeca)
    vivos.push((t, v) => {
      // a plateia fica perto da largada: longe de lá nem desenha
      if (!(corpo.visible = cabeca.visible = v.d < 260 || v.d > v.L - 260)) return
      pulam.forEach(([m, , , f], i) => {
        const y = Math.abs(Math.sin(t * 0.006 + f)) * 0.45
        corpo.setMatrixAt(i, o.multiplyMatrices(m, e.makeScale(0.36, 1.1, 0.3).setPosition(0, 0.55 + y, 0)))
        cabeca.setMatrixAt(i, o.multiplyMatrices(m, e.makeScale(0.36, 0.38, 0.36).setPosition(0, 1.4 + y, 0)))
      })
      corpo.instanceMatrix.needsUpdate = cabeca.instanceMatrix.needsUpdate = true
    })
  }
  // painel com desenho, virado pra quem vem
  function painel(g, x, y, z, w, h, mapa) {
    const f = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: mapa, transparent: true }))
    f.applyMatrix4(g.clone().multiply(new T.Matrix4().makeRotationY(pi).setPosition(x, y, z)))
    cena.add(f)
    return f
  }
  const letreiro = (txt, cor = '#fff', fundo) =>
    tela(1024, 192, (c, w, h) => {
      if (fundo) {
        c.fillStyle = fundo
        c.fillRect(0, 0, w, h)
      }
      c.fillStyle = cor
      c.font = '900 138px "Avenir Next", system-ui, Arial'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(txt, w / 2, h / 2 + 8, w - 50)
    })
  // varal de bandeirinhas de um lado ao outro da pista
  function varal(g, meia, y, cores, aceso) {
    const n = 14
    for (const j of [-1, 1]) peca(g, 0xffffff, j * meia, y / 2, 0, 0.2, y, 0.2, tubo)
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1,
        yy = y - 1.5 * (1 - u * u)
      if (aceso) luz(g, cores[i % cores.length], u * meia, yy - 0.2, 0, 0.24, 0.24, 0.24, bolinha)
      else peca(g, cores[i % cores.length], u * meia, yy - 0.42, 0, 0.44, 0.8, 0.05, cone, pi)
      if (i < n) {
        const v = ((i + 1) / n) * 2 - 1,
          y2 = y - 1.5 * (1 - v * v)
        peca(g, 0x3b4a6b, ((u + v) / 2) * meia, (yy + y2) / 2, 0, Math.hypot((v - u) * meia, y2 - yy), 0.05, 0.05, caixa, 0, 0, Math.atan2(y2 - yy, (v - u) * meia))
      }
    }
  }
  function grade(naPista, de, ate, meia, cor, topo, passo = 3) {
    for (let s = de; s < ate; s += passo)
      for (const j of [-1, 1]) {
        const g = naPista(s, j * (meia(s) + 0.35))
        peca(g, cor, 0, 0.35, 0, 0.3, 1.9, 0.3)
        peca(naPista(s + passo / 2, j * (meia(s) + 0.35)), topo, 0, 1.25, 0, 0.22, 0.22, passo + 0.15)
        peca(naPista(s + passo / 2, j * (meia(s) + 0.35)), topo, 0, 0.6, 0, 0.16, 0.16, passo + 0.15)
      }
  }
  return { tom, arvore, moita, palmeira, pessoa, arquibancada, fecharGente, painel, letreiro, varal, grade, CORES }
}

// os jogos do Recreio, em cartaz
const forma = (c, cor, ...p) => {
  c.fillStyle = cor
  c.beginPath()
  p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y))
  c.closePath()
  c.fill()
}
const disco = (c, cor, x, y, k) => {
  c.fillStyle = cor
  c.beginPath()
  c.arc(x, y, k, 0, 7)
  c.fill()
}
const cartaz = (fundo, nome, desenho) =>
  tela(512, 320, (c) => {
    c.fillStyle = fundo
    c.fillRect(0, 0, 512, 320)
    c.save()
    c.translate(256, 118)
    c.scale(0.62, 0.62)
    c.lineWidth = 16
    c.lineCap = c.lineJoin = 'round'
    desenho(c)
    c.restore()
    c.fillStyle = '#fff'
    c.font = '900 62px "Avenir Next", system-ui, Arial'
    c.textAlign = 'center'
    c.fillText(nome, 256, 288, 470)
  })
export const cartazes = () => [
  cartaz('#1f7a5a', $t('Arena'), (c) => {
    disco(c, '#ffce2e', 0, -40, 105)
    for (const x of [-170, -95, 95, 170]) forma(c, '#0f4d39', [x - 58, 150], [x, -30], [x + 58, 150])
    forma(c, '#ef5a40', [-42, 150], [0, 40], [42, 150])
  }),
  cartaz('#7a57d1', $t('Gincana'), (c) => {
    for (const [x, y, k, cor] of [[-150, 70, 60, '#ff8fb1'], [0, 0, 75, '#ffce2e'], [150, 80, 55, '#7fe0c3']]) disco(c, cor, x, y, k)
    forma(c, '#fff', [-20, -150], [70, -115], [-20, -80])
    forma(c, '#fff', [-30, -150], [-20, -150], [-20, -60], [-30, -60])
  }),
  cartaz('#2b3b5e', $t('Interditado'), (c) => {
    forma(c, '#fff', [-120, 120], [-90, -10], [90, -10], [120, 120])
    disco(c, '#fff', -65, -50, 60)
    disco(c, '#fff', 0, -80, 70)
    disco(c, '#fff', 65, -50, 60)
    forma(c, '#ef5a40', [-150, 30], [150, 30], [150, 75], [-150, 75])
  }),
  cartaz('#ef5a40', $t('Golzinho'), (c) => {
    c.strokeStyle = '#fff'
    c.strokeRect(-180, -120, 360, 240)
    disco(c, '#fff', 0, 60, 74)
    for (let i = 0; i < 5; i++) disco(c, '#15233f', Math.cos(i * 1.257 - 1.57) * 48, 60 + Math.sin(i * 1.257 - 1.57) * 48, 13)
  }),
]
