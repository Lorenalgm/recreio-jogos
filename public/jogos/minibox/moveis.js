// Os móveis. Cada um é montado olhando pra +z, com o meio em x = 0 e o fundo em z = 0, e diz onde os produtos ficam.
import * as T from 'three'
import { Molde, curva } from './produtos.js'
const MAD = '#a9683c', MAD2 = '#8a5030', CREME = '#fff4df'
const grade = (nx, linhas, larg, f) => linhas.flatMap((l) => Array.from({ length: nx }, (_, i) => f((i - (nx - 1) / 2) * larg / nx, l)))

function prateleira(cor, borda) {
  const m = new Molde(), W = 2.6; m.caixa(W, 2.25, 0.1, 0, 1.13, 0.07, cor); for (const s of [-1, 1]) m.caixa(0.1, 2.3, 0.86, s * (W / 2 - 0.05), 1.15, 0.45, cor)
  for (const y of [0.18, 0.86, 1.54]) { m.caixa(W - 0.18, 0.07, 0.78, 0, y, 0.47, CREME, 0.02); m.caixa(W - 0.18, 0.13, 0.05, 0, y, 0.88, borda, 0.02) }
  m.caixa(W + 0.06, 0.1, 0.92, 0, 2.3, 0.46, cor)
  return { g: m.junta(), vagas: grade(4, [0.9, 1.58, 0.22], 2.3, (x, y) => [x, y, 0.52]), esc: 1.02 }
}
export const FAZ = {
  0: () => prateleira('#1f8a6a', '#ffce2e'),
  7: () => prateleira('#d8416f', '#ffffff'),
  1: () => { // geladeira
    const m = new Molde(); m.caixa(2, 2.5, 0.12, 0, 1.25, 0.08, '#dfeaf2'); for (const s of [-1, 1]) m.caixa(0.12, 2.5, 0.92, s * 0.94, 1.25, 0.48, '#f5fafc'); m.caixa(2, 0.16, 0.94, 0, 0.08, 0.48, '#c5d3dd'); m.caixa(2, 0.5, 0.98, 0, 2.3, 0.49, '#e2312f', 0.08); m.cola('frio', 1.6, 0.4, 0, 2.3, 0.984)
    m.geo(new T.PlaneGeometry(1.8, 1.9).translate(0, 1.1, 0.145), '#6fd0e6'); for (const y of [0.18, 0.8, 1.42]) m.caixa(1.78, 0.04, 0.74, 0, y, 0.5, '#ffffff', 0.01)
    return { g: m.junta(), vagas: grade(4, [0.83, 1.45, 0.21], 1.66, (x, y) => [x, y, 0.56]), esc: 0.92 }
  },
  4: () => { // freezer deitado
    const m = new Molde(); m.caixa(2, 0.85, 1.04, 0, 0.46, 0.53, '#ffffff', 0.09); m.caixa(1.84, 0.05, 0.88, 0, 0.88, 0.53, '#9fe3f2', 0.02); for (const [w, d, x, z] of [[2.04, 0.1, 0, 0.05], [2.04, 0.1, 0, 1.01], [0.1, 1.06, -0.97, 0.53], [0.1, 1.06, 0.97, 0.53]]) m.caixa(w, 0.13, d, x, 0.93, z, '#2467bb', 0.04); m.cola('chopp', 1.5, 0.6, 0, 0.48, 1.053)
    return { g: m.junta(), vagas: grade(6, [0.76, 0.32], 1.7, (x, z) => [x, 0.8, z, -0.5]), esc: 0.86 }
  },
  2: () => { // caixotes de feira inclinados
    const m = new Molde(); for (const s of [-1, 1]) { for (const z of [0.18, 1]) m.caixa(0.12, z < 0.5 ? 0.8 : 0.42, 0.12, s * 0.95, z < 0.5 ? 0.4 : 0.21, z, MAD2, 0.02) }
    const t = new Molde(); t.caixa(2.14, 0.06, 1.12, 0, 0, 0, MAD2, 0.02); for (const z of [-0.55, 0.55]) t.caixa(2.2, 0.26, 0.06, 0, 0.1, z, MAD, 0.02); for (const x of [-1.07, 0, 1.07]) t.caixa(0.06, 0.24, 1.12, x, 0.1, 0, MAD, 0.02)
    for (const q of t.p) m.p.push(q.rotateX(0.32).translate(0, 0.66, 0.6))
    return { g: m.junta(), vagas: grade(4, [0.62, 0.28, 0.98], 1.98, (x, z) => [x, 0.72 - (z - 0.6) * 0.33, z, 0.32]), esc: 0.86 }
  },
  6: () => { // banca de camarão
    const m = new Molde(); for (const x of [-0.88, 0.88]) for (const z of [0.16, 1]) m.caixa(0.1, 0.72, 0.1, x, 0.36, z, MAD2, 0.02); m.caixa(2, 0.1, 1.12, 0, 0.75, 0.58, '#2aa7c9', 0.03); m.caixa(2, 0.42, 0.04, 0, 0.56, 1.13, '#ffffff', 0.02); m.cola('camarao', 1, 0.38, 0, 0.56, 1.153)
    m.tubo(0.035, 0.035, 1.5, -0.9, 1.5, 0.12, MAD2, 8); m.tubo(0.035, 0.035, 1.5, 0.9, 1.5, 0.12, MAD2, 8); for (let i = 0; i < 6; i++) m.geo(new T.BoxGeometry(0.35, 0.04, 0.8).rotateX(0.35).translate(-0.875 + i * 0.35, 2.2, 0.45), i % 2 ? '#ffffff' : '#2aa7c9')
    return { g: m.junta(), vagas: grade(4, [0.8, 0.36, 0.58], 1.8, (x, z) => [x + (z === 0.58 ? 0.2 : 0), z === 0.58 ? 0.82 : 0.8, z]), esc: 0.86 }
  },
  3: () => { // balcão do açaí, com a batedeira
    const m = new Molde(); m.caixa(2.7, 0.92, 1.1, 0, 0.46, 0.6, '#6a2a6b', 0.06); m.caixa(2.84, 0.1, 1.24, 0, 0.96, 0.6, CREME, 0.04); m.cola('acai', 1.15, 0.66, -0.62, 0.47, 1.156); for (let i = 0; i < 3; i++) m.caixa(0.05, 0.7, 0.04, 0.2 + i * 0.42, 0.46, 1.15, '#8a3d8a', 0.01)
    m.caixa(0.8, 0.12, 0.8, -0.86, 1.07, 0.6, '#8fa0ac', 0.03); m.torno([[0.001, 0], [0.3, 0], [0.33, 0.06], [0.33, 0.62], [0.36, 0.66], [0.3, 0.67], [0.29, 0.5], [0.001, 0.48]], '#dbe6ec', -0.86, 1.13, 0.6, 22); m.caixa(0.22, 1.02, 0.2, -0.86, 1.6, 0.16, '#8fa0ac', 0.04); m.caixa(0.34, 0.26, 0.62, -0.86, 2.14, 0.42, '#e2312f', 0.07); m.geo(curva([[-0.86, 1.25, 0.92], [-0.86, 1.24, 1.02], [-0.86, 1.16, 1.06]], 0.045, 6, 8), '#8fa0ac')
    return { g: m.junta(), vagas: grade(5, [0.36, 0.84, 0.6], 1.68, (x, z) => [x + 0.52, z === 0.6 ? 1.26 : 1.01, z]), esc: 0.84, disco: [-0.86, 1.62, 0.6], ficha: [-0.86, 2.75, 0.6] }
  },
  5: () => { // forno e balcão de pão
    const m = new Molde(); m.caixa(2.7, 0.92, 1.1, 0, 0.46, 0.6, '#e8873a', 0.06); m.caixa(2.84, 0.1, 1.24, 0, 0.96, 0.6, CREME, 0.04); m.cola('pao', 1.4, 0.5, 0.45, 0.47, 1.156)
    m.caixa(1.04, 0.9, 0.86, -0.82, 1.46, 0.52, '#9fb0bb', 0.06); m.caixa(0.8, 0.46, 0.04, -0.82, 1.5, 0.95, '#3a2b2a', 0.03); m.tubo(0.03, 0.03, 0.72, 0, 0, 0, '#f5fafc', 8); m.p.at(-1).rotateZ(1.571).translate(-0.82, 1.2, 1); for (const x of [-0.3, 0, 0.3]) m.tubo(0.05, 0.05, 0.05, x - 0.82, 1.82, 0.95, '#e2312f', 10); m.tubo(0.09, 0.09, 0.5, -0.82, 2.1, 0.4, '#8fa0ac', 12)
    m.caixa(1.56, 0.06, 1, 0.5, 1.04, 0.6, MAD, 0.02); m.caixa(1.56, 0.12, 0.05, 0.5, 1.1, 1.1, MAD, 0.02)
    return { g: m.junta(), vagas: grade(5, [0.36, 0.86, 0.6], 1.5, (x, z) => [x + 0.5, z === 0.6 ? 1.24 : 1.06, z]), esc: 0.66, brasa: [-0.82, 1.5, 0.975], ficha: [-0.82, 2.85, 0.55] }
  },
}
// o caixa: quem atende fica em -z, o freguês em +z
export function balcao(cor) {
  const m = new Molde(); m.caixa(2.4, 0.9, 0.86, 0, 0.45, 0, cor, 0.07); m.caixa(2.52, 0.1, 0.98, 0, 0.94, 0, CREME, 0.04); m.caixa(1.3, 0.03, 0.6, -0.42, 1, 0.02, '#2b3a55', 0.01); for (let i = 0; i < 5; i++) m.caixa(0.03, 0.01, 0.56, -0.9 + i * 0.24, 1.02, 0.02, '#46587a', 0.004)
  for (let i = 0; i < 4; i++) m.caixa(0.5, 0.62, 0.03, -0.9 + i * 0.6, 0.46, 0.43, i % 2 ? '#ffffff' : '#ffce2e', 0.02)
  m.caixa(0.56, 0.2, 0.5, 0.78, 1.09, 0, '#e2312f', 0.05); m.geo(new T.BoxGeometry(0.5, 0.34, 0.07).rotateX(0.35).translate(0.78, 1.36, 0.06), '#2b3a55'); m.geo(new T.PlaneGeometry(0.4, 0.22).rotateX(0.35).rotateY(Math.PI).translate(0.78, 1.36, 0.02), '#a8f0c8'); for (let i = 0; i < 6; i++) m.caixa(0.08, 0.03, 0.07, 0.62 + (i % 3) * 0.15, 1.2, -0.12 - (i > 2 ? 0.1 : 0), '#ffffff', 0.01)
  m.torno([[0.001, 0], [0.11, 0], [0.13, 0.2], [0.001, 0.2]], '#ff8fb8', 0.3, 1, 0.2, 12); for (let i = 0; i < 5; i++) m.bola(0.05, 0.3 + Math.cos(i * 1.257) * 0.06, 1.24, 0.2 + Math.sin(i * 1.257) * 0.06, ['#ffce2e', '#e2453b', '#7fe0c3', '#b59cff', '#ffffff'][i], 1, 1, 1, 8)
  return m.junta()
}
export function deposito() { // vão pro fundo, com caixas empilhadas
  const m = new Molde(), cx = (x, y, z, s, r) => { const g = new Molde(); g.caixa(s, s * 0.78, s * 0.86, 0, s * 0.39, 0, '#c99a63', 0.03); g.caixa(0.12, s * 0.79, s * 0.87, 0, s * 0.39, 0, '#e3c08d', 0.01); g.cola('caixa', s * 0.55, s * 0.26, 0, s * 0.42, s * 0.432); for (const q of g.p) m.p.push(q.rotateY(r).translate(x, y, z)) }
  m.caixa(1.8, 0.12, 1.5, 0, 0.06, 0.8, MAD, 0.02); for (const z of [0.2, 0.8, 1.4]) m.caixa(1.8, 0.05, 0.3, 0, 0.14, z, '#c08552', 0.01)
  cx(-0.42, 0.17, 0.5, 0.82, 0.08); cx(0.46, 0.17, 0.52, 0.8, -0.12); cx(0, 0.8, 0.45, 0.78, 0.2); cx(-0.45, 0.17, 1.22, 0.56, -0.2); cx(0.42, 0.17, 1.18, 0.6, 0.3); cx(0.1, 1.4, 0.42, 0.6, -0.25); return m.junta()
}
export function sacas() { const m = new Molde(); for (const [x, y, z, r] of [[-0.32, 0, 0.42, 0.1], [0.38, 0, 0.45, -0.15], [0.02, 0.36, 0.42, 0.05]]) { const g = new Molde(); g.geo(new T.SphereGeometry(0.4, 16, 10).scale(1.08, 0.56, 0.86).translate(0, 0.21, 0), '#eadbb6'); g.cola('saco', 0.42, 0.24, 0, 0.24, 0.352, 0, -0.18); for (const q of g.p) m.p.push(q.rotateY(r).translate(x, y, z)) } return m.junta() }
export function gato() {
  const O = '#f0913a', B = '#fff6e8', corpo = new Molde(), cab = new Molde(), rabo = new Molde()
  corpo.bola(0.3, 0, 0.17, 0, O, 1.25, 0.72, 0.95); corpo.bola(0.2, 0.1, 0.12, 0.16, B, 1.2, 0.6, 0.7); for (const x of [-0.14, 0, 0.14]) corpo.bola(0.1, x, 0.34, -0.02, '#c9661d', 0.35, 0.4, 1.7, 8)
  cab.bola(0.18, 0, 0, 0, O, 1.08, 0.92, 0.95); cab.bola(0.09, 0, -0.05, 0.13, B, 1.2, 0.75, 0.7); cab.bola(0.022, 0, -0.01, 0.195, '#d8416f', 1.2, 0.8, 1, 8); for (const s of [-1, 1]) { cab.geo(new T.ConeGeometry(0.075, 0.13, 4).rotateY(0.785).rotateZ(-s * 0.3).translate(s * 0.12, 0.16, 0), O); cab.geo(new T.TorusGeometry(0.032, 0.009, 5, 10, Math.PI).rotateZ(Math.PI).translate(s * 0.075, 0.035, 0.165), '#3a2620') }
  rabo.geo(curva([[0, 0, 0], [-0.12, 0.02, 0.18], [0.06, 0.02, 0.34], [0.3, 0.03, 0.34]], 0.05, 14, 8), O); rabo.bola(0.055, 0.31, 0.03, 0.34, B)
  return { corpo: corpo.junta(), cab: cab.junta(), rabo: rabo.junta() }
}
export function moto() {
  const m = new Molde(), V = '#e2312f', P = '#28344c'; for (const x of [-0.62, 0.62]) { m.geo(new T.TorusGeometry(0.3, 0.085, 8, 22).translate(x, 0.38, 0), P); m.geo(new T.CylinderGeometry(0.17, 0.17, 0.09, 14).rotateX(1.571).translate(x, 0.38, 0), '#c5d3dd') }
  m.geo(curva([[0.62, 0.38, 0.1], [0.48, 0.75, 0.1], [0.36, 1.1, 0.08]], 0.035, 6, 6), '#c5d3dd'); m.geo(curva([[0.62, 0.38, -0.1], [0.48, 0.75, -0.1], [0.36, 1.1, -0.08]], 0.035, 6, 6), '#c5d3dd'); m.geo(new T.CapsuleGeometry(0.17, 0.4, 6, 12).rotateZ(1.45).translate(0.1, 0.86, 0), V); m.caixa(0.8, 0.12, 0.3, -0.42, 0.87, 0, P, 0.06); m.caixa(0.36, 0.34, 0.26, 0, 0.5, 0, '#8fa0ac', 0.06); m.geo(curva([[-0.05, 0.36, 0.17], [-0.5, 0.33, 0.2], [-0.95, 0.42, 0.2]], 0.05, 8, 8), '#dbe6ec')
  m.geo(curva([[0.3, 1.13, -0.36], [0.4, 1.12, 0], [0.3, 1.13, 0.36]], 0.03, 8, 6), P); m.bola(0.12, 0.52, 0.95, 0, '#fff3c4', 0.8, 1, 1); m.caixa(0.34, 0.07, 0.22, 0.6, 0.72, 0, V, 0.03); m.caixa(0.4, 0.07, 0.22, -0.66, 0.72, 0, V, 0.03); m.caixa(0.44, 0.38, 0.44, -0.74, 1.14, 0, '#ffce2e', 0.05); return m.junta()
}
export function ventilador() {
  const m = new Molde(), h = new Molde(); m.tubo(0.28, 0.32, 0.07, 0, 0.04, 0, '#28344c', 20); m.tubo(0.03, 0.03, 1.5, 0, 0.8, 0, '#c5d3dd', 8); m.geo(new T.CylinderGeometry(0.1, 0.13, 0.26, 14).rotateX(1.571).translate(0, 1.6, -0.12), '#2467bb')
  for (const r of [0.18, 0.32, 0.46]) m.geo(new T.TorusGeometry(r, 0.012, 5, 26).translate(0, 1.6, 0.16), '#c5d3dd'); for (let i = 0; i < 10; i++) m.geo(new T.CylinderGeometry(0.008, 0.008, 0.46, 4).translate(0, 0.23, 0).rotateZ(i * 0.628).translate(0, 1.6, 0.16), '#c5d3dd')
  for (let i = 0; i < 3; i++) h.geo(new T.SphereGeometry(0.2, 10, 8).scale(0.6, 1, 0.1).rotateY(0.4).translate(0, 0.22, 0).rotateZ(i * 2.094), '#7fd4ff'); h.bola(0.07, 0, 0, 0.03, '#ffffff', 1, 1, 1, 10); return { corpo: m.junta(), helice: h.junta() }
}
export function radinho() { const m = new Molde(); m.caixa(0.8, 0.46, 0.26, 0, 0.23, 0, '#e2453b', 0.07); for (const s of [-1, 1]) { m.geo(new T.CylinderGeometry(0.15, 0.15, 0.03, 18).rotateX(1.571).translate(s * 0.23, 0.2, 0.135), '#28344c'); m.geo(new T.CylinderGeometry(0.06, 0.06, 0.05, 12).rotateX(1.571).translate(s * 0.23, 0.2, 0.14), '#ffce2e') } m.caixa(0.6, 0.06, 0.02, 0, 0.4, 0.13, '#fff4df', 0.01); m.geo(new T.CylinderGeometry(0.01, 0.01, 0.6, 5).rotateZ(-0.5).translate(0.42, 0.7, -0.08), '#c5d3dd'); m.geo(curva([[-0.34, 0.44, 0], [-0.28, 0.6, 0], [0.28, 0.6, 0], [0.34, 0.44, 0]], 0.025, 12, 6), '#28344c'); return m.junta() }
export function rede() {
  const m = new Molde(); for (const s of [-1, 1]) { m.tubo(0.07, 0.08, 1.9, s * 1.35, 0.95, 0, MAD2, 10); m.geo(curva([[s * 1.35, 1.6, 0], [s * 0.95, 1.12, 0]], 0.02, 2, 5), '#fff4df') }
  const cor = ['#e2453b', '#ffce2e', '#2aa7c9', '#ffffff', '#d8416f']; for (let i = 0; i < 10; i++) { const a = i / 10, b = (i + 1) / 10, y = (u) => 1.12 - Math.sin(u * Math.PI) * 0.62, x = (u) => -0.95 + u * 1.9, l = (u) => 0.06 + Math.sin(u * Math.PI) * 0.34, g = new T.BufferGeometry(), v = []; for (let j = 0; j < 4; j++) { const p = j / 4 * 2 - 1, q = (j + 1) / 4 * 2 - 1, h = (w, u) => y(u) + w * w * 0.2 * Math.sin(u * Math.PI); const A = [x(a), h(p, a), p * l(a)], B = [x(b), h(p, b), p * l(b)], C = [x(b), h(q, b), q * l(b)], D = [x(a), h(q, a), q * l(a)]; v.push(...A, ...D, ...B, ...B, ...D, ...C, ...A, ...B, ...D, ...B, ...C, ...D) } g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); m.geo(g, cor[i % 5]) }
  return m.junta()
}
export function vaso(k = 0) { const m = new Molde(); m.torno([[0.001, 0], [0.2, 0], [0.27, 0.36], [0.31, 0.36], [0.31, 0.44], [0.24, 0.44], [0.22, 0.38], [0.001, 0.38]], ['#e2453b', '#2467bb', '#ffce2e'][k % 3], 0, 0, 0, 18); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.3 + (i % 3) * 0.1; m.geo(new T.SphereGeometry(0.2, 8, 6).scale(0.42, 0.07, 1.25).translate(0, 0, 0.2).rotateX(-0.5 - (i % 3) * 0.32).rotateY(a).translate(0, 0.44, 0), i % 2 ? '#2f9e5b' : '#56bd6a'); void r } return m.junta() }
// açaizeiro: tronco fino, folhas que caem e cacho roxo
export function acaizeiro(alt, curvo) {
  const m = new Molde(), ponta = [curvo, alt, 0]; m.geo(curva([[0, 0, 0], [curvo * 0.2, alt * 0.45, 0], ponta], 0.1, 14, 8), '#b9a58c'); m.geo(new T.CapsuleGeometry(0.11, 0.5, 4, 10).translate(ponta[0], alt + 0.2, 0), '#7fae4a')
  for (let i = 0; i < 9; i++) {
    const a = i * 0.698 + alt, L = 1.75, v = [], N = 9, cai = 0.75 + (i % 3) * 0.28; let pa = null
    for (let k = 0; k <= N; k++) { const u = k / N, r = u * L, y = 0.75 * Math.sin(u * 1.9) - cai * u * u * 1.35, w = 0.34 * Math.sin(Math.min(1, u * 1.15 + 0.08) * Math.PI) + 0.02; const p = [[r, y, 0], [r + 0.1, y - w * 0.55, w], [r + 0.1, y - w * 0.55, -w]]; if (pa) for (const s of [1, 2]) { const q = s === 1 ? [pa[0], pa[s], p[0], p[0], pa[s], p[s]] : [pa[0], p[0], pa[s], p[0], p[s], pa[s]]; for (const z of q) v.push(...z); for (const z of [...q].reverse()) v.push(...z) } pa = p }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); m.geo(g.rotateY(a).translate(ponta[0], alt + 0.42, 0), ['#2f9e5b', '#3fae62', '#25875a'][i % 3])
  }
  for (let i = 0; i < 14; i++) m.bola(0.07, ponta[0] + 0.24 + Math.sin(i * 2.1) * 0.1, alt - 0.12 - i * 0.045, Math.cos(i * 2.6) * 0.12, i % 3 ? '#3b1440' : '#5a2160', 1, 1, 1, 7); return m.junta()
}
export function mangueira() { const m = new Molde(); m.geo(curva([[0, 0, 0], [0.12, 1.3, 0], [0, 2.4, 0]], 0.32, 8, 10), '#8d6248'); const V = ['#2a8a55', '#349a5c', '#237a50', '#4cb06a']; for (const [i, [x, y, z, r]] of [[0, 3.6, 0, 1.45], [-1.25, 3.2, 0.2, 1], [1.3, 3.3, 0.1, 1.05], [0.4, 4.5, 0, 1.05], [-0.6, 4.3, -0.3, 0.95], [0.5, 3.1, 0.9, 0.85]].entries()) m.geo(new T.IcosahedronGeometry(r, 3).scale(1, 0.86, 1).translate(x, y, z), V[i % 4]); for (const [x, y, z] of [[-0.9, 2.75, 1], [0.2, 2.5, 1.65], [1.4, 2.9, 1.05], [0.9, 3.9, 1.05], [-1.6, 3.5, 0.95], [-0.2, 4.1, 1.3]]) m.bola(0.15, x, y, z, '#ffb02e', 0.85, 1.15, 0.85, 10); return m.junta() }
// popopô: o barquinho de madeira que traz a mercadoria
export function barco() {
  const m = new Molde(), casco = (y0, y1, l0, l1, L0, L1, cor) => { const v = [], P = (u, l, L, y) => { const z = (u - 0.5) * L, w = l * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u - 0.42) / 0.58, 2.6)), 0.6); return [w, y + Math.pow(Math.abs(u - 0.42) / 0.58, 3) * 0.34, z] }; for (let i = 0; i < 16; i++) for (const s of [1, -1]) { const a = P(i / 16, l0, L0, y0), b = P((i + 1) / 16, l0, L0, y0), c = P(i / 16, l1, L1, y1), d = P((i + 1) / 16, l1, L1, y1), q = [a, c, b, b, c, d]; for (const p of s > 0 ? q : q.reverse()) v.push(p[0] * s, p[1], p[2]) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); m.geo(g, cor) }
  casco(-0.35, 0.32, 0.5, 0.95, 4.6, 5.2, '#ffffff'); casco(0.32, 0.5, 0.95, 1, 5.2, 5.3, '#e2453b'); casco(0.5, 0.62, 1, 1.02, 5.3, 5.35, '#2467bb'); m.geo(new T.CircleGeometry(1, 28).rotateX(-1.571).scale(0.95, 1, 2.5).translate(0, 0.45, 0.1), '#c08552')
  for (const x of [-0.76, 0.76]) for (const z of [-1.2, 0, 1.2]) m.caixa(0.07, 1.15, 0.07, x, 1.1, z, '#ffffff', 0.02); m.caixa(1.8, 0.1, 3, 0, 1.72, 0, '#2aa7c9', 0.05); m.caixa(1.9, 0.06, 3.1, 0, 1.79, 0, '#fff4df', 0.03); m.caixa(1.3, 0.6, 0.9, 0, 0.8, -0.85, '#ffce2e', 0.05); m.caixa(0.5, 0.42, 0.5, -0.25, 0.68, 0.45, '#c99a63', 0.03); m.caixa(0.55, 0.45, 0.5, 0.35, 0.7, 0.75, '#dcb07a', 0.03); m.tubo(0.06, 0.06, 0.7, 0.4, 2.1, -1, '#5b5468', 8)
  for (const z of [-1, 0.1, 1.2]) m.geo(new T.TorusGeometry(0.2, 0.08, 7, 16).rotateY(1.571).translate(1.03, 0.3, z), '#28344c'); return m.junta()
}
export function trapiche() { const m = new Molde(); for (let i = 0; i < 9; i++) m.caixa(0.3, 0.09, 1.3, -i * 0.34, 0.1, 0, i % 2 ? '#c08552' : '#a9683c', 0.02); for (const x of [-0.2, -1.4, -2.7]) for (const z of [-0.6, 0.6]) m.tubo(0.07, 0.08, 0.9, x, -0.1, z, MAD2, 8); return m.junta() }
// miudezas de mercadinho: garrafões, vassouras no balde, banquinho com ventarola
export function garrafoes() { const m = new Molde(); for (const [x, y, z] of [[0, 0, 0], [0.52, 0, 0.08], [0.24, 0.72, 0.02]]) { m.torno([[0.001, 0], [0.24, 0], [0.25, 0.05], [0.25, 0.44], [0.2, 0.52], [0.07, 0.58], [0.07, 0.68], [0.001, 0.68]], '#6fc3ee', x, y, z, 18); m.tubo(0.08, 0.08, 0.07, x, y + 0.68, z, '#2467bb', 12); for (const h of [0.14, 0.28]) m.tubo(0.262, 0.262, 0.035, x, y + h, z, '#9fdcf8', 18) } return m.junta() }
export function vassouras() { const m = new Molde(); m.torno([[0.001, 0], [0.2, 0], [0.27, 0.42], [0.24, 0.42], [0.001, 0.36]], '#d8416f', 0, 0, 0, 18); for (const [x, r, c, d] of [[-0.08, 0.14, '#ffce2e', '#2f9e5b'], [0.1, -0.12, '#2aa7c9', '#e2453b'], [0, 0.02, '#e2453b', '#ffce2e']]) { const g = new Molde(); g.tubo(0.025, 0.025, 1.3, 0, 0.75, 0, c, 7); g.caixa(0.3, 0.08, 0.1, 0, 1.42, 0, c, 0.03); g.caixa(0.32, 0.2, 0.12, 0, 1.55, 0, d, 0.04); for (const q of g.p) m.p.push(q.rotateZ(r).translate(x, 0.05, x * 0.6)) } return m.junta() }
export function banquinho() { const m = new Molde(); for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) m.caixa(0.07, 0.5, 0.07, x, 0.25, z, MAD2, 0.02); m.caixa(0.5, 0.08, 0.5, 0, 0.53, 0, '#2aa7c9', 0.03); return m.junta() }
