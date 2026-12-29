// A modelagem dos tributos: escoteiros de brinquedo, com lenço, curativo, cabelo em mechas, meia listrada e tênis.
// Cada vértice tem uma cor e um canal: 0 usa a cor como está, 1 multiplica pela cor A da pessoa, 2 pela cor B.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const macio = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const MEDIDA = { COXA: .345, CANELA: .335, PE: .06, QUADRIL: .74, OMBRO: .425, BRACO: .235, MAO: -.244, PESCOCO: .5 };

// ---------------------------------------------------------------- ferramentas
const cor = new THREE.Color();
function pinta(g, hex = '#fff', canal = 0, luz = 1) {
  g = g.index ? g.toNonIndexed() : g; cor.set(hex).multiplyScalar(luz);
  const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new Float32Array(n).fill(canal);
  for (let i = 0; i < n; i++) cor.toArray(c, i * 3);
  for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('canal', new THREE.BufferAttribute(k, 1)); return g;
}
const junta = (...p) => mergeVertices(mergeGeometries(p.flat(9)), 1e-4);
const bola = (r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
const espelha = (g) => { const h = g.clone().scale(-1, 1, 1), ix = h.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 2)); ix.setX(i + 2, a); } return h; };
// caixa de cantos redondos: um cubo empurrado pra superelipse
function almofada(w, h, d, e = 4, s = 5) {
  const g = mergeVertices((() => { const b = new THREE.BoxGeometry(2, 2, 2, s, s, s); b.deleteAttribute('uv'); b.deleteAttribute('normal'); return b; })()), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 / Math.pow(Math.abs(x) ** e + Math.abs(y) ** e + Math.abs(z) ** e, 1 / e); p.setXYZ(i, x * k * w / 2, y * k * h / 2, z * k * d / 2); }
  g.computeVertexNormals(); return g;
}
// casca lisa a partir de anéis [y, raio x, raio z, z do centro]; e: 2 é elipse, mais que isso é mais quadrado
function casca(aneis, lados = 16, e = 2, tampa = true) {
  const p = [], ix = [], N = aneis.length;
  for (const [y, rx, rz, cz = 0, cx = 0] of aneis) for (let i = 0; i < lados; i++) {
    const a = i / lados * PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.abs(c) ** e + Math.abs(s) ** e, 1 / e); p.push(cx + c * k * rx, y, cz + s * k * rz);
  }
  const sobe = aneis[N - 1][0] > aneis[0][0], tri = (a, b, c) => sobe ? ix.push(a, b, c) : ix.push(a, c, b);
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < lados; i++) { const a = j * lados + i, b = j * lados + (i + 1) % lados; tri(a, a + lados, b); tri(b, a + lados, b + lados); }
  if (tampa) for (const j of [0, N - 1]) { const o = p.length / 3, [y, , , cz = 0, cx = 0] = aneis[j]; p.push(cx, y, cz); for (let i = 0; i < lados; i++) { const a = j * lados + i, b = j * lados + (i + 1) % lados; j ? tri(a, o, b) : tri(b, o, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// tubo que segue pontos, com largura e espessura variáveis; `fora` diz pra onde é o lado de cima
function mecha(pts, largura, grossura, { segs = 7, lados = 6, fora = null, perfil = (t) => Math.sin(Math.min(1, t * 1.9 + .32) * PI / 2) * (1 - .82 * t ** 2.2) } = {}) {
  const c = new THREE.CatmullRomCurve3(pts), p = [], ix = [], b = V(), n = V();
  for (let j = 0; j <= segs; j++) {
    const t = j / segs, o = c.getPoint(t), tg = c.getTangent(t); if (fora) n.copy(o).sub(fora); else n.set(0, 0, 1);
    n.addScaledVector(tg, -n.dot(tg)).normalize(); b.crossVectors(tg, n); const k = perfil(t);
    for (let i = 0; i < lados; i++) { const a = i / lados * PI * 2, x = Math.cos(a) * largura * k, y = Math.sin(a) * grossura * k; p.push(o.x + b.x * x + n.x * y, o.y + b.y * x + n.y * y, o.z + b.z * x + n.z * y); }
  }
  for (let j = 0; j < segs; j++) for (let i = 0; i < lados; i++) { const a = j * lados + i, q = j * lados + (i + 1) % lados; ix.push(a, a + lados, q, q, a + lados, q + lados); }
  const A = p.length / 3, i0 = pts[0], i1 = pts[pts.length - 1]; p.push(i0.x, i0.y, i0.z, i1.x, i1.y, i1.z);
  for (let i = 0; i < lados; i++) { const q = (i + 1) % lados; ix.push(A, i, q, A + 1, segs * lados + q, segs * lados + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const reto = () => 1;

// ---------------------------------------------------------------- cabeça (pescoço em y = 0)
const CY = .205, RX = .2, RY = .208, RZ = .192;
// raio da cabeça na direção (x, y, z): bochecha cheia embaixo, testa um pouco mais estreita
function pele(d) {
  const y = d.y, boch = macio(.35, -.45, y) * macio(-1.05, -.55, y), k = 1 + boch * .1 - macio(.2, 1, y) * .03;
  return V(d.x * RX * k, CY + y * RY * (y < 0 ? .95 : 1.02), d.z * RZ * (d.z > 0 ? 1 + boch * .035 : 1.02));
}
const CENTRO = V(0, CY, 0);
const dir = (az, el) => V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
const sobre = (az, el, k = 1) => pele(dir(az, el)).sub(CENTRO).multiplyScalar(k).add(CENTRO);
function cranio(a, b) { const g = mergeVertices((() => { const s = new THREE.SphereGeometry(1, a, b); s.deleteAttribute('uv'); s.deleteAttribute('normal'); return s; })()), p = g.attributes.position, d = V(); for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); const q = pele(d); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; }
// cola uma peça no rosto: x e y como se vê de frente
function naCara(g, x, y, fora = 0) {
  let el = Math.asin(lim((y - CY) / RY, -.95, .95)), az = 0; for (let i = 0; i < 6; i++) { const q = sobre(az, el); el += lim((y - q.y) / RY, -.3, .3); az += lim((x - q.x) / RX, -.4, .4); }
  const q = sobre(az, el), e = .02, n = V().crossVectors(sobre(az + e, el).sub(sobre(az - e, el)), sobre(az, el + e).sub(sobre(az, el - e))).normalize();
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n)).translate(q.x + n.x * fora, q.y + n.y * fora, q.z + n.z * fora);
}
const TINTO = '#14213f';
function cabeca() {
  // a bochecha corada e a sombrinha embaixo do queixo são pintadas no próprio rosto
  const cara = pinta(cranio(40, 30), '#fff', 1), cp = cara.attributes.position, cc = cara.attributes.color;
  for (let i = 0; i < cp.count; i++) { const x = Math.abs(cp.getX(i)), y = cp.getY(i), z = cp.getZ(i), k = z > .03 ? Math.exp(-(((x - .125) / .036) ** 2 + ((y - .152) / .027) ** 2)) * .8 : 0, q = 1 - .16 * macio(.07, .0, y); cc.setXYZ(i, mix(1, 1.03, k) * q, mix(1, .6, k) * q, mix(1, .56, k) * q); }
  const p = [cara, pinta(casca([[-.07, .058, .056], [.0, .054, .052], [.06, .06, .056]], 12, 2, false), '#e2d6d0', 1)];
  p.push(pinta(naCara(bola(.0205, 0, 0, 0, 1.05, .85, .85, 10, 8), 0, .168, .004), '#fff', 1, 1.04));
  for (const s of [-1, 1]) {
    p.push(pinta(bola(.05, s * .203, .18, -.004, .42, 1.05, .82, 12, 9), '#fff', 1), pinta(bola(.028, s * .217, .18, .008, .4, 1.1, .8, 8, 6), '#e3c3b8', 1));
    p.push(pinta(naCara(bola(.0185, 0, 0, 0, .88, 1.3, .42, 12, 9), s * .078, .208), TINTO), pinta(naCara(bola(.0058, -.005, .011, .0085, 1, 1.1, .5, 6, 5), s * .078, .208), '#ffffff', 0, 1.4));
    p.push(pinta(naCara(mecha([V(-s * .024, -.004, 0), V(0, .006, 0), V(s * .026, -.002, 0)], .0066, .006, { segs: 6, perfil: (t) => .55 + .45 * Math.sin(t * PI) }), s * .08, .272, .0015), '#fff', 2, .85));
  }
  // sorriso fininho
  p.push(pinta(naCara(mecha([V(-.027, .006, 0), V(-.012, -.003, .001), V(.006, -.004, .001), V(.025, .006, 0)], .0036, .0036, { segs: 8, lados: 5, perfil: (t) => .6 + .4 * Math.sin(t * PI) }), 0, .124, .0005), '#7c3a30'));
  // curativo
  const cz = -.62; p.push(pinta(naCara(almofada(.084, .032, .012, 3).rotateZ(-cz), -.122, .126, .002), '#e9b98d'), pinta(naCara(almofada(.03, .031, .0145, 4, 3).rotateZ(-cz), -.122, .126, .002), '#f8dfc4'));
  for (const [x, y] of [[-.028, .007], [-.028, -.007], [.028, .007], [.028, -.007]]) p.push(pinta(naCara(bola(.0022, x, y, .0068, 1, 1, .5, 5, 4).rotateZ(-cz), -.122, .126, .002), '#b9794c'));
  return junta(p);
}

// ---------------------------------------------------------------- cabelos (canal 1: cabelo; canal 2: elástico)
const touca = (el0 = .32, k = 1.045, a = 20) => {   // couro cabeludo: desce atrás e abre no rosto
  const p = [], ix = [], n = 7; for (let j = 0; j <= n; j++) for (let i = 0; i < a; i++) { const az = i / a * PI * 2, fr = (1 + Math.cos(az)) / 2, base = mix(-.62, el0, macio(.3, .78, fr)), q = sobre(az, mix(PI / 2, base, j / n), k * (j === n ? .97 : 1)); p.push(q.x, q.y, q.z); }
  for (let j = 0; j < n; j++) for (let i = 0; i < a; i++) { const b = j * a + i, c = j * a + (i + 1) % a; ix.push(b, b + a, c, c, b + a, c + a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
const fio = (g, i = 0) => pinta(g, '#fff', 1, [1, 1.1, .92, 1.05, .97][i % 5]);
// mecha que nasce num ponto da cabeça e termina em outro
const cacho = (az0, el0, az1, el1, larg, gross, k0 = 1.05, k1 = 1.12, o = {}) => mecha([sobre(az0, el0, k0), sobre(mix(az0, az1, .4), mix(el0, el1, .35), Math.max(k0, k1) + .035), sobre(mix(az0, az1, .78), mix(el0, el1, .72), mix(k0, k1, .7) + .035), sobre(az1, el1, k1)], larg, gross, { fora: CENTRO, ...o });
const lados4 = () => [[1.2, 1.5, 1.88, 2.28, 2.72].flatMap((az, i) => [1, -1].map((s) => fio(cacho(s * (az - .1), .45, s * az, [-.06, -.3, -.48, -.6, -.66][i], .05, .026, 1.03, 1.09), i))), fio(cacho(3.14, .45, 3.14, -.68, .055, .026, 1.03, 1.09), 2)];
const CABELOS = [
  // 0 bagunçado
  () => junta(fio(touca(.42)), [
    [.5, 1.2, -1.05, .5, .05], [.45, 1.15, -.62, .38, .054], [.4, 1.12, -.2, .36, .056], [.35, 1.15, .28, .42, .052], [.3, 1.2, .72, .4, .05], [.2, 1.25, 1.1, .36, .048],
    [-.9, 1.0, -1.38, .02, .046], [-1.2, 1.0, -1.62, -.22, .046], [-1.6, .95, -1.95, -.42, .05], [.95, 1.0, 1.42, -.0, .046], [1.25, 1.0, 1.68, -.24, .046], [1.7, .95, 1.98, -.44, .05],
    [2.1, .95, 2.35, -.55, .054], [2.6, .95, 2.75, -.62, .054], [3.1, .95, 3.15, -.64, .056], [-2.1, .95, -2.35, -.55, .054], [-2.6, .95, -2.75, -.62, .054],
    [1.4, 1.35, .9, .72, .056], [2.4, 1.3, 1.8, .55, .06], [3.3, 1.3, 2.9, .5, .062], [-2.2, 1.3, -1.7, .55, .06], [-1.2, 1.35, -1.35, .62, .056], [0, 1.4, -.5, .95, .055], [2.9, 1.5, 3.7, .75, .06],
  ].map(([a, b, c, d, w], i) => fio(cacho(a, b, c, d, w, .03, 1.03, 1.1 + (i % 3) * .035), i))),
  // 1 tranças
  () => { const p = [fio(touca(.55, 1.05))];
    for (const s of [-1, 1]) {
      [[.06, .72, .5, .62, 1.25, .3], [.06, .98, .8, .8, 1.5, .1], [.05, 1.3, 1.4, .95, 1.75, -.08], [.4, 1.52, 2.2, .85, 2.0, -.25]].forEach(([a, b, , , c, d], i) => p.push(fio(cacho(s * a, b, s * c, d, .06, .024, 1.04, 1.07, { segs: 9 }), i)));
      let q = sobre(s * 1.95, -.38, 1.12); for (let i = 0; i < 7; i++) { const r = .037 - i * .0018; p.push(fio(bola(r, q.x + (i % 2 ? .011 : -.011), q.y, q.z + (i % 2 ? -.004 : .006), 1.08, .82, 1, 9, 7), i * 2)); q.y -= .038; q.x += s * .002; q.z += i < 3 ? .012 : .002; }
      p.push(pinta(new THREE.TorusGeometry(.02, .011, 6, 12).rotateX(PI / 2).translate(q.x, q.y + .01, q.z), '#fff', 2), fio(mecha([V(q.x, q.y + .01, q.z), V(q.x + s * .004, q.y - .03, q.z), V(q.x, q.y - .062, q.z + .006)], .026, .024), 1)); }
    p.push(fio(cacho(3.14, 1.3, 3.14, -.5, .12, .03, 1.02, 1.03), 2)); return junta(p); },
  // 2 cacheado
  () => { const p = [fio(touca(.5, 1.07))]; let k = 0;
    for (let i = 0; i < 74; i++) { const y = 1 - (i + .5) / 74 * 1.52, az = i * 2.39996, el = Math.asin(y), fr = (1 + Math.cos(az)) / 2; if (el < mix(-.55, .44, macio(.42, .74, fr))) continue; const r = .037 + (i * 7 % 5) * .0025, q = sobre(az, el, 1.13 + (i * 3 % 4) * .02); p.push(fio(bola(r, q.x, q.y, q.z, 1, 1, 1, 8, 6), k++)); }
    return junta(p); },
  // 3 ondulado até o ombro
  () => { const p = [fio(touca(.66, 1.05))];
    [[.1, 1.25, -.85, .42, .066], [.1, 1.15, -.42, .52, .056], [.15, 1.2, .5, .5, .06], [.2, 1.25, .98, .36, .062], [-.2, 1.45, -1.3, .5, .07], [.5, 1.45, 1.4, .45, .07]].forEach(([a, b, c, d, w], i) => p.push(fio(cacho(a, b, c, d, w, .034, 1.04, 1.12), i)));
    const cai = (az, k, w, i) => { const a = sobre(az, .62, 1.09), b = sobre(az, .05, 1.2 * k), c = sobre(az, -.5, 1.28 * k); return fio(mecha([a, b, V(c.x * 1.1, c.y - .015, c.z * 1.04), V(c.x * 1.0, c.y - .08, c.z * .98), V(c.x * .84, c.y - .092, c.z * .86)], w, .046, { fora: CENTRO, segs: 11, lados: 7, perfil: (t) => (.62 + .38 * Math.sin(Math.min(1, t * 1.6) * PI / 2) + Math.sin(t * 17 + i) * .13) * (t > .86 ? 1 - (t - .86) * 4.6 : 1) }), i); };
    [1.32, 1.72, 2.12, 2.55, 2.95].forEach((az, i) => { p.push(cai(az, 1 - i * .02, .056, i), cai(-az, 1 - i * .02, .056, i + 2)); }); p.push(fio(cacho(3.14, 1.4, 3.14, -.6, .13, .04, 1.03, 1.12), 1)); return junta(p); },
  // 4 curtinho, com franja
  () => junta(lados4(), fio(touca(.42, 1.04)), [[-.15, 1.0, -.66, .4, .05], [.1, 1.0, -.22, .36, .05], [.25, 1.0, .25, .39, .05], [.4, 1.0, .7, .42, .046], [.3, 1.35, -.6, 1.0, .06], [1.4, 1.3, .9, .78, .06], [2.4, 1.3, 2.1, .55, .065], [3.4, 1.3, 3.3, .45, .065], [-1.4, 1.3, -1.7, .65, .06], [-2.4, 1.3, -2.6, .5, .065]].map(([a, b, c, d, w], i) => fio(cacho(a, b, c, d, w, .024, 1.03, 1.08), i))),
  // 5 trancinhas presas atrás
  () => { const p = [fio(touca(.5, 1.03))], no = sobre(3.14, .12, 1.12);
    for (let i = 0; i < 9; i++) { const az = (i - 4) * .3, a = sobre(az * 1.05, .5 - Math.abs(i - 4) * .1, 1.03), m = sobre(az * 1.25, 1.12 - Math.abs(i - 4) * .11, 1.075), t = sobre(PI - az * .55, .85 - Math.abs(i - 4) * .12, 1.075); p.push(fio(mecha([a, m, t, no], .031, .022, { fora: CENTRO, segs: 14, perfil: (u) => .82 + .18 * Math.sin(u * 62) }), i % 2)); }
    p.push(pinta(bola(.034, no.x, no.y, no.z + .004, 1.1, 1.1, .8, 10, 8), '#fff', 2)); for (let i = 0; i < 6; i++) { const s = (i - 2.5) * .028; p.push(fio(mecha([no, V(s * 1.3, no.y - .02, no.z - .06 - (i % 2) * .015), V(s * 1.9, no.y - .1, no.z - .065), V(s * 1.7, no.y - .185 - (i % 3) * .015, no.z - .035)], .023, .023, { segs: 12, perfil: (u) => (.85 + .15 * Math.sin(u * 50)) * (u > .85 ? 1 - (u - .85) * 4 : 1) }), i)); }
    return junta(p); },
  // 6 embaixo do boné: só o que aparece
  () => junta(lados4(), fio(touca(.3, 1.03)), [-.42, .0, .38].map((a, i) => fio(cacho(a + .1, .62, a, .38, .042, .016, 1.02, 1.05), i))),
];

// ---------------------------------------------------------------- o que vai na cabeça (canal 2: cor do detalhe; canal 1: cor do uniforme)
function domo(k, el0 = .3) { const g = new THREE.SphereGeometry(1, 22, 10, 0, PI * 2, 0, PI / 2 - .1), p = g.attributes.position; g.deleteAttribute('uv'); for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * RX * k, CY + .045 + p.getY(i) * (RY * k - .035), p.getZ(i) * RZ * k - .004); const m = mergeVertices((g.deleteAttribute('normal'), g)); m.computeVertexNormals(); return m; }
function aba(k, frente = 1) { const p = [], ix = [], A = 16, B = 4; for (const l of [0, 1]) for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = (i / A - .5) * 2.1, r = j / B, x = Math.sin(a) * RX * k * (1 + r * .02), z = Math.cos(a) * RZ * k + Math.cos(a * .86) ** .6 * .135 * r; p.push(x, CY + .058 - r * r * .03 - (a * a) * .012 - l * .012, z * frente); }
  const W = A + 1, L = W * (B + 1), t = (a, b, c) => frente > 0 ? ix.push(a, b, c) : ix.push(a, c, b); for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * W + i; t(a, a + W, a + 1); t(a + 1, a + W, a + W + 1); t(L + a, L + a + 1, L + a + W); t(L + a + 1, L + a + W + 1, L + a + W); } for (let i = 0; i < A; i++) { const a = B * W + i; t(a, a + L, a + 1); t(a + 1, a + L, a + L + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
const anel = (k, y, alt, gross = 1.03, c = 24, inclina = 0) => { const p = [], ix = [], per = [[0, -1], [1, -.8], [1, .8], [0, 1]]; for (let i = 0; i < c; i++) { const a = i / c * PI * 2; for (const [o, h] of per) { const f = o ? k * gross : k, yy = y + h * alt + Math.cos(a) * inclina, kk = Math.sqrt(Math.max(.1, 1 - ((yy - CY) / (RY * k * 1.08)) ** 2)); p.push(Math.sin(a) * RX * f * kk, yy, Math.cos(a) * RZ * f * kk); } } const n = per.length; for (let i = 0; i < c; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = (i + 1) % c * n + j; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const papel = (c, ...v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...v, ...v.slice(0, 3), ...v.slice(6), ...v.slice(3, 6)], 3)); g.computeVertexNormals(); return pinta(g, c); };
export function barquinho() {
  const p = [];
  for (const f of [-1, 1]) for (const l of [-1, 1]) {
    const pt = [l * .33, .145, 0], q0 = [0, .0, f * .215], q1 = [l * .225, .008, 0], alto = [0, .085, f * .235], c = l > 0 ? '#fffdf6' : '#e6e1d5';
    p.push(papel(c, ...alto, ...pt, ...q0), papel(c, ...pt, ...q1, ...q0), papel(l > 0 ? '#ece7db' : '#f7f4eb', 0, .315, 0, l * .19, .07, 0, 0, .045, f * .15));
  }
  return mergeGeometries(p).rotateX(-.07).translate(0, .388, -.012);
}
const CHAPEUS = {
  barco: barquinho,
  bone: () => junta(pinta(domo(1.19), '#fff', 1), pinta(aba(1.16).translate(0, .024, 0), '#fff', 1, .93), pinta(bola(.014, 0, CY + RY * 1.19 + .006, -.004, 1, .6, 1, 8, 5), '#fff', 1, .85), pinta(anel(1.185, CY + .066, .012, 1.012), '#fff', 1, .85)),
  boneTras: () => junta(pinta(domo(1.19), '#fff', 1), pinta(aba(1.16, -1), '#fff', 1, .93), pinta(bola(.014, 0, CY + RY * 1.19 + .006, -.004, 1, .6, 1, 8, 5), '#fff', 1, .85), pinta(naCara(almofada(.1, .045, .02, 3), 0, .312, .036), '#4a3324')),
  viseira: () => junta(pinta(anel(1.13, CY + .1, .027, 1.03), '#fff', 1), pinta(aba(1.12).translate(0, .034, 0), '#fff', 1, .95)),
  faixa: () => { const z = -RZ * 1.16, y = CY + .055; return junta(pinta(anel(1.125, CY + .088, .03, 1.03, 28, .02), '#fff', 2), pinta(bola(.026, 0, y, z, 1.1, .9, .8, 9, 7), '#fff', 2, .92), [-1, 1].map((s) => pinta(mecha([V(0, y, z), V(s * .04, y + .012, z - .035), V(s * .085, y - .03, z - .05), V(s * .1, y - .085, z - .04)], .026, .008, { fora: CENTRO, perfil: (t) => .5 + t * .6 }), '#fff', 2))); },
};

// ---------------------------------------------------------------- tronco (quadril em y = 0; canal 1: camisa, canal 2: lenço)
const TRONCO = [[-.035, .168, .122], [-.005, .172, .125], [.022, .19, .138], [.07, .194, .142], [.15, .19, .14], [.25, .19, .137], [.33, .19, .13], [.38, .18, .12], [.42, .148, .102], [.455, .085, .078], [.475, .06, .06]];
const EXP = 2.5;
function noPeito(g, x, y, fora = 0) {   // frente do tronco; z negativo no resultado seria as costas
  let j = 0; while (j < TRONCO.length - 2 && TRONCO[j + 1][0] < y) j++; const [y0, a0, b0] = TRONCO[j], [y1, a1, b1] = TRONCO[j + 1], t = (y - y0) / (y1 - y0), rx = mix(a0, a1, t), rz = mix(b0, b1, t);
  const z = (q) => rz * Math.pow(Math.max(0, 1 - Math.abs(q / rx) ** EXP), 1 / EXP), dz = (z(x + .004) - z(x - .004)) / .008;
  return g.rotateX(-Math.atan2(b1 - b0, y1 - y0) * -1 * -1).rotateY(-Math.atan(dz)).translate(x, y, z(x) + fora);
}
const botao = (r = .0085, h = .006) => new THREE.CylinderGeometry(r, r * 1.05, h, 10).rotateX(PI / 2);
function torso() {
  const p = [pinta(casca(TRONCO, 24, EXP), '#fff', 1)];
  // carcela, botões, bolsos com aba
  for (const [y0, y1] of [[.03, .12], [.12, .21], [.21, .3]]) p.push(pinta(noPeito(almofada(.034, y1 - y0 + .012, .009, 6, 3), 0, (y0 + y1) / 2, .0015), '#fff', 1, .93));
  for (const y of [.055, .125, .195, .262]) p.push(pinta(noPeito(botao(), 0, y, .0075), '#fff', 1, 1.5));
  for (const s of [-1, 1]) p.push(pinta(noPeito(almofada(.094, .088, .017, 6), s * .092, .218, .002), '#fff', 1, .96), pinta(noPeito(almofada(.102, .036, .022, 5), s * .092, .262, .004), '#fff', 1, 1.03), pinta(noPeito(botao(.0075), s * .092, .252, .0165), '#fff', 1, 1.6));
  // distintivos
  p.push(pinta(noPeito(almofada(.066, .016, .009, 5, 3), -.092, .302, .003), '#c9a06a'));
  for (const [x, y, a, b] of [[.098, .307, '#f3e4bd', '#3f8f8a'], [.104, .206, '#c9a04a', '#5b4326']]) p.push(pinta(noPeito(botao(.019, .008), x, y, .009), a), pinta(noPeito(botao(.0135, .01), x, y, .01), b), pinta(noPeito(new THREE.CylinderGeometry(.008, .008, .011, 5).rotateX(PI / 2), x, y, .0112), a));
  // gola
  for (const s of [-1, 1]) p.push(pinta(mecha([V(s * .03, .47, -.07), V(s * .098, .45, .0), V(s * .078, .412, .082), V(s * .034, .375, .124)], .032, .011, { fora: V(0, .3, 0), segs: 8, perfil: (t) => 1 - t * .35 }), '#fff', 1, 1.06));
  // lenço: rolo em volta do pescoço, nó de couro e duas pontas; atrás, o triângulo
  for (const s of [-1, 1]) {
    p.push(pinta(mecha([V(-s * .01, .487, -.092), V(s * .085, .482, -.052), V(s * .112, .458, .025), V(s * .068, .412, .108), V(s * .008, .358, .15)], .04, .028, { fora: V(0, .4, 0), segs: 14, lados: 8, perfil: (t) => 1 - t * .42 }), '#fff', 2, s > 0 ? 1 : .96));
    p.push(pinta(mecha([V(s * .004, .35, .151), V(s * .024, .305, .158), V(s * .043, .255, .157), V(s * .05, .212, .153)], .031, .0105, { fora: V(0, .28, 0), segs: 8, perfil: (t) => t < .62 ? .55 + t * .75 : 1.015 - (t - .62) * 2.45 }), '#fff', 2, s > 0 ? 1.05 : .93));
  }
  p.push(pinta(mecha([V(0, .478, -.095), V(0, .41, -.135), V(0, .33, -.147), V(0, .25, -.147)], .1, .012, { fora: V(0, .33, 0), perfil: (t) => 1 - t * .93 }), '#fff', 2, .95));
  p.push(pinta(almofada(.044, .033, .034, 3).translate(0, .352, .157), '#e0b56e'), pinta(almofada(.046, .009, .036, 3, 3).translate(0, .352, .157), '#b98a48'));
  return junta(p);
}
function cinto() {   // no quadril
  const f = casca([[-.021, .177, .131], [-.014, .182, .136], [.014, .182, .136], [.021, .177, .131]], 24, EXP, false), p = [pinta(f, '#fff', 1)];
  p.push(pinta(almofada(.068, .045, .02, 7).translate(0, 0, .138), '#b9bfc6'), pinta(almofada(.05, .028, .022, 7).translate(0, 0, .139), '#dfe4e8')); for (const x of [-.105, .105]) p.push(pinta(almofada(.018, .052, .02, 6, 3).translate(x, 0, .125), '#fff', 1, .72));
  return junta(p);
}
const quadril = () => junta(pinta(casca([[.02, .172, .126], [-.03, .182, .134], [-.08, .188, .138], [-.12, .172, .128], [-.145, .11, .1]], 20, 2.4), '#fff', 1), pinta(almofada(.012, .085, .008, 4, 3).translate(0, -.055, .137), '#fff', 1, .78));
// perna do short, com bolso cargo do lado de fora (esta é a esquerda, +x)
const coxa = () => junta(pinta(casca([[-.17, .072, .076], [-.26, .069, .073], [-.33, .066, .069], [-.35, .064, .067]], 14), '#fff', 2),
  pinta(casca([[.05, .085, .11], [-.02, .1, .117], [-.1, .106, .117], [-.19, .108, .116], [-.225, .109, .117]], 16, 2.3), '#fff', 1), pinta(casca([[-.205, .1115, .1195], [-.21, .1155, .1235], [-.24, .1155, .1235], [-.247, .108, .116], [-.225, .055, .06]], 16, 2.3, false), '#fff', 1, 1.12),
  pinta(almofada(.03, .088, .098, 5).translate(.103, -.13, -.002), '#fff', 1, .94), pinta(almofada(.037, .034, .106, 5).translate(.104, -.093, -.002), '#fff', 1, 1.08), pinta(botao(.008).rotateY(PI / 2).translate(.124, -.1, -.002), '#fff', 1, .6));
// joelho, canela e meia com duas listras da cor do uniforme (canal 2)
const canela = () => junta(pinta(casca([[.05, .064, .066], [0, .068, .07, .003], [-.03, .062, .066, .002], [-.09, .06, .066, -.006], [-.15, .057, .063, -.006]], 14), '#fff', 1), pinta(bola(.046, 0, -.004, .034, 1, 1.05, .8, 12, 9), '#fff', 1, 1.03),
  pinta(casca([[-.108, .061, .067, -.005], [-.111, .0675, .073, -.005], [-.127, .0675, .073, -.005], [-.133, .065, .071, -.005], [-.2, .064, .07, -.006], [-.27, .056, .061], [-.335, .055, .062]], 14, 2, false), '#fdfaf3'),
  [-.15, -.183].map((y) => pinta(casca([[y + .0085, .064, .07, -.0055], [y + .007, .0665, .0725, -.0055], [y - .007, .0665, .0725, -.0055], [y - .0085, .064, .07, -.0055]], 14, 2, false), '#fff', 2)));
// tênis (tornozelo em y = 0; canal 2: cor do uniforme)
function tenis() {
  const pe = (y, f = 1, dz = 0) => [y, .062 * f, .128 * f, .038 + dz], forma = (a, e) => { const g = casca(a, 20, e), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setX(i, p.getX(i) * (1 + macio(-.02, .1, z) * .16)); } g.computeVertexNormals(); return g; };
  const p = [pinta(forma([pe(-.052), pe(-.03, .985), [.0, .058, .108, .022], [.028, .053, .08, .0], [.048, .052, .068, -.004], [.054, .048, .062, -.004]], 2.5), '#fff', 2)];
  p.push(pinta(forma([[-.07, .062, .127, .038], [-.066, .067, .134, .038], [-.044, .067, .134, .038], [-.04, .063, .13, .038]], 2.5), '#fbf9f4'), pinta(forma([[-.0585, .0676, .1348, .038], [-.0535, .0676, .1348, .038]], 2.5), '#e3ded4'));
  { const g = new THREE.SphereGeometry(1, 14, 8, 0, PI * 2, 0, PI / 2).scale(.066, .044, .06).translate(0, -.046, .112); p.push(pinta(g, '#fbf9f4')); }
  p.push(pinta(mecha([V(0, .052, .05), V(0, .024, .09), V(0, -.012, .138)], .025, .009, { fora: V(0, -.1, -.02), perfil: reto }), '#fff', 2, 1.12));
  for (const [y, z] of [[.032, .085], [.016, .112], [-.001, .134]]) p.push(pinta(mecha([V(-.036, y - .012, z - .008), V(0, y + .004, z + .004), V(.036, y - .012, z - .008)], .007, .0065, { fora: V(0, -.1, 0), segs: 6, perfil: reto }), '#ffffff'));
  p.push(pinta(almofada(.03, .045, .014, 4, 3).translate(0, .012, -.076), '#fbf9f4')); return junta(p);
}

// ---------------------------------------------------------------- braço (ombro em y = 0; canal 1: camisa, canal 2: detalhe) e antebraço com mão
const braco = () => junta(pinta(casca([[.056, .03, .036], [.046, .05, .056], [.018, .067, .071], [-.03, .075, .076], [-.09, .08, .08], [-.125, .082, .082]], 16), '#fff', 1), pinta(casca([[-.108, .083, .083], [-.113, .0875, .0875], [-.142, .0875, .0875], [-.148, .08, .08], [-.135, .04, .04]], 16, 2, false), '#fff', 1, 1.1),
  pinta(botao(.024, .008).rotateY(PI / 2).translate(.0755, -.055, 0), '#f3e4bd'), pinta(botao(.0175, .01).rotateY(PI / 2).translate(.076, -.055, 0), '#fff', 2));
// mão um tiquinho grande, como em boneco
const mao = (...g) => { const m = mergeVertices(mergeGeometries(g.flat(9)), 1e-4), p = m.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + .16 * macio(-.18, -.21, y); p.setXYZ(i, p.getX(i) * k, -.19 + (y + .19) * (y < -.19 ? k : 1), p.getZ(i) * k); } return m; };
const carne = () => [pinta(casca([[.075, .046, .046], [.03, .049, .049], [0, .05, .05], [-.03, .047, .048], [-.1, .044, .046], [-.165, .035, .038], [-.195, .034, .037]], 14), '#fff', 1), pinta(bola(.04, 0, 0, -.016, 1, 1, 1, 10, 8), '#fff', 1, 1.02)];
const dedo = (pts, r, l = 1) => pinta(mecha(pts, r, r, { segs: 8, lados: 7, fora: V(-.3, 0, 0), perfil: (t) => (.92 + .08 * Math.cos(t * PI)) * (t > .84 ? Math.sqrt(Math.max(.02, 1 - ((t - .84) / .16) ** 2)) : 1) }), '#fff', 1, l);
// mão direita: a palma olha pra +x; o cabo da arma passa em z
const maoFechada = () => mao(carne(), pinta(almofada(.05, .084, .088, 2.8, 5).translate(-.012, -.226, .002), '#fff', 1),
  [0, 1, 2, 3].map((i) => { const z = .034 - i * .0225, r = .0135 - (i === 3 ? .0012 : 0); return dedo([V(-.028, -.243, z), V(-.022, -.273, z), V(.008, -.281, z), V(.031, -.262, z), V(.029, -.236, z), V(.01, -.229, z)], r, 1 - (i % 2) * .035); }),
  dedo([V(-.008, -.2, .032), V(.014, -.204, .05), V(.034, -.222, .046), V(.042, -.243, .028)], .0145, 1.03));
const maoAberta = () => mao(carne(), pinta(almofada(.038, .086, .078, 2.6, 5).translate(-.002, -.228, .0), '#fff', 1),
  [0, 1, 2, 3].map((i) => { const z = .029 - i * .0195, c = [.062, .07, .066, .052][i]; return dedo([V(-.003, -.255, z), V(-.002, -.255 - c * .45, z * 1.08), V(.006, -.255 - c * .8, z * 1.1), V(.017, -.255 - c, z * 1.08)], .0118 - (i === 3 ? .0014 : 0), 1 - (i % 2) * .035); }),
  dedo([V(.004, -.2, .026), V(.01, -.215, .046), V(.016, -.238, .056), V(.02, -.262, .055)], .0135, 1.03));

// ---------------------------------------------------------------- mochila e aljava (no tronco)
const MOCHILA = () => junta(pinta(almofada(.27, .3, .15, 4, 6).translate(0, .22, -.215), '#8a6a48'), pinta(almofada(.285, .11, .165, 4, 5).translate(0, .345, -.212), '#9c7a54'), pinta(almofada(.18, .11, .05, 4, 4).translate(0, .15, -.29), '#7a5c3d'), pinta(almofada(.19, .04, .056, 4, 3).translate(0, .2, -.291), '#9c7a54'),
  pinta(new THREE.CapsuleGeometry(.045, .23, 5, 12).rotateZ(PI / 2).translate(0, .435, -.2), '#fff', 2), [-.07, .07].map((x) => pinta(new THREE.TorusGeometry(.046, .007, 5, 14).rotateY(PI / 2).translate(x, .435, -.2), '#5a4330')),
  [-1, 1].map((s) => [pinta(mecha([V(s * .1, .4, -.13), V(s * .135, .452, -.04), V(s * .135, .4, .1), V(s * .14, .28, .125), V(s * .165, .14, .09), V(s * .175, .07, -.04), V(s * .13, .09, -.15)], .019, .008, { fora: V(0, .25, 0), segs: 18, perfil: reto }), '#6b4d33'), pinta(almofada(.024, .034, .014, 4, 3).translate(s * .06, .2, -.32), '#d8c08a')]));
const ALJAVA = () => { const p = [pinta(new THREE.CylinderGeometry(.05, .04, .32, 12), '#7a5334'), pinta(new THREE.CylinderGeometry(.054, .054, .03, 12).translate(0, .15, 0), '#9c7448'), pinta(new THREE.CylinderGeometry(.05, .05, .02, 12).translate(0, -.05, 0), '#9c7448')];
  [[-.02, .01], [.018, .015], [0, -.02], [.022, -.012], [-.02, -.016]].forEach(([x, z], i) => { p.push(pinta(new THREE.CylinderGeometry(.0045, .0045, .16, 5).translate(x, .22, z), '#c9a46a')); for (const a of [0, 1]) p.push(pinta(almofada(.026, .058, .004, 3, 2).rotateY(a * PI / 2 + i).translate(x, .285 + (i % 2) * .015, z), i % 2 ? '#f4efe2' : '#e5533f')); });
  return junta(p.map((g) => g.rotateZ(-.42).rotateY(PI).translate(-.03, .26, -.195)), pinta(mecha([V(.13, .44, -.07), V(.05, .37, .13), V(-.1, .16, .145), V(-.185, .05, .02), V(-.1, .1, -.15)], .015, .006, { fora: V(0, .25, 0), segs: 16, perfil: reto }), '#6b4d33')); };

// ---------------------------------------------------------------- de longe: pouca malha, mesma silhueta
const LONGE = {
  torso: () => junta(pinta(casca([[-.03, .175, .13], [.1, .195, .142], [.33, .188, .13], [.45, .08, .075]], 8, 2.4), '#fff', 1), pinta(casca([[.35, .06, .05, .1], [.4, .115, .12, .01], [.48, .1, .1, -.01]], 7), '#fff', 2)),
  quadril: () => junta(pinta(casca([[.03, .18, .134], [-.13, .18, .134]], 8), '#fff', 1)), cabeca: () => junta(pinta(cranio(10, 8), '#fff', 1), [-1, 1].map((s) => pinta(naCara(bola(.022, 0, 0, 0, 1, 1.3, .4, 5, 4), s * .078, .208), TINTO))),
  cabelo: () => junta(fio(touca(.4, 1.1, 10))), braco: () => junta(pinta(casca([[.05, .05, .05], [-.145, .085, .085]], 6), '#fff', 1)), mao: () => junta(pinta(casca([[.05, .048, .048], [-.18, .036, .036], [-.29, .045, .045]], 6), '#fff', 1)),
  coxa: () => junta(pinta(casca([[.04, .1, .11], [-.245, .112, .12]], 7), '#fff', 1), pinta(casca([[-.24, .068, .07], [-.35, .066, .068]], 6), '#fff', 2)), canela: () => junta(pinta(casca([[.05, .064, .066], [-.12, .062, .066]], 6), '#fff', 1), pinta(casca([[-.11, .067, .072], [-.33, .058, .062]], 6), '#fdfaf3')),
  tenis: () => junta(pinta(almofada(.13, .1, .25, 4, 2).translate(0, -.015, .036), '#fff', 2)), bone: () => junta(pinta(new THREE.SphereGeometry(.235, 9, 4, 0, PI * 2, 0, PI / 2).translate(0, CY + .05, 0), '#fff', 1), pinta(almofada(.3, .02, .16, 4, 2).translate(0, CY + .05, .24), '#fff', 1)), barco: () => junta(barquinho()), faixa: () => junta(pinta(anel(1.14, CY + .088, .032, 1.03, 10), '#fff', 2)), viseira: () => junta(pinta(almofada(.3, .02, .16, 4, 2).translate(0, CY + .05, .24), '#fff', 1)),
};
export const MODELO = { cabeca, CABELOS, CHAPEUS, torso, cinto, quadril, coxa, canela, tenis, braco, maoFechada, maoAberta, MOCHILA, ALJAVA, LONGE, espelha };

// ---------------------------------------------------------------- armas de brinquedo (cabo no y, a mão pega perto de 0)
const cru = (g, hex, luz) => { const q = pinta(g, hex, 0, luz); q.deleteAttribute('canal'); return q; };
const uma = (...p) => mergeVertices(mergeGeometries(p.flat(9)), 1e-4);
export const ARMAS = {
  faca: () => uma(cru(casca([[-.1, .018, .016], [-.02, .02, .018], [.07, .021, .019]], 10), '#8a5830'), cru(bola(.029, 0, -.11, 0, 1, .85, .9, 10, 8), '#a06a3c'), cru(almofada(.15, .034, .046, 3.4).translate(0, .083, 0), '#a06a3c'),
    cru(casca([[.095, .04, .0125], [.2, .046, .014], [.33, .043, .013], [.41, .029, .01], [.47, .004, .003]], 12, 1.35), '#c98f55'), [-1, 1].map((s) => cru(almofada(.008, .27, .006, 3, 3).translate(0, .23, s * .0125), '#a8713f'))),
  machado: () => uma(cru(mecha([V(0, -.21, 0), V(.012, -.05, 0), V(-.006, .2, 0), V(0, .56, 0)], .027, .022, { segs: 10, lados: 9, perfil: (t) => 1.18 - t * .25 - Math.sin(Math.min(1, t * 5) * PI) * .1 }), '#8a5830'),
    (() => { const f = new THREE.Shape(); f.moveTo(-.055, .42); f.lineTo(.03, .425); f.quadraticCurveTo(.12, .43, .19, .33); f.quadraticCurveTo(.262, .46, .2, .605); f.quadraticCurveTo(.12, .53, .03, .535); f.lineTo(-.055, .54); f.closePath(); return cru(new THREE.ExtrudeGeometry(f, { depth: .036, bevelSize: .009, bevelThickness: .009, bevelSegments: 2, curveSegments: 7 }).translate(0, 0, -.018), '#7f868e'); })(),
    (() => { const f = new THREE.Shape(); f.moveTo(.176, .33); f.quadraticCurveTo(.262, .46, .19, .605); f.lineTo(.222, .622); f.quadraticCurveTo(.3, .46, .21, .312); f.closePath(); return cru(new THREE.ExtrudeGeometry(f, { depth: .012, bevelSize: .006, bevelThickness: .008, bevelSegments: 2, curveSegments: 7 }).translate(0, 0, -.006), '#cfd5da'); })()),
  lanca: () => uma(cru(casca([[-.5, .02, .02], [-.2, .0225, .0225], [.4, .0215, .0215], [1.17, .0195, .0195]], 9), '#8a5a34'), [0, 1, 2, 3, 4].map((i) => cru(new THREE.TorusGeometry(.0235, .0085, 5, 12).rotateX(PI / 2 + (i % 2 ? .12 : -.1)).translate(0, 1.1 + i * .0155, 0), i % 2 ? '#d8bd8a' : '#c7a970')),
    cru(mecha([V(.02, 1.11, .0), V(.045, 1.04, .005), V(.032, .97, .01)], .007, .007, { perfil: reto }), '#d8bd8a'), cru((() => { const g = new THREE.CylinderGeometry(.066, .03, .1, 6).translate(0, 1.215, 0).toNonIndexed(); g.computeVertexNormals(); return g; })().scale(1, 1, .5), '#808790'), cru((() => { const g = new THREE.ConeGeometry(.066, .235, 6).translate(0, 1.3825, 0).toNonIndexed(); g.computeVertexNormals(); return g; })().scale(1, 1, .5), '#98a0a8')),
  arco: () => uma(cru(mecha([V(-.2, -.56, 0), V(-.235, -.5, 0), V(-.13, -.36, 0), V(-.02, -.18, 0), V(0, 0, 0), V(-.02, .18, 0), V(-.13, .36, 0), V(-.235, .5, 0), V(-.2, .56, 0)], .017, .02, { segs: 34, lados: 8, perfil: (t) => .62 + .5 * Math.sin(t * PI) }), '#8d5a33'),
    [-2, -1, 0, 1, 2].map((i) => cru(new THREE.TorusGeometry(.0225, .0085, 5, 12).rotateX(PI / 2).translate(-.002, i * .0155, 0), i % 2 ? '#e2cda0' : '#d3b985')), [-1, 1].flatMap((s) => [0, 1].map((i) => cru(new THREE.TorusGeometry(.017, .0065, 5, 10).rotateX(PI / 2).rotateZ(s * .75).translate(-.226 + i * .012, s * (.49 - i * .014), 0), '#e2cda0'))), cru(almofada(.006, .985, .006, 6, 2).translate(-.235, 0, 0), '#f1ead9')),
};
