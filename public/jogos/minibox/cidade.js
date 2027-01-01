// A cidadezinha em volta da loja. Tudo fosco, com cara de maquete pintada à mão.
import * as T from 'three'
import { Molde, curva } from './produtos.js'
import { flor } from './moveis.js'
const TERRA = '#dd714e', CREME = '#fceed6', MADEIRA = '#b7794b', FERRO = '#526086', FOLHA = ['#86b76e', '#9fc97e', '#73a563', '#b8d489'], FLORES = ['#f58682', '#ffcb5c', '#fff6e6', '#ba9cd9', '#faa77f']
const PAREDES = ['#fadeaf', '#eeae9e', '#bbd0af', '#a7c4d8', '#f9d17c', '#d2b8da', '#f8e8ce', '#e99879'], TELHAS = ['#cc5d40', '#96576b', '#5f7a9a', '#809975', '#de8645']
const cor = (c, k) => '#' + new T.Color(c).lerp(new T.Color(k > 0 ? '#fffaf0' : '#512f61'), Math.abs(k)).getHexString()
const dado = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647

const MUNDO = (s) => s.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;\nvarying vec3 vCima;').replace('#include <begin_vertex>', `#include <begin_vertex>
 vec4 mm = vec4(transformed, 1.); vec3 nn = normal;
#ifdef USE_INSTANCING
 mm = instanceMatrix * mm; nn = mat3(instanceMatrix) * nn;
#endif
 vMundo = (modelMatrix * mm).xyz; vCima = normalize(mat3(modelMatrix) * nn);`)
const RUIDO = `float g3(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(g3(i), g3(i + vec3(1,0,0)), f.x), mix(g3(i + vec3(0,1,0)), g3(i + vec3(1,1,0)), f.x), f.y), mix(mix(g3(i + vec3(0,0,1)), g3(i + vec3(1,0,1)), f.x), mix(g3(i + vec3(0,1,1)), g3(i + vec3(1,1,1)), f.x), f.y), f.z); }`
// móveis e produtos: pintura com grão, lado de baixo mais escuro e o pé assentado no chão
export function pintura(m) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = MUNDO(s.vertexShader)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMundo;
varying vec3 vCima;
${RUIDO}`).replace('#include <color_fragment>', `#include <color_fragment>
 diffuseColor.rgb *= .94 + .09 * ruido(vMundo * 2.3) + .05 * ruido(vMundo * 17.);
 diffuseColor.rgb *= mix(vec3(.8, .72, .84), vec3(1.05), smoothstep(-.9, .7, vCima.y));
 diffuseColor.rgb *= mix(vec3(.62, .52, .68), vec3(1.), smoothstep(-.05, .62, vMundo.y));`)
  }
  m.customProgramCacheKey = () => 'pintura'; return m
}
// folha balança: quanto mais alta, mais o vento leva
const VENTO = { value: 0 }, FORCA = { value: 1 }
function ventoso(m) {
  const antes = m.onBeforeCompile
  m.onBeforeCompile = (s) => { s.uniforms.uT = VENTO; s.uniforms.uF = FORCA; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uF;').replace('#include <begin_vertex>', `#include <begin_vertex>
 float alto = max(0., transformed.y - .25), on = transformed.x * .55 + transformed.z * .4;
 transformed.x += (sin(uT * 1.25 + on) * .03 + sin(uT * 3.1 + on * 3.) * .012) * alto * uF; transformed.z += cos(uT * 1.05 + on) * .018 * alto * uF;`); antes(s) }
  m.customProgramCacheKey = () => 'ventoso'; return m
}
// fosco: sem brilho, com grão de tinta e o pé mais escuro
export function fosco(mapa, extra = {}, chao = true) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, map: mapa, roughness: 1, ...extra })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 mm = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n mm = instanceMatrix * mm;\n#endif\n vMundo = (modelMatrix * mm).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMundo;
${RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 diffuseColor.rgb *= .93 + .1 * ruido(vMundo * 1.7) + .05 * ruido(vMundo * 13.);${chao ? '\n diffuseColor.rgb *= mix(vec3(.8, .74, .84), vec3(1.), smoothstep(-.05, .75, vMundo.y));' : ''}`)
  }
  return m
}

const cx = (m, w, h, d, x, y, z, c, r = 0.03) => m.geo(new T.BoxGeometry(w, h, d).translate(x, y, z), c) && r
function toldo(m, w, x, y, z, c, prof = 0.75) { const n = Math.round(w / 0.24), t = w / n; for (let i = 0; i < n; i++) { const k = i % 2 ? CREME : c, px = x - w / 2 + (i + 0.5) * t; m.geo(new T.BoxGeometry(t, 0.05, prof).rotateX(0.5).translate(px, y, z + prof * 0.42), k); m.geo(new T.CylinderGeometry(t / 2, t / 2, 0.04, 10, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(px, y - prof * 0.24 - 0.02, z + prof * 0.86), k) } }
// símbolo da plaquinha pendurada na loja: dá pra entender sem ler
const SIMBOLO = {
  pao(m, x, y, z) { m.bola(0.17, x, y, z, '#f19e44', 1.5, 0.8, 0.5, 10); for (const k of [-0.1, 0, 0.1]) m.geo(new T.BoxGeometry(0.03, 0.13, 0.04).rotateZ(-0.5).translate(x + k, y + 0.03, z + 0.085), '#ffd89a') },
  cafe(m, x, y, z) { m.tubo(0.13, 0.09, 0.18, x, y, z, CREME, 12); m.geo(new T.TorusGeometry(0.06, 0.02, 6, 12).translate(x + 0.15, y, z), CREME); m.tubo(0.11, 0.11, 0.01, x, y + 0.09, z, '#9b5837', 12) },
  livro(m, x, y, z) { for (const s of [-1, 1]) m.geo(new T.BoxGeometry(0.19, 0.24, 0.04).rotateY(s * 0.35).translate(x + s * 0.09, y, z), s > 0 ? '#dd714e' : '#ec8a65'); m.geo(new T.BoxGeometry(0.02, 0.24, 0.05).translate(x, y, z + 0.03), CREME) },
  flor(m, x, y, z) { for (let i = 0; i < 6; i++) m.bola(0.07, x + Math.cos(i * 1.047) * 0.11, y + Math.sin(i * 1.047) * 0.11, z, '#f58682', 1, 1, 0.5, 8); m.bola(0.07, x, y, z + 0.03, '#ffcb5c', 1, 1, 0.6, 8) },
  tesoura(m, x, y, z) { for (const s of [-1, 1]) { m.geo(new T.BoxGeometry(0.035, 0.26, 0.03).rotateZ(s * 0.35).translate(x + s * 0.02, y + 0.05, z), FERRO); m.geo(new T.TorusGeometry(0.055, 0.02, 6, 12).translate(x + s * 0.075, y - 0.12, z), '#dd714e') } },
  peixe(m, x, y, z) { m.bola(0.14, x, y, z, '#7aa4bf', 1.4, 0.8, 0.4, 10); m.geo(new T.ConeGeometry(0.1, 0.14, 4).rotateZ(-1.571).scale(1, 1, 0.4).translate(x - 0.22, y, z), '#7aa4bf') },
  carta(m, x, y, z) { m.geo(new T.BoxGeometry(0.34, 0.23, 0.05).translate(x, y, z), CREME); for (const s of [-1, 1]) m.geo(new T.BoxGeometry(0.2, 0.025, 0.06).rotateZ(s * 0.6).translate(x + s * 0.08, y + 0.05, z), '#dd714e') },
}
// prédio: a frente olha pra +z e o pé fica em y = 0. J recebe os vidros, que acendem à noite
function predio(o, r) {
  const { w, d = 2.6, h = 2, p, t, teto = 'agua', loja, tenda = '#dd714e' } = o, m = new Molde(), v = new Molde(), A = 1.55, H = 0.25 + h * A, claro = cor(p, 0.35), f = d / 2, moldura = CREME
  cx(m, w, H, d, 0, H / 2, 0, p); cx(m, w + 0.1, 0.24, d + 0.1, 0, 0.12, 0, cor(p, -0.28)); for (let i = 1; i <= h; i++) cx(m, w + 0.12, 0.1, d + 0.12, 0, 0.25 + i * A - 0.03, 0, claro); for (const s of [-1, 1]) cx(m, 0.14, H, 0.14, s * (w / 2 - 0.04), H / 2, f, claro)
  const janela = (x, y, z, ry = 0, jardineira = r() < 0.55, veneziana = r() < 0.6) => { const g = new Molde(), q = new Molde(); cx(g, 0.62, 0.82, 0.08, 0, 0, 0.02, moldura); q.geo(new T.BoxGeometry(0.48, 0.68, 0.05).translate(0, 0, 0.05), '#f7f7f7'); cx(g, 0.04, 0.68, 0.05, 0, 0, 0.07, moldura); cx(g, 0.48, 0.04, 0.05, 0, 0.06, 0.07, moldura); cx(g, 0.74, 0.07, 0.17, 0, -0.44, 0.06, claro); cx(g, 0.7, 0.07, 0.12, 0, 0.45, 0.04, claro)
    if (veneziana) for (const s of [-1, 1]) { cx(g, 0.24, 0.78, 0.05, s * 0.45, 0, 0.03, t); for (let i = 0; i < 4; i++) cx(g, 0.18, 0.035, 0.02, s * 0.45, -0.25 + i * 0.17, 0.065, cor(t, 0.25)) } if (jardineira) { cx(g, 0.66, 0.15, 0.2, 0, -0.42, 0.17, MADEIRA); for (let i = 0; i < 4; i++) { g.bola(0.1, -0.24 + i * 0.16, -0.32, 0.18, FOLHA[i % 4], 1, 0.8, 1, 6); const c = FLORES[Math.floor(r() * 5)]; g.bola(0.06, -0.24 + i * 0.16, -0.24, 0.24, c, 1, 0.8, 1, 6) } }
    for (const [a, b] of [[g, m], [q, v]]) for (const k of a.p) b.p.push(k.rotateY(ry).translate(x, y, z)) }
  const n = Math.max(1, Math.round(w / 1.25)); for (let a = loja ? 1 : 0; a < h; a++) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n); if (!a && !loja && i === Math.floor(n / 2)) continue; janela(x, 0.25 + a * A + 0.83, f) }
  for (let a = 0; a < h; a++) for (const z of d > 2.2 ? [-d / 4, d / 4] : [0]) janela(w / 2, 0.25 + a * A + 0.83, z, Math.PI / 2, false)
  if (loja) { // vitrine, porta, toldo e plaquinha
    cx(m, w - 0.3, 1.24, 0.07, 0, 0.86, f + 0.02, cor(tenda, -0.12)); const vw = w - 1.25; v.geo(new T.BoxGeometry(vw, 0.82, 0.05).translate(-0.4, 0.94, f + 0.06), '#f7f7f7'); for (let i = 0; i <= 2; i++) cx(m, 0.05, 0.84, 0.05, -0.4 - vw / 2 + i * vw / 2, 0.94, f + 0.085, moldura); cx(m, vw + 0.1, 0.07, 0.2, -0.4, 0.5, f + 0.1, moldura); v.geo(new T.BoxGeometry(0.4, 0.72, 0.05).translate(w / 2 - 0.5, 0.96, f + 0.07), '#f7f7f7'); cx(m, 0.56, 0.05, 0.05, w / 2 - 0.5, 1.36, f + 0.08, moldura); for (const s of [-1, 1]) cx(m, 0.06, 1.15, 0.06, w / 2 - 0.5 + s * 0.26, 0.8, f + 0.08, moldura); m.bola(0.035, w / 2 - 0.68, 0.7, f + 0.12, '#ffcb5c', 1, 1, 1, 6)
    toldo(m, w - 0.1, 0, 1.72, f, tenda); m.geo(curva([[w / 2 - 0.02, 2.15, f - 0.1], [w / 2 + 0.02, 2.2, f + 0.62]], 0.02, 3, 5), FERRO); m.geo(new T.CylinderGeometry(0.3, 0.3, 0.06, 20).rotateX(Math.PI / 2).translate(w / 2 - 0.36, 2.02, f + 0.6), cor(tenda, -0.2)); m.geo(new T.CylinderGeometry(0.26, 0.26, 0.07, 20).rotateX(Math.PI / 2).translate(w / 2 - 0.36, 2.02, f + 0.605), cor(tenda, 0.45)); SIMBOLO[loja](m, w / 2 - 0.36, 2.02, f + 0.66)
    for (let i = 0; i < 3; i++) { const x = -w / 2 + 0.35 + i * 0.42; if (r() < 0.75) { m.tubo(0.13, 0.1, 0.22, x, 0.13, f + 0.5, [TERRA, '#7aa4bf', '#f8c156'][i], 9); m.bola(0.18, x, 0.36, f + 0.5, FOLHA[i], 1, 1, 1, 8); flor(m, x + 0.05, 0.52, f + 0.55, FLORES[i], 0.07) } }
  } else { cx(m, 0.66, 1.2, 0.08, 0, 0.72, f + 0.02, moldura); cx(m, 0.52, 1.1, 0.07, 0, 0.67, f + 0.05, t); cx(m, 0.36, 0.3, 0.03, 0, 0.92, f + 0.09, cor(t, 0.25)); m.bola(0.035, 0.17, 0.62, f + 0.1, '#ffcb5c', 1, 1, 1, 6); cx(m, 0.86, 0.1, 0.42, 0, 0.05, f + 0.2, cor(p, -0.2)); m.geo(new T.BoxGeometry(0.9, 0.06, 0.45).rotateX(0.3).translate(0, 1.44, f + 0.2), t); for (const s of [-1, 1]) { m.tubo(0.12, 0.09, 0.2, s * 0.56, 0.1, f + 0.24, TERRA, 9); m.bola(0.17, s * 0.56, 0.34, f + 0.24, FOLHA[1], 1, 1.25, 1, 8) } }
  // telhados
  if (teto === 'agua') { const L = f / Math.cos(0.72) + 0.26, k = 5; for (const s of [-1, 1]) for (let i = 0; i < k; i++) m.geo(new T.BoxGeometry(w + 0.4, 0.09, L / k + 0.07).rotateX(s * 0.72).translate(0, H + (f + 0.2) * 0.877 - (i + 0.5) * L / k * 0.66 + 0.05, s * (i + 0.5) * L / k * 0.752), i % 2 ? t : cor(t, 0.1)); m.geo(new T.CylinderGeometry(0.08, 0.08, w + 0.44, 7).rotateZ(1.571).translate(0, H + (f + 0.2) * 0.877 + 0.05, 0), cor(t, 0.22)); const g = new T.Shape([[-f, 0], [f, 0], [0, f * 0.877]].map((q) => new T.Vector2(...q))); for (const s of [-1, 1]) m.geo(new T.ExtrudeGeometry(g, { depth: 0.1, bevelEnabled: false }).rotateY(1.571).translate(s * (w / 2 - 0.05) - 0.05, H, 0), p)
    if (w > 2.6) { const y = H + 0.62, z = f * 0.55; cx(m, 0.78, 0.76, 0.9, 0, y, z - 0.1, p); v.geo(new T.BoxGeometry(0.42, 0.42, 0.05).translate(0, y, z + 0.37), '#f7f7f7'); cx(m, 0.56, 0.05, 0.06, 0, y - 0.25, z + 0.38, moldura); for (const s of [-1, 1]) { cx(m, 0.05, 0.5, 0.06, s * 0.24, y, z + 0.38, moldura); m.geo(new T.BoxGeometry(0.62, 0.08, 1.1).rotateZ(s * -0.62).translate(s * 0.24, y + 0.5, z - 0.1), cor(t, 0.12)) } } }
  if (teto === 'quatro') { const g = new T.CylinderGeometry(0.22, 0.75, 1.15, 4, 4).rotateY(0.785); m.geo(g.scale((w + 0.4) / 1.06, 1, (d + 0.4) / 1.06).translate(0, H + 0.6, 0), t); for (let i = 0; i < 4; i++) { const q = 1 - i * 0.22; cx(m, (w + 0.44) * q, 0.05, (d + 0.44) * q, 0, H + 0.08 + i * 0.27, 0, cor(t, 0.14)) } }
  if (teto === 'reto') { cx(m, w + 0.2, 0.26, d + 0.2, 0, H + 0.13, 0, claro); cx(m, w - 0.2, 0.1, d - 0.2, 0, H + 0.24, 0, cor(p, -0.15)); m.tubo(0.36, 0.36, 0.5, -w / 4, H + 0.6, -0.3, MADEIRA, 14); m.geo(new T.ConeGeometry(0.44, 0.26, 14).translate(-w / 4, H + 0.98, -0.3), t); for (const s of [-1, 1]) m.tubo(0.03, 0.03, 0.3, -w / 4 + s * 0.24, H + 0.3, -0.3, FERRO, 5); for (let i = 0; i < 3; i++) { cx(m, 0.36, 0.2, 0.36, w / 5 + i * 0.44 - 0.3, H + 0.38, 0.45, TERRA); m.bola(0.21, w / 5 + i * 0.44 - 0.3, H + 0.6, 0.45, FOLHA[i], 1, 1, 1, 8) } }
  if (teto === 'escada') { const k = 4; cx(m, w + 0.16, 0.14, d + 0.16, 0, H + 0.05, 0, claro); for (let i = 0; i < k; i++) { cx(m, w * (1 - i * 0.24), 0.4, 0.22, 0, H + 0.2 + i * 0.4, f - 0.08, p); cx(m, w * (1 - i * 0.24) + 0.08, 0.08, 0.3, 0, H + 0.42 + i * 0.4, f - 0.08, claro) } v.geo(new T.CylinderGeometry(0.2, 0.2, 0.05, 14).rotateX(1.571).translate(0, H + 0.62, f + 0.05), '#f7f7f7'); for (const s of [-1, 1]) m.geo(new T.BoxGeometry(w * 0.6, 0.1, d).rotateZ(s * -0.7).translate(s * w * 0.23, H + 0.72, -0.12), t) }
  let ch = null; if (teto !== 'reto' && r() < 0.7) { const x = -w / 4, y = H + 0.95; cx(m, 0.36, 1, 0.36, x, y, -0.35, cor(TERRA, -0.05)); cx(m, 0.46, 0.1, 0.46, x, y + 0.5, -0.35, CREME); m.tubo(0.09, 0.09, 0.18, x, y + 0.62, -0.35, TERRA, 8); ch = [x, y + 0.8, -0.35] }
  return { m, v, ch }
}
function arvore(m, x, z, k, s, r) {
  const g = new Molde(), F = ['#86b76e', '#e89683', '#b2c96a', '#6c9d6f'][k % 4]
  if (k % 4 === 3) { g.tubo(0.09, 0.12, 0.5, 0, 0.25, 0, MADEIRA, 7); for (let i = 0; i < 4; i++) g.geo(new T.ConeGeometry(0.72 - i * 0.15, 0.85, 9).rotateY(i).translate(0, 0.85 + i * 0.48, 0), cor(F, i * 0.07)) }
  else { g.geo(curva([[0, 0, 0], [0.05, 0.6, 0], [0, 1.2, 0.03]], 0.11, 4, 7), MADEIRA); g.geo(curva([[0, 0.8, 0], [0.22, 1.1, 0.05], [0.4, 1.35, 0.05]], 0.055, 3, 5), MADEIRA); for (let i = 0; i < 15; i++) { const a = i * 2.4, n = i / 15, q = Math.sin(Math.min(1, n * 1.15 + 0.12) * Math.PI) * 0.62, y = 2.55 - n * 1.15; g.geo(new T.IcosahedronGeometry(0.34 + (i % 3) * 0.07, 1).scale(1.1, 0.82, 1.1).translate(Math.cos(a) * q, y, Math.sin(a) * q), cor(F, [0, 0.14, -0.1, 0.24][i % 4])) } }
  const a = r() * 6; for (const q of g.p) m.p.push(q.rotateY(a).scale(s, s, s).translate(x, 0, z))
}
const arbusto = (m, x, z, s = 1, c = 0) => { for (const [a, b, q] of [[0, 0, 0.32], [0.26, 0.06, 0.24], [-0.25, 0.04, 0.26]]) m.geo(new T.IcosahedronGeometry(q * s, 1).scale(1, 0.85, 1).translate(x + a * s, q * s * 0.6, z + b * s), cor(FOLHA[c % 4], a ? 0.1 : 0)); if (c % 2) for (let i = 0; i < 4; i++) flor(m, x - 0.24 * s + i * 0.16 * s, 0.42 * s, z + 0.2 * s, FLORES[(c + i) % 5], 0.06) }
function poste(m, v, x, z) { m.tubo(0.13, 0.17, 0.16, x, 0.08, z, FERRO, 8); m.tubo(0.045, 0.055, 2.1, x, 1.1, z, FERRO, 7); m.geo(curva([[x - 0.3, 1.95, z], [x - 0.28, 2.12, z], [x, 2.1, z], [x + 0.28, 2.12, z], [x + 0.3, 1.95, z]], 0.022, 10, 5), FERRO); for (const s of [-1, 1]) { v.bola(0.12, x + s * 0.3, 1.86, z, '#f7f7f7', 1, 1.1, 1, 9); m.geo(new T.ConeGeometry(0.16, 0.1, 9).translate(x + s * 0.3, 2.01, z), FERRO) } m.tubo(0.02, 0.05, 0.16, x, 2.22, z, FERRO, 6); for (const s of [-1, 1]) { m.geo(new T.SphereGeometry(0.13, 8, 5, 0, 6.3, 1.4, 1.75).translate(x + s * 0.16, 1.5, z), MADEIRA); m.bola(0.13, x + s * 0.16, 1.52, z, FOLHA[1], 1, 0.7, 1, 7); m.bola(0.05, x + s * 0.16 + 0.05, 1.6, z + 0.07, FLORES[s > 0 ? 0 : 1], 1, 1, 1, 6); m.bola(0.05, x + s * 0.16 - 0.06, 1.58, z + 0.05, FLORES[4], 1, 1, 1, 6) } }
function banco(m, x, z, ry) { const g = new Molde(); for (const s of [-0.5, 0.5]) { cx(g, 0.07, 0.32, 0.38, s, 0.16, 0, FERRO); cx(g, 0.07, 0.42, 0.06, s, 0.5, -0.18, FERRO) } for (const q of [-0.12, 0.02, 0.16]) cx(g, 1.3, 0.05, 0.11, 0, 0.35, q, MADEIRA); for (const y of [0.52, 0.66]) cx(g, 1.3, 0.1, 0.05, 0, y, -0.2, MADEIRA); for (const q of g.p) m.p.push(q.rotateY(ry).translate(x, 0, z)) }
function mesinha(m, x, z, c) { m.tubo(0.34, 0.34, 0.05, x, 0.6, z, CREME, 16); m.tubo(0.03, 0.03, 1.75, x, 0.9, z, FERRO, 6); m.tubo(0.18, 0.2, 0.05, x, 0.03, z, FERRO, 10); for (let i = 0; i < 8; i++) m.geo(new T.ConeGeometry(0.78, 0.32, 3, 1, true, i * Math.PI / 4, Math.PI / 4).translate(x, 1.78, z), i % 2 ? CREME : c); for (const a of [0.6, 2.7, 4.7]) { const px = x + Math.cos(a) * 0.6, pz = z + Math.sin(a) * 0.6; m.tubo(0.16, 0.16, 0.05, px, 0.34, pz, c, 10); m.tubo(0.025, 0.025, 0.33, px, 0.17, pz, FERRO, 5) } m.tubo(0.05, 0.04, 0.08, x + 0.12, 0.66, z + 0.08, '#f7f7f7', 8); m.bola(0.06, x - 0.12, 0.65, z + 0.1, '#f19e44', 1, 0.7, 1, 7) }
// carrinho ou kombi: a frente olha pra +x
export function carro(c, kombi) { const m = new Molde(), v = new Molde(), T2 = cor(c, 0.5); if (kombi) { m.caixa(2.1, 0.62, 0.95, 0, 0.55, 0, c, 0.18); m.caixa(2.06, 0.62, 0.9, -0.02, 1.02, 0, T2, 0.2); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) v.geo(new T.BoxGeometry(0.38, 0.3, 0.03).translate(-0.72 + i * 0.46, 1.08, s * 0.45), '#f7f7f7'); v.geo(new T.BoxGeometry(0.03, 0.34, 0.7).translate(1.0, 1.06, 0), '#f7f7f7'); m.caixa(1.3, 0.06, 0.7, -0.1, 1.38, 0, MADEIRA, 0.02); m.caixa(0.5, 0.22, 0.4, -0.4, 1.5, 0, '#ebaf68', 0.03); m.caixa(0.36, 0.28, 0.34, 0.1, 1.52, 0.05, TERRA, 0.04) } else { m.caixa(1.75, 0.4, 0.86, 0, 0.42, 0, c, 0.17); m.caixa(0.98, 0.42, 0.76, -0.12, 0.76, 0, T2, 0.17); for (const s of [-1, 1]) for (const x of [-0.34, 0.1]) v.geo(new T.BoxGeometry(0.36, 0.24, 0.03).translate(x, 0.8, s * 0.38), '#f7f7f7'); v.geo(new T.BoxGeometry(0.03, 0.26, 0.58).translate(0.37, 0.79, 0), '#f7f7f7') } const q = kombi ? 0.66 : 0.54, f = kombi ? 1.05 : 0.87; for (const x of [-q, q]) for (const s of [-1, 1]) { m.geo(new T.CylinderGeometry(0.2, 0.2, 0.14, 14).rotateX(1.571).translate(x, 0.2, s * 0.42), '#4b435f'); m.geo(new T.CylinderGeometry(0.1, 0.1, 0.16, 10).rotateX(1.571).translate(x, 0.2, s * 0.42), CREME) } for (const s of [-1, 1]) { v.bola(0.08, f, kombi ? 0.6 : 0.46, s * 0.28, '#f7f7f7', 0.5, 1, 1, 8); m.bola(0.06, -f, 0.46, s * 0.3, '#e04a39', 0.5, 1, 1, 6) } m.caixa(0.06, 0.09, 0.8, f + 0.02, 0.28, 0, CREME, 0.02); return [m.junta(), v.junta()] }
export function bondinho() { const m = new Molde(), v = new Molde(), c = '#dd714e'; m.caixa(4.2, 0.72, 1.1, 0, 0.62, 0, c, 0.12); m.caixa(4.22, 0.1, 1.12, 0, 0.98, 0, '#ffcb5c', 0.03); m.caixa(4.1, 0.78, 1.02, 0, 1.36, 0, CREME, 0.1); m.caixa(4.4, 0.14, 1.2, 0, 1.82, 0, cor(c, -0.15), 0.06); m.caixa(3.2, 0.2, 0.7, 0, 1.96, 0, CREME, 0.07); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) v.geo(new T.BoxGeometry(0.42, 0.5, 0.03).translate(-1.65 + i * 0.55, 1.38, s * 0.51), '#f7f7f7'); for (const s of [-1, 1]) { v.geo(new T.BoxGeometry(0.03, 0.5, 0.74).translate(s * 2.05, 1.38, 0), '#f7f7f7'); v.bola(0.1, s * 2.12, 0.72, 0, '#f7f7f7', 0.5, 1, 1, 9); m.caixa(0.12, 0.12, 1, s * 2.12, 0.34, 0, FERRO, 0.03) } for (const x of [-1.2, -0.7, 0.7, 1.2]) for (const s of [-1, 1]) m.geo(new T.CylinderGeometry(0.19, 0.19, 0.1, 12).rotateX(1.571).translate(x, 0.19, s * 0.42), '#4b435f'); m.geo(curva([[-0.3, 2.05, 0], [0.1, 2.4, 0], [-0.2, 2.66, 0]], 0.025, 8, 5), FERRO); return [m.junta(), v.junta()] }

export function construirCidade({ L, D, mapa, tela, leve }) {
  const g = new T.Group(), r = dado(4177), perto = new Molde(), longe = new Molde(), vP = new Molde(), verde = new Molde(), fum = [], mat = fosco(mapa), vidro = new T.MeshStandardMaterial({ color: '#8badc7', roughness: 0.75, emissive: '#ffca79', emissiveIntensity: 0 })
  const X0 = -24, X1 = L + 24, RT = -5.2, FR = D + 2.4            // rua de trás e rua da frente
  const por = (o, x, z, ry = 0, alvo = perto) => { const q = predio(o, r), a = new T.Matrix4().makeRotationY(ry).setPosition(x, 0, z); for (const k of q.m.p) alvo.p.push(k.applyMatrix4(a)); for (const k of q.v.p) vP.p.push(k.applyMatrix4(a)); if (q.ch) fum.push(new T.Vector3(...q.ch).applyMatrix4(a)) }
  /* chão: grama, calçamento, trilho e ruas num desenho só */
  const P = 26, W = X1 - X0, Z0 = -20, Z1 = D + 13, H = Z1 - Z0, chao = tela(Math.round(W * P), Math.round(H * P), (c, w, h) => {
    const X = (x) => (x - X0) * P, Z = (z) => (z - Z0) * P, ret = (x0, z0, x1, z1, k) => { c.fillStyle = k; c.fillRect(X(x0), Z(z0), (x1 - x0) * P, (z1 - z0) * P) }, pedra = (x0, z0, x1, z1, q, cs) => { ret(x0, z0, x1, z1, cs[0]); for (let z = z0, l = 0; z < z1 - 0.01; z += q * 0.62, l++) for (let x = x0 - (l % 2) * q / 2; x < x1; x += q) { c.fillStyle = cs[1 + Math.floor(r() * (cs.length - 1))]; const a = Math.max(x, x0), b = Math.min(x + q, x1); if (b - a > 0.05) { c.beginPath(); c.roundRect(X(a) + 1, Z(z) + 1, (b - a) * P - 2, Math.min(q * 0.62, z1 - z) * P - 2, 4); c.fill() } } }
    ret(X0, Z0, X1, Z1, '#9fd487'); for (let i = 0; i < 2600; i++) { c.fillStyle = ['rgba(255,250,220,.10)', 'rgba(70,110,70,.10)', 'rgba(255,240,180,.12)'][i % 3]; c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 16, 2 + r() * 7, r() * 3, 0, 7); c.fill() }
    const CAL = ['#f3dcb8', '#f9e6c6', '#f7e2c0', '#fbeacd', '#f6e0bd'], RUA = ['#b3a9bd', '#bcb2c5', '#b8aec1', '#c0b7c9']
    pedra(X0, RT - 2.6, X1, RT - 1.4, 0.7, CAL); pedra(X0, RT - 1.4, X1, RT + 1.4, 0.42, RUA); pedra(X0, RT + 1.4, X1, RT + 2.5, 0.7, CAL)
    pedra(-6.2, RT + 2.4, -4.4, FR, 0.42, RUA); pedra(-4.4, RT + 2.4, -0.3, D, 0.7, CAL); pedra(-7.4, RT + 2.4, -6.2, FR, 0.7, CAL)
    pedra(X0, D, X1, FR, 0.7, CAL); pedra(X0, FR, X1, FR + 3, 0.42, RUA); pedra(X0, FR + 3, X1, FR + 4.4, 0.7, CAL)
    for (const z of [RT - 0.35, RT + 0.35]) { ret(X0, z - 0.05, X1, z + 0.05, '#83768a') } for (const z of [RT - 1.4, RT + 1.4, FR, FR + 3]) ret(X0, z - 0.07, X1, z + 0.07, '#f9ecd9')
    // praça redonda à direita
    const px = L + 6.2, pz = D * 0.42; ret(L + 0.9, RT + 2.4, L + 1.9, D, '#ebd3b8'); pedra(L + 1.9, pz - 0.7, L + 4, pz + 0.7, 0.6, CAL); for (let q = 3.4; q > 0; q -= 0.42) { c.fillStyle = q % 0.84 < 0.42 ? '#eed7bd' : '#e5caad'; c.beginPath(); c.arc(X(px), Z(pz), q * P, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,90,90,.16)'; c.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; c.beginPath(); c.moveTo(X(px) + Math.cos(a) * (q - 0.42) * P, Z(pz) + Math.sin(a) * (q - 0.42) * P); c.lineTo(X(px) + Math.cos(a) * q * P, Z(pz) + Math.sin(a) * q * P); c.stroke() } }
    c.fillStyle = '#fcefdd'; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(X(L / 2 - 1.35 + i * 0.48), Z(FR + 0.3), 0.3 * P, 2.4 * P, 4); c.fill() }     // faixa na porta
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.fillStyle = 'rgba(90,60,90,.06)'; c.beginPath(); c.ellipse(X(-5.3), Z(-1 + i * 3), 0.9 * P, 0.5 * P, s, 0, 7); c.fill() }
  })
  const pl = new T.Mesh(new T.PlaneGeometry(W, H).rotateX(-1.571).translate((X0 + X1) / 2, -0.012, (Z0 + Z1) / 2), new T.MeshStandardMaterial({ map: chao, roughness: 1 })); pl.receiveShadow = true; g.add(pl)
  const campo = new T.Mesh(new T.PlaneGeometry(320, 320).rotateX(-1.571).translate(L / 2, -0.06, D / 2), new T.MeshStandardMaterial({ color: '#a3d58b', roughness: 1 })); campo.receiveShadow = true; g.add(campo)

  /* fileira de trás, de frente pra gente */
  const LOJAS = ['pao', 'livro', 'cafe', 'flor', 'tesoura', 'peixe', 'carta'], TETOS = ['agua', 'escada', 'quatro', 'agua', 'reto', 'escada'], TOLDOS = ['#dd714e', '#809975', '#5f7a9a', '#f8c156', '#b56c8c']; let x = X0 + 2, i = 0
  while (x < X1 - 2) { const w = 2.5 + [0.7, 0, 1.1, 0.4, 0.9][i % 5], meio = x > -10 && x < L + 9; if (Math.abs(x + w / 2 - (L + 13.5)) > 1.2) por({ w, h: [2, 3, 2, 3, 2, 2, 3][i % 7], p: PAREDES[(i * 3 + 1) % 8], t: TELHAS[(i * 2) % 5], teto: TETOS[i % 6], loja: i % 3 !== 2 ? LOJAS[(i * 2) % 7] : null, tenda: TOLDOS[(i * 3) % 5] }, x + w / 2, RT - 4, 0, meio ? perto : longe); x += w + (i % 4 === 3 ? 1.1 : 0.12); i++ }
  if (!leve) for (let k = 0, q = X0 + 3; q < X1 - 3; q += 3.9, k++) por({ w: 3, d: 2.4, h: 3 + (k % 2), p: PAREDES[(k * 5 + 2) % 8], t: TELHAS[(k + 1) % 5], teto: TETOS[(k + 2) % 6] }, q, RT - 8.6, 0, longe)
  // esquina da esquerda, de frente pra loja
  por({ w: 3.3, h: 2, p: '#f9d17c', t: '#96576b', teto: 'escada', loja: 'cafe', tenda: '#809975' }, -8.9, 0.1, Math.PI / 2); por({ w: 2.8, h: 3, p: '#a7c4d8', t: '#cc5d40', teto: 'agua' }, -8.9, 3.3, Math.PI / 2); por({ w: 3.2, h: 2, p: '#eeae9e', t: '#5f7a9a', teto: 'quatro', loja: 'livro', tenda: '#b56c8c' }, -8.9, 6.6, Math.PI / 2); if (D > 9) por({ w: 2.6, h: 2, p: '#f8e8ce', t: '#809975', teto: 'agua' }, -8.9, 9.7, Math.PI / 2)
  for (const [a, b, k] of [[-13, 0.5, 1], [-13, 4.6, 4], [-13.2, 8.6, 6], [L + 13, 1.5, 3], [L + 16.6, -0.4, 0], [L + 14.4, 6, 5]]) por({ w: 3, h: 2 + (k % 2), p: PAREDES[k], t: TELHAS[k % 5], teto: TETOS[k % 4] }, a, b, a < 0 ? Math.PI / 2 : 0, longe)
  // torre do relógio no fim da rua
  { const m = perto, a = L + 13.5 > 24 ? L + 8 : L + 13.5, tx = Math.min(a, L + 9.5), z = RT - 7.4; cx(m, 2, 6.4, 2, tx, 3.2, z, '#f8e8ce'); for (const y of [0.2, 2.6, 4.6, 6.3]) cx(m, 2.24, 0.2, 2.24, tx, y, z, '#e99879'); m.geo(new T.ConeGeometry(1.75, 2.1, 4).rotateY(0.785).translate(tx, 7.5, z), '#5f7a9a'); m.bola(0.14, tx, 8.65, z, '#ffcb5c', 1, 1, 1, 8); for (const [ry, dx, dz] of [[0, 0, 1.03], [Math.PI / 2, 1.03, 0]]) { m.geo(new T.CylinderGeometry(0.66, 0.66, 0.08, 24).rotateX(1.571).rotateY(ry).translate(tx + dx, 5.45, z + dz), '#e99879'); m.geo(new T.CylinderGeometry(0.56, 0.56, 0.1, 24).rotateX(1.571).rotateY(ry).translate(tx + dx, 5.45, z + dz), CREME); for (const [an, q] of [[0.5, 0.34], [-1.1, 0.44]]) m.geo(new T.BoxGeometry(0.05, q, 0.04).translate(0, q / 2, 0.08).rotateZ(an).rotateY(ry).translate(tx + dx, 5.45, z + dz), FERRO) } vP.geo(new T.BoxGeometry(0.5, 0.9, 0.05).translate(tx, 3.6, z + 1.01), '#f7f7f7'); vP.geo(new T.BoxGeometry(0.05, 0.9, 0.5).translate(tx + 1.01, 3.6, z), '#f7f7f7') }

  /* jardim atrás da loja, café na calçada e detalhes da rua */
  for (let k = 0; k < L / 0.62; k++) arbusto(verde, 0.2 + k * 0.62, -0.75, 1.05, k % 5 === 2 ? 1 : k % 5 === 4 ? 3 : 0)
  for (const [a, b, c] of [[-3.1, 0.8, '#809975'], [-2.6, 3, '#dd714e']]) mesinha(perto, a, b, c); arvore(verde, -3.4, 5.6, 1, 1.05, r); arvore(verde, -1.4, -1.6, 0, 1.1, r); banco(perto, -1, D - 2.2, Math.PI / 2 * -1 + Math.PI); arbusto(verde, -3.8, D - 0.7, 1.1, 1); arbusto(verde, -3, D - 0.55, 0.9, 3)
  { const m = perto, q = -1.5, z = D - 0.7; m.tubo(0.2, 0.22, 0.72, q, 0.36, z, '#e04a39', 14); m.geo(new T.SphereGeometry(0.22, 14, 7, 0, 6.3, 0, 1.571).translate(q, 0.72, z), '#e04a39'); cx(m, 0.24, 0.04, 0.05, q, 0.62, z + 0.2, '#4b435f'); m.tubo(0.235, 0.235, 0.05, q, 0.7, z, cor('#e04a39', -0.2), 14) }
  // praça: fonte, bancos e canteiros
  const px = L + 6.2, pz = D * 0.42, m = perto; m.torno([[1.35, 0], [1.35, 0.34], [1.45, 0.36], [1.45, 0.44], [1.2, 0.44], [1.2, 0.12], [0.001, 0.12]], '#ead6c1', px, 0, pz, 26); m.torno([[0.24, 0.1], [0.16, 0.6], [0.2, 0.95], [0.74, 1.12], [0.74, 1.2], [0.6, 1.2], [0.14, 1.08], [0.1, 1.5], [0.001, 1.62]], '#e1c9b2', px, 0, pz, 20); m.bola(0.13, px, 1.66, pz, '#ffcb5c', 1, 1, 1, 8)
  for (const a of [0.785, 2.356, 3.927, 5.498]) { const bx = px + Math.cos(a) * 2.7, bz = pz + Math.sin(a) * 2.7; banco(m, bx, bz, -a - Math.PI / 2) } for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + 0.1; if (Math.abs(Math.sin(a)) < 0.24) continue; arbusto(verde, px + Math.cos(a) * 3.75, pz + Math.sin(a) * 3.75, 0.85, k) }
  arvore(verde, px - 3, pz - 3.3, 0, 1.15, r); arvore(verde, px + 3.2, pz - 3, 1, 1.25, r); arvore(verde, px + 4.2, pz + 1.6, 2, 1.2, r); arvore(verde, px + 1.4, pz - 4, 3, 1.1, r); arvore(verde, L + 2.9, pz + 3.6, 1, 0.85, r)
  // canteiro na lateral da loja
  cx(m, 0.6, 0.26, D - 0.9, L + 0.42, 0.1, D / 2, TERRA); for (let z = 0.8; z < D - 0.6; z += 0.36) { m.geo(new T.IcosahedronGeometry(0.2, 1).translate(L + 0.42, 0.32, z), FOLHA[Math.round(z * 3) % 4]); flor(m, L + 0.36 + Math.sin(z * 9) * 0.1, 0.52, z, FLORES[Math.round(z / 0.36) % 5], 0.09) }
  for (const [a, b] of [[L + 10.6, D + 2.1], [-3.9, RT + 2.2], [L * 0.33, RT - 1.7], [L * 0.85, RT - 1.7], [L + 5.2, RT - 1.7], [px - 1.8, pz + 3.1], [-13, D + 2.1]]) poste(m, vP, a, b)
  for (let k = 0; k < 13; k++) { const a = X0 + 3 + k * (W - 6) / 12; if (Math.abs(a - L / 2) > 2) arbusto(verde, a, FR + 4.9, 1.3, k); if (k % 2) arvore(verde, a + 1.6, FR + 6.6, k % 4, 1.2, r) } for (const [a, b, k] of [[-11, D + 0.2, 0], [L + 12, D - 1.8, 1], [L + 12.6, RT + 3, 2], [L + 2.4, RT + 3.1, 3], [-2.6, RT + 3, 3], [L + 17, 3.6, 0], [-16.5, 6, 2]]) arvore(verde, a, b, k, 1.15, r)

  const a = new T.Mesh(perto.junta(), mat), b = new T.Mesh(longe.junta(), mat), c = new T.Mesh(vP.junta(), vidro), folhas = new T.Mesh(verde.junta(), ventoso(fosco(mapa))); folhas.castShadow = folhas.receiveShadow = a.castShadow = a.receiveShadow = b.receiveShadow = c.receiveShadow = true; g.add(a, b, c, folhas)
  const agua = new T.Mesh(new T.CircleGeometry(1.2, 26).rotateX(-1.571).translate(px, 0.34, pz), new T.MeshStandardMaterial({ color: '#97d1e1', roughness: 0.5 })); g.add(agua)
  /* o que se mexe */
  const movel = (par) => { const q = new T.Group(); for (const [i2, ge] of par.entries()) { const o = new T.Mesh(ge, i2 ? vidro : mat); o.castShadow = true; q.add(o) } g.add(q); return q }
  const bonde = movel(bondinho()), carros = [[movel(carro('#dd714e', 0)), 3.1, 1, FR + 2.25, 0], [movel(carro('#bbd0af', 1)), 2.4, -1, FR + 0.85, 0.55]], jato = Array.from({ length: 16 }, (_, k) => { const o = new T.Mesh(new T.SphereGeometry(0.05, 6, 5), agua.material); o.userData.k = k; g.add(o); return o }), aves = Array.from({ length: 5 }, (_, k) => { const q = new T.Group(), M = new T.MeshBasicMaterial({ color: '#fffaf0', side: T.DoubleSide }); for (const s of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(0.36, 0.13).translate(s * 0.18, 0, 0).rotateX(-1.571), M); q.add(o) } q.userData.k = k; g.add(q); return q })
  let tf = 0
  return {
    // por onde os moradores passeiam, de ponta a ponta
    g, rotas: [[[-14, RT + 2], [L + 12, RT + 2]], [[L + 11, RT - 1.9], [-15, RT - 1.9]], [[L + 1.4, RT + 2], [L + 1.4, pz], [px - 2, pz], [px - 1.4, pz + 1.6], [px + 1.2, pz + 1.9], [px + 2.1, pz]], [[-4.9, RT + 2], [-4.1, 2], [-4.2, D + 0.6], [-13, D + 0.7]], [[L + 12, FR + 3.7], [-14, FR + 3.7]], [[px + 0.6, D + 0.7], [px - 1.6, D + 0.6], [L + 1.5, D + 1.3], [L + 13, D + 1.6]]],
    atualizar(dt, t, noite, chuva, solta) {
      VENTO.value = t; FORCA.value += ((chuva ? 2.6 : 1) - FORCA.value) * Math.min(1, dt)
      vidro.emissiveIntensity = 0.06 + noite * 0.95
      const vai = (v, i0, dir) => { const u = ((t * v + i0 * W) % W + W) % W; return dir > 0 ? X0 + u : X1 - u }; bonde.position.set(vai(2.1, 0.2, 1), Math.sin(t * 9) * 0.008, RT); for (const [q, v, dir, z, i0] of carros) { q.position.set(vai(v, i0, dir), Math.sin(t * 14) * 0.007, z); q.rotation.y = dir > 0 ? 0 : Math.PI }
      for (const o of jato) { const u = (t * 0.8 + o.userData.k / 16) % 1, an = o.userData.k * 2.4; o.position.set(px + Math.cos(an) * u * 0.62, 1.6 + u * 1.1 - u * u * 1.75, pz + Math.sin(an) * u * 0.62); o.scale.setScalar(1.2 - u * 0.5) }
      for (const q of aves) { const k = q.userData.k, u = (t * 0.045 + 0.1) % 1; q.visible = !chuva && noite < 0.7; q.position.set(X0 + u * W - k * 0.7, 8.5 + Math.sin(t + k) * 0.25, -3 - Math.abs(k - 2) * 0.6 + u * 4); const f = Math.sin(t * 8 + k) * 0.6; q.children[0].rotation.z = f; q.children[1].rotation.z = -f; q.rotation.y = -1.5 }
      if ((tf -= dt) < 0 && fum.length) { tf = 0.22; const q = fum[Math.floor(Math.random() * fum.length)]; if (q.x > -12 && q.x < L + 12) solta(q.x, q.y, q.z, 1, ['#faf1e8', '#eadedb'], 0.22, 0.2, -0.55, 2.2) }
    },
  }
}
