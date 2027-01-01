// Os móveis. Cada um é montado olhando pra +z, com o meio em x = 0 e o fundo em z = 0, e diz onde os produtos ficam.
import * as T from 'three'
import { Molde, curva, cestinha } from './produtos.js'
const MAD = '#a9683c', MAD2 = '#8a5030', CREME = '#fff4df'
const grade = (nx, linhas, larg, f) => linhas.flatMap((l) => Array.from({ length: nx }, (_, i) => f((i - (nx - 1) / 2) * larg / nx, l)))

function prateleira(cor, borda, ad) {
  const m = new Molde(), W = 2.5; m.caixa(W, 2.25, 0.1, 0, 1.13, 0.07, cor); for (const s of [-1, 1]) m.caixa(0.1, 2.3, 0.86, s * (W / 2 - 0.05), 1.15, 0.45, cor)
  for (const y of [0.18, 0.86, 1.54]) { m.caixa(W - 0.18, 0.07, 0.78, 0, y, 0.47, CREME, 0.02); m.caixa(W - 0.18, 0.13, 0.05, 0, y, 0.88, borda, 0.02) }
  m.caixa(W + 0.04, 0.1, 0.92, 0, 2.3, 0.46, cor); if (ad) { m.caixa(1.3, 0.42, 0.06, 0, 2.32, 0.94, '#ffffff', 0.05); m.cola(ad, 1.16, 0.38, 0, 2.32, 0.973) }
  return { g: m.junta(), vagas: grade(4, [0.9, 1.58, 0.22], 2.2, (x, y) => [x, y, 0.52]), esc: 1.02 }
}
function geladeira(cor, dentro) {
  const m = new Molde(); m.caixa(1.9, 2.5, 0.12, 0, 1.25, 0.08, '#dfeaf2'); for (const s of [-1, 1]) m.caixa(0.12, 2.5, 0.92, s * 0.91, 1.25, 0.48, '#f8fcff'); m.caixa(2, 0.16, 0.94, 0, 0.08, 0.48, cor); m.caixa(2, 0.5, 0.96, 0, 2.3, 0.48, cor, 0.1); m.cola('frio', 1.5, 0.38, 0, 2.3, 0.964)
  m.geo(new T.PlaneGeometry(1.76, 1.9).translate(0, 1.1, 0.145), dentro); for (const y of [0.18, 0.8, 1.42]) m.caixa(1.74, 0.04, 0.74, 0, y, 0.5, '#ffffff', 0.01)
  return { g: m.junta(), vagas: grade(4, [0.83, 1.45, 0.21], 1.62, (x, y) => [x, y, 0.56]), esc: 0.92 }
}
// mesa inclinada de feira
function banca(cor, ad, pano) {
  const m = new Molde(); for (const s of [-1, 1]) for (const z of [0.12, 0.86]) m.caixa(0.1, z < 0.5 ? 0.8 : 0.5, 0.1, s * 0.88, z < 0.5 ? 0.4 : 0.25, z, MAD2, 0.02)
  const t = new Molde(); t.caixa(1.94, 0.06, 0.94, 0, 0, 0, cor, 0.02); for (const z of [-0.46, 0.46]) t.caixa(1.98, 0.2, 0.06, 0, 0.08, z, pano, 0.02); for (const x of [-0.96, 0.96]) t.caixa(0.06, 0.18, 0.94, x, 0.08, 0, pano, 0.02); for (const q of t.p) m.p.push(q.rotateX(0.3).translate(0, 0.72, 0.5))
  m.caixa(1.3, 0.36, 0.04, 0, 0.36, 0.93, '#ffffff', 0.03); m.cola(ad, 1.16, 0.32, 0, 0.36, 0.953)
  return { g: m.junta(), vagas: grade(4, [0.52, 0.24, 0.82], 1.8, (x, z) => [x, 0.76 - (z - 0.5) * 0.31, z, 0.3]), esc: 0.86 }
}
const FAZ = {
  e0: () => prateleira('#7fcf9b', '#ffffff'), e7: () => prateleira('#f291b2', '#ffffff', 'limpo'), e8: () => prateleira('#b98260', '#ffe2b0'),
  e1: () => geladeira('#7cc9ee', '#bfe9f7'), e9: () => geladeira('#ff9a7a', '#ffe1c9'),
  e2: () => banca('#ffe9b8', 'ovos', '#f7b76a'), e6: () => banca('#c9edb6', 'frutas', '#7cc97a'),
  e11: () => { // suporte de garrafão, dois andares
    const m = new Molde(); for (const x of [-1.2, 0, 1.2]) for (const z of [0.18, 0.82]) m.caixa(0.08, 1.5, 0.08, x, 0.75, z, '#2f78d0', 0.02); for (const y of [0.1, 0.9]) { m.caixa(2.48, 0.07, 0.72, 0, y, 0.5, '#ffffff', 0.02); m.caixa(2.48, 0.1, 0.06, 0, y + 0.05, 0.88, '#ffcb2e', 0.02) } m.caixa(2.48, 0.1, 0.08, 0, 1.52, 0.18, '#2f78d0', 0.03)
    return { g: m.junta(), vagas: grade(4, [0.94, 0.14], 2.2, (x, y) => [x, y, 0.5]), esc: 1.1 }
  },
  e12: () => { // freezer de gelo
    const m = new Molde(); m.caixa(1.96, 0.85, 0.94, 0, 0.46, 0.48, '#7cc9ee', 0.09); m.caixa(1.8, 0.05, 0.8, 0, 0.88, 0.48, '#f1fcff', 0.02); for (const [w, d, x, z] of [[1.98, 0.1, 0, 0.05], [1.98, 0.1, 0, 0.92], [0.1, 0.96, -0.94, 0.48], [0.1, 0.96, 0.94, 0.48]]) m.caixa(w, 0.13, d, x, 0.93, z, '#ffffff', 0.04); for (let i = 0; i < 9; i++) m.caixa(0.15, 0.15, 0.04, -0.72 + i * 0.18, 0.44 + (i % 2) * 0.14, 0.955, '#e4f8ff', 0.02)
    return { g: m.junta(), vagas: grade(5, [0.7, 0.28], 1.6, (x, z) => [x, 0.78, z, -0.35]), esc: 0.9 }
  },
  e4: () => { // freezer deitado
    const m = new Molde(); m.caixa(1.96, 0.85, 0.94, 0, 0.46, 0.48, '#ffffff', 0.09); m.caixa(1.8, 0.05, 0.8, 0, 0.88, 0.48, '#c4effa', 0.02); for (const [w, d, x, z] of [[1.98, 0.1, 0, 0.05], [1.98, 0.1, 0, 0.92], [0.1, 0.96, -0.94, 0.48], [0.1, 0.96, 0.94, 0.48]]) m.caixa(w, 0.13, d, x, 0.93, z, '#ff9ac0', 0.04); m.cola('picole', 1.45, 0.58, 0, 0.48, 0.953)
    return { g: m.junta(), vagas: grade(6, [0.7, 0.28], 1.66, (x, z) => [x, 0.82, z, -0.35]), esc: 0.95 }
  },
  e3: () => { // balcão do açaí, com a batedeira
    const m = new Molde(); m.caixa(2.4, 0.92, 0.9, 0, 0.46, 0.48, '#8a4a9a', 0.08); m.caixa(2.5, 0.1, 1, 0, 0.96, 0.5, CREME, 0.04); m.cola('acai', 1.1, 0.62, 0.35, 0.47, 0.934)
    m.caixa(0.74, 0.12, 0.74, -0.78, 1.07, 0.5, '#a9b8c4', 0.03); m.torno([[0.001, 0], [0.28, 0], [0.31, 0.06], [0.31, 0.62], [0.34, 0.66], [0.28, 0.67], [0.27, 0.5], [0.001, 0.48]], '#e6eef3', -0.78, 1.13, 0.5, 22); m.caixa(0.22, 1.02, 0.18, -0.78, 1.6, 0.12, '#a9b8c4', 0.04); m.caixa(0.34, 0.26, 0.56, -0.78, 2.14, 0.34, '#ff8fb8', 0.08)
    return { g: m.junta(), vagas: grade(5, [0.28, 0.74, 0.5], 1.5, (x, z) => [x + 0.46, z === 0.5 ? 1.24 : 1.01, z]), esc: 0.8, disco: [-0.78, 1.62, 0.5], ficha: [-0.78, 2.75, 0.5] }
  },
  e5: () => { // forno e balcão de pão
    const m = new Molde(); m.caixa(2.4, 0.92, 0.9, 0, 0.46, 0.48, '#f2a65a', 0.08); m.caixa(2.5, 0.1, 1, 0, 0.96, 0.5, CREME, 0.04); m.cola('pao', 1.3, 0.46, 0.4, 0.47, 0.934)
    m.caixa(0.96, 0.9, 0.8, -0.74, 1.46, 0.46, '#b9cbd8', 0.08); m.caixa(0.74, 0.46, 0.04, -0.74, 1.5, 0.86, '#3a2b2a', 0.03); m.tubo(0.03, 0.03, 0.66, 0, 0, 0, '#f5fafc', 8); m.p.at(-1).rotateZ(1.571).translate(-0.74, 1.2, 0.9); for (const x of [-0.26, 0, 0.26]) m.tubo(0.05, 0.05, 0.05, x - 0.74, 1.82, 0.86, '#ef6a5a', 10)
    m.caixa(1.4, 0.06, 0.9, 0.46, 1.04, 0.5, MAD, 0.02); m.caixa(1.4, 0.1, 0.05, 0.46, 1.09, 0.94, MAD, 0.02)
    return { g: m.junta(), vagas: grade(5, [0.3, 0.76, 0.52], 1.36, (x, z) => [x + 0.46, z === 0.52 ? 1.22 : 1.06, z]), esc: 0.6, brasa: [-0.74, 1.5, 0.885], ficha: [-0.74, 2.5, 0.5] }
  },
  cx0: () => ({ g: balcao('#ff9a86').translate(0, 0, 0.5) }), cx1: () => ({ g: balcao('#8fdcc3').translate(0, 0, 0.5) }),
  dep: () => ({ g: deposito() }),
  gato: () => { const m = new Molde(); m.torno([[0.001, 0], [0.44, 0], [0.5, 0.08], [0.48, 0.22], [0.38, 0.22], [0.34, 0.1], [0.001, 0.08]], '#ff9ac0', 0, 0, 0.5, 24); m.bola(0.34, 0, 0.09, 0.5, '#fff1f6', 1, 0.16, 1, 16); return { g: m.junta() } },
  vento: () => { const v = ventilador(); return { g: v.corpo.translate(0, 0, 0.5), helice: v.helice } },
  radio: () => { const m = new Molde(); for (const x of [-0.28, 0.28]) for (const z of [0.24, 0.76]) m.tubo(0.035, 0.03, 0.62, x, 0.31, z, MAD2, 8); m.tubo(0.44, 0.44, 0.07, 0, 0.65, 0.5, '#8fdcf5', 22); m.p.push(radinho().scale(0.92, 0.92, 0.92).translate(0, 0.69, 0.5)); return { g: m.junta() } },
  vaso: () => ({ g: vaso(0).translate(0, 0, 0.5) }),
  tapete: () => { const m = new Molde(); m.caixa(1.94, 0.035, 1.44, 0, 0.02, 0.75, '#ef7f6d', 0.016); m.caixa(1.76, 0.012, 1.26, 0, 0.04, 0.75, '#fff3dc', 0.005); m.geo(new T.PlaneGeometry(1.66, 1.16).rotateX(-1.571).translate(0, 0.05, 0.75), '#ffffff', 'bemvindo'); return { g: m.junta() } },
  cestas: () => { const m = new Molde(); for (let i = 0; i < 5; i++) { const g = cestinha(); g.scale(1.15, 0.9, 1.15).translate((i % 2) * 0.03, 0.05 + i * 0.1, 0.5); if (i < 4) { m.p.push(g) } else m.p.push(g) } m.caixa(0.7, 0.06, 0.6, 0, 0.03, 0.5, '#5b7fae', 0.02); return { g: m.junta() } },
  banco: () => { const m = new Molde(); for (const x of [-0.75, 0.75]) { m.caixa(0.08, 0.5, 0.5, x, 0.25, 0.5, '#6c86b0', 0.03); m.caixa(0.08, 0.6, 0.08, x, 0.75, 0.24, '#6c86b0', 0.03) } for (const z of [0.36, 0.52, 0.68]) m.caixa(1.86, 0.06, 0.13, 0, 0.52, z, '#e0a468', 0.02); for (const y of [0.76, 0.94]) m.caixa(1.86, 0.13, 0.06, 0, y, 0.22, '#e0a468', 0.02); m.bola(0.17, -0.55, 0.64, 0.46, '#ff9ac0', 1, 0.8, 0.6); m.bola(0.17, 0.55, 0.64, 0.46, '#8fdcf5', 1, 0.8, 0.6); return { g: m.junta() } },
  lumi: () => { const m = new Molde(); m.tubo(0.26, 0.3, 0.07, 0, 0.04, 0.5, '#fff4df', 22); m.tubo(0.035, 0.035, 1.5, 0, 0.8, 0.5, '#e0a468', 8); return { g: m.junta(), luz: true } },
  flores: () => { const m = new Molde(), C = ['#ff7fa6', '#ffd23f', '#ffffff', '#b59cff', '#ff9a6a']; m.caixa(1.44, 0.5, 0.9, 0, 0.25, 0.5, '#9adbc4', 0.05); m.caixa(1.44, 0.4, 0.42, 0, 0.68, 0.26, '#9adbc4', 0.05); for (let l = 0; l < 2; l++) for (let i = 0; i < 4; i++) { const x = -0.54 + i * 0.36, z = l ? 0.26 : 0.72, y = l ? 0.88 : 0.5, c = C[(i + l * 2) % 5]; m.tubo(0.13, 0.1, 0.2, x, y + 0.1, z, l ? '#ffffff' : '#ffe2b0', 12); m.bola(0.16, x, y + 0.27, z, '#58b56a', 1, 0.7, 1, 10); for (let k = 0; k < 5; k++) flor(m, x + Math.cos(k * 1.257) * 0.1 * (k ? 1 : 0), y + 0.38 + (k % 2) * 0.05, z + Math.sin(k * 1.257) * 0.1, c, 0.06) } return { g: m.junta() } },
  bala: () => { const m = new Molde(), C = ['#ff6f91', '#ffd23f', '#7fd8f5', '#8fe08a', '#b59cff', '#ff9a4a']; m.tubo(0.2, 0.3, 0.1, 0, 0.05, 0.5, '#ef6a5a', 20); m.tubo(0.1, 0.12, 0.5, 0, 0.32, 0.5, '#ef6a5a', 14); m.caixa(0.5, 0.36, 0.46, 0, 0.72, 0.5, '#ef6a5a', 0.08); m.caixa(0.2, 0.18, 0.06, 0, 0.7, 0.74, '#fff4df', 0.03); m.tubo(0.2, 0.26, 0.08, 0, 0.93, 0.5, '#fff4df', 18); for (let i = 0; i < 42; i++) { const y = -0.24 + (i / 42) * 0.42, r = Math.sqrt(Math.max(0, 0.1 - y * y)) * (0.55 + (i % 3) * 0.2), a = i * 2.4; m.bola(0.075, Math.cos(a) * r, 1.24 + y, 0.5 + Math.sin(a) * r, C[i % 6], 1, 1, 1, 8) } m.tubo(0.16, 0.22, 0.09, 0, 1.55, 0.5, '#ef6a5a', 18); m.bola(0.07, 0, 1.63, 0.5, '#fff4df', 1, 1, 1, 10); return { g: m.junta(), vidro: [0, 1.24, 0.5, 0.35] } },
  urso: () => { const m = new Molde(), B = '#d99a63', C = '#ffe6c7'; m.bola(0.42, 0, 0.42, 0.45, B, 1, 1, 0.9, 20); m.bola(0.28, 0, 0.4, 0.66, C, 1, 1.05, 0.66, 16); m.bola(0.32, 0, 1.04, 0.47, B, 1.1, 0.98, 1, 20); for (const s of [-1, 1]) { m.bola(0.12, s * 0.27, 1.3, 0.45, B, 1, 1, 0.6, 12); m.bola(0.075, s * 0.27, 1.3, 0.51, '#ff9ac0', 1, 1, 0.5, 10); m.bola(0.15, s * 0.4, 0.58, 0.58, B, 0.8, 1.35, 0.9, 12); m.bola(0.17, s * 0.27, 0.14, 0.78, B, 0.95, 0.95, 1.1, 14); m.bola(0.09, s * 0.27, 0.15, 0.95, C, 1, 1, 0.4, 10); m.bola(0.035, s * 0.12, 1.1, 0.77, '#3a2620', 1, 1.2, 0.6, 8) } m.bola(0.13, 0, 0.96, 0.74, C, 1.1, 0.8, 0.7, 14); m.bola(0.045, 0, 1.01, 0.83, '#3a2620', 1.2, 0.8, 0.7, 8); for (const s of [-1, 1]) m.bola(0.12, s * 0.12, 0.77, 0.76, '#ef6a5a', 1, 0.7, 0.4, 10); m.bola(0.05, 0, 0.77, 0.8, '#ffce2e', 1, 1, 0.7, 8); return { g: m.junta() } },
  mesa: () => { const m = new Molde(); m.tubo(0.62, 0.62, 0.07, 0, 0.74, 1, '#ffffff', 28); m.tubo(0.05, 0.05, 2.2, 0, 1.1, 1, '#fff4df', 10); m.tubo(0.32, 0.36, 0.08, 0, 0.04, 1, '#8fdcc3', 22); for (let i = 0; i < 8; i++) m.geo(new T.ConeGeometry(1.08, 0.46, 3, 1, true, i * Math.PI / 4, Math.PI / 4).translate(0, 2.2, 1), i % 2 ? '#fffaf0' : '#ff9a86'); m.bola(0.07, 0, 2.46, 1, '#ffce2e', 1, 1, 1, 10); for (const s of [-1, 1]) { m.tubo(0.23, 0.23, 0.07, s * 0.72, 0.46, 1.05, '#ffce2e', 20); m.tubo(0.05, 0.16, 0.44, s * 0.72, 0.22, 1.05, '#fff4df', 12) } m.tubo(0.09, 0.06, 0.13, 0.28, 0.84, 1.2, '#8fdcf5', 14); m.tubo(0.15, 0.12, 0.03, -0.28, 0.79, 1.15, '#ff9ac0', 16); m.bola(0.08, -0.28, 0.85, 1.15, '#f3bf6e', 1, 0.8, 1, 10); return { g: m.junta() } },
  peixe: () => { const m = new Molde(); m.caixa(1.9, 0.72, 0.86, 0, 0.36, 0.5, '#e0a468', 0.06); for (const x of [-0.46, 0.46]) { m.caixa(0.84, 0.54, 0.04, x, 0.36, 0.93, '#efc08c', 0.03); m.bola(0.04, x * 0.3, 0.38, 0.97, '#ffffff', 1, 1, 1, 8) } m.caixa(1.76, 0.06, 0.76, 0, 0.75, 0.5, '#5b7fae', 0.02); m.caixa(1.76, 0.07, 0.76, 0, 1.6, 0.5, '#5b7fae', 0.03); m.caixa(1.66, 0.1, 0.66, 0, 0.82, 0.5, '#ffe2b0', 0.03); for (const [x, h, c] of [[-0.6, 0.4, '#58b56a'], [-0.48, 0.28, '#7fd07c'], [0.55, 0.46, '#58b56a'], [0.66, 0.3, '#ff9ac0']]) m.geo(new T.CapsuleGeometry(0.04, h, 4, 8).translate(x, 0.86 + h / 2, 0.42), c); m.bola(0.15, 0.2, 0.9, 0.5, '#c9b6f0', 1.3, 0.7, 1, 10); return { g: m.junta(), agua: [0, 1.2, 0.5, 1.68, 0.72, 0.68] } },
  ouro: () => { const m = new Molde(), O = '#ffc93a'; m.tubo(0.44, 0.48, 0.3, 0, 0.15, 0.5, '#fff4df', 24); m.tubo(0.47, 0.47, 0.06, 0, 0.3, 0.5, '#ff9a86', 24); m.torno([[0.001, 0], [0.28, 0], [0.42, 0.1], [0.45, 0.35], [0.43, 0.8], [0.34, 1.1], [0.16, 1.26], [0.001, 1.28]], O, 0, 0.42, 0.5, 28); for (const s of [-1, 1]) { m.bola(0.055, s * 0.15, 1.24, 0.87, '#8a5a10', 1, 1.5, 0.5, 10); m.geo(new T.CapsuleGeometry(0.08, 0.3, 5, 10).rotateZ(s * -2.5).translate(s * 0.5, 1.26, 0.5), O); m.bola(0.15, s * 0.18, 0.4, 0.58, O, 1, 0.6, 1.3, 12) } m.geo(new T.TorusGeometry(0.09, 0.02, 6, 14, Math.PI).rotateZ(Math.PI).translate(0, 1.13, 0.9), '#8a5a10'); for (let i = 0; i < 5; i++) m.geo(new T.ConeGeometry(0.07, 0.2, 5).translate(Math.cos(i * 1.257) * 0.17, 1.74, 0.5 + Math.sin(i * 1.257) * 0.17), '#ffe27a'); return { g: m.junta(), ouro: true } },
}
export const fazer = (k) => FAZ[k]()
export function flor(m, x, y, z, cor, r = 0.07) { for (let i = 0; i < 5; i++) m.bola(r * 0.62, x + Math.cos(i * 1.257) * r * 0.75, y, z + Math.sin(i * 1.257) * r * 0.75, cor, 1, 0.55, 1, 6); m.bola(r * 0.42, x, y + r * 0.2, z, cor === '#ffd23f' ? '#ff9a4a' : '#ffd23f', 1, 0.8, 1, 6) }
// o caixa: quem atende fica em -z, o freguês em +z
export function balcao(cor) {
  const m = new Molde(); m.caixa(2.36, 0.9, 0.84, 0, 0.45, 0, cor, 0.07); m.caixa(2.46, 0.1, 0.96, 0, 0.94, 0, CREME, 0.04); m.caixa(1.3, 0.03, 0.6, -0.42, 1, 0.02, '#2b3a55', 0.01); for (let i = 0; i < 5; i++) m.caixa(0.03, 0.01, 0.56, -0.9 + i * 0.24, 1.02, 0.02, '#46587a', 0.004)
  for (let i = 0; i < 4; i++) m.caixa(0.5, 0.62, 0.03, -0.9 + i * 0.6, 0.46, 0.43, i % 2 ? '#ffffff' : '#ffce2e', 0.02)
  m.caixa(0.56, 0.2, 0.5, 0.78, 1.09, 0, '#e2312f', 0.05); m.geo(new T.BoxGeometry(0.5, 0.34, 0.07).rotateX(0.35).translate(0.78, 1.36, 0.06), '#2b3a55'); m.geo(new T.PlaneGeometry(0.4, 0.22).rotateX(0.35).rotateY(Math.PI).translate(0.78, 1.36, 0.02), '#a8f0c8'); for (let i = 0; i < 6; i++) m.caixa(0.08, 0.03, 0.07, 0.62 + (i % 3) * 0.15, 1.2, -0.12 - (i > 2 ? 0.1 : 0), '#ffffff', 0.01)
  m.torno([[0.001, 0], [0.11, 0], [0.13, 0.2], [0.001, 0.2]], '#ff8fb8', 0.3, 1, 0.2, 12); for (let i = 0; i < 5; i++) m.bola(0.05, 0.3 + Math.cos(i * 1.257) * 0.06, 1.24, 0.2 + Math.sin(i * 1.257) * 0.06, ['#ffce2e', '#e2453b', '#7fe0c3', '#b59cff', '#ffffff'][i], 1, 1, 1, 8)
  return m.junta()
}
export function deposito() { // vão pro fundo, com caixas empilhadas
  const m = new Molde(), cx = (x, y, z, s, r) => { const g = new Molde(); g.caixa(s, s * 0.78, s * 0.86, 0, s * 0.39, 0, '#c99a63', 0.03); g.caixa(0.12, s * 0.79, s * 0.87, 0, s * 0.39, 0, '#e3c08d', 0.01); g.cola('caixa', s * 0.55, s * 0.26, 0, s * 0.42, s * 0.432); for (const q of g.p) m.p.push(q.rotateY(r).translate(x, y, z)) }
  m.caixa(1.86, 0.12, 1.4, 0, 0.06, 0.75, MAD, 0.02); for (const z of [0.2, 0.75, 1.3]) m.caixa(1.86, 0.05, 0.28, 0, 0.14, z, '#c08552', 0.01)
  cx(-0.42, 0.17, 0.5, 0.82, 0.08); cx(0.46, 0.17, 0.52, 0.8, -0.12); cx(0, 0.8, 0.45, 0.78, 0.2); cx(-0.45, 0.17, 1.22, 0.56, -0.2); cx(0.42, 0.17, 1.18, 0.6, 0.3); cx(0.1, 1.4, 0.42, 0.6, -0.25); return m.junta()
}
export function gato() {
  const O = '#f0913a', B = '#fff6e8', corpo = new Molde(), cab = new Molde(), rabo = new Molde()
  corpo.bola(0.3, 0, 0.17, 0, O, 1.25, 0.72, 0.95); corpo.bola(0.2, 0.1, 0.12, 0.16, B, 1.2, 0.6, 0.7); for (const x of [-0.14, 0, 0.14]) corpo.bola(0.1, x, 0.34, -0.02, '#c9661d', 0.35, 0.4, 1.7, 8)
  cab.bola(0.18, 0, 0, 0, O, 1.08, 0.92, 0.95); cab.bola(0.09, 0, -0.05, 0.13, B, 1.2, 0.75, 0.7); cab.bola(0.022, 0, -0.01, 0.195, '#d8416f', 1.2, 0.8, 1, 8); for (const s of [-1, 1]) { cab.geo(new T.ConeGeometry(0.075, 0.13, 4).rotateY(0.785).rotateZ(-s * 0.3).translate(s * 0.12, 0.16, 0), O); cab.geo(new T.TorusGeometry(0.032, 0.009, 5, 10, Math.PI).rotateZ(Math.PI).translate(s * 0.075, 0.035, 0.165), '#3a2620') }
  rabo.geo(curva([[0, 0, 0], [-0.12, 0.02, 0.18], [0.06, 0.02, 0.34], [0.3, 0.03, 0.34]], 0.05, 14, 8), O); rabo.bola(0.055, 0.31, 0.03, 0.34, B)
  return { corpo: corpo.junta(), cab: cab.junta(), rabo: rabo.junta() }
}
export function ventilador() {
  const m = new Molde(), h = new Molde(); m.tubo(0.28, 0.32, 0.07, 0, 0.04, 0, '#28344c', 20); m.tubo(0.03, 0.03, 1.5, 0, 0.8, 0, '#c5d3dd', 8); m.geo(new T.CylinderGeometry(0.1, 0.13, 0.26, 14).rotateX(1.571).translate(0, 1.6, -0.12), '#2467bb')
  for (const r of [0.18, 0.32, 0.46]) m.geo(new T.TorusGeometry(r, 0.012, 5, 26).translate(0, 1.6, 0.16), '#c5d3dd'); for (let i = 0; i < 10; i++) m.geo(new T.CylinderGeometry(0.008, 0.008, 0.46, 4).translate(0, 0.23, 0).rotateZ(i * 0.628).translate(0, 1.6, 0.16), '#c5d3dd')
  for (let i = 0; i < 3; i++) h.geo(new T.SphereGeometry(0.2, 10, 8).scale(0.6, 1, 0.1).rotateY(0.4).translate(0, 0.22, 0).rotateZ(i * 2.094), '#7fd4ff'); h.bola(0.07, 0, 0, 0.03, '#ffffff', 1, 1, 1, 10); return { corpo: m.junta(), helice: h.junta() }
}
export function radinho() { const m = new Molde(); m.caixa(0.8, 0.46, 0.26, 0, 0.23, 0, '#e2453b', 0.07); for (const s of [-1, 1]) { m.geo(new T.CylinderGeometry(0.15, 0.15, 0.03, 18).rotateX(1.571).translate(s * 0.23, 0.2, 0.135), '#28344c'); m.geo(new T.CylinderGeometry(0.06, 0.06, 0.05, 12).rotateX(1.571).translate(s * 0.23, 0.2, 0.14), '#ffce2e') } m.caixa(0.6, 0.06, 0.02, 0, 0.4, 0.13, '#fff4df', 0.01); m.geo(new T.CylinderGeometry(0.01, 0.01, 0.6, 5).rotateZ(-0.5).translate(0.42, 0.7, -0.08), '#c5d3dd'); m.geo(curva([[-0.34, 0.44, 0], [-0.28, 0.6, 0], [0.28, 0.6, 0], [0.34, 0.44, 0]], 0.025, 12, 6), '#28344c'); return m.junta() }
export function vaso(k = 0) { const m = new Molde(); m.torno([[0.001, 0], [0.2, 0], [0.27, 0.36], [0.31, 0.36], [0.31, 0.44], [0.24, 0.44], [0.22, 0.38], [0.001, 0.38]], ['#e2453b', '#2467bb', '#ffce2e'][k % 3], 0, 0, 0, 18); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.3 + (i % 3) * 0.1; m.geo(new T.SphereGeometry(0.2, 8, 6).scale(0.42, 0.07, 1.25).translate(0, 0, 0.2).rotateX(-0.5 - (i % 3) * 0.32).rotateY(a).translate(0, 0.44, 0), i % 2 ? '#2f9e5b' : '#56bd6a'); void r } return m.junta() }
