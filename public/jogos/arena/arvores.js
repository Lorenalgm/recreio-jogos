// Árvores e pedras da Arena.
// De longe, uma árvore é um desenho simples de umas 60 faces. De perto entra a detalhada, com galhos e folhas.
// A troca é pontilhada (uma some enquanto a outra aparece), e as duas ocupam o mesmo lugar, com o mesmo giro e tamanho.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const semente = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const geoDe = (P, N, U, C) => { const g = new THREE.BufferGeometry(); for (const [n, l, k] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) if (l) g.setAttribute(n, new THREE.Float32BufferAttribute(l, k)); return g; };
const passo = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- de perto
// o galho de pinho e o tufo de folhas, desenhados em cinza: a cor vem da árvore
export function folhaTex(tipo) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = semente(tipo === 'pinho' ? 3 : 9);
  if (tipo === 'pinho') {
    g.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const a = (k / 8 - .5) * 1.9, l = 225 - Math.abs(k - 4) * 22;
      for (let i = 0; i < 30; i++) { const u = i / 30, x = 128 + Math.sin(a) * l * u, y = 250 - Math.cos(a) * l * u; for (const s of [-1, 1]) { const w = 200 + r() * 55; g.strokeStyle = `rgb(${w},${w},${w})`; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a + s * .95) * (30 - u * 12), y - Math.cos(a + s * .95) * (30 - u * 12)); g.stroke(); } }
    }
  } else for (let i = 0; i < 95; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 98, w = 185 + r() * 70; g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.rotate(r() * 6.283); g.fillStyle = `rgb(${w},${w},${w})`;
    g.beginPath(); g.moveTo(-21, 0); g.quadraticCurveTo(0, -15, 21, 0); g.quadraticCurveTo(0, 15, -21, 0); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// tufos virados pra fora, com a normal da copa inteira: a luz corre macia em vez de facetada
function copa(bolas, n, tam, baixo, alto) {
  const r = semente(7), R = () => r() * 2 - 1, P = [], N = [], U = [], C = [], cb = new THREE.Color(baixo), ca = new THREE.Color(alto), c = new THREE.Color(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), k = new THREE.Vector3();
  let y0 = 1e9, y1 = -1e9; for (const q of bolas) { y0 = Math.min(y0, q[1] - q[3]); y1 = Math.max(y1, q[1] + q[3]); }
  for (const [x, y, z, raio] of bolas) for (let i = 0; i < n * raio * raio; i++) {
    v.set(R(), R() * .95, R()).normalize(); const d = raio * (.72 + r() * .33); k.set(R(), R(), R()).normalize(); a.crossVectors(v, k).normalize(); b.crossVectors(v, a).normalize(); const s = tam * (.7 + r() * .6);
    a.addScaledVector(v, R() * .55); b.addScaledVector(v, R() * .55);
    const px = x + v.x * d, py = y + v.y * d * .88, pz = z + v.z * d; c.lerpColors(cb, ca, Math.min(1, Math.max(0, (py - y0) / (y1 - y0) * .7 + (v.y + 1) * .2 + R() * .08)));
    const nx = v.x * .75 + px * .12, ny = v.y * .75 + .45, nz = v.z * .75 + pz * .12, m = Math.hypot(nx, ny, nz);
    for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(px + (a.x * p + b.x * q) * s, py + (a.y * p + b.y * q) * s, pz + (a.z * p + b.z * q) * s); N.push(nx / m, ny / m, nz / m); U.push((p + 1) / 2, (q + 1) / 2); C.push(c.r, c.g, c.b); }
  }
  return geoDe(P, N, U, C);
}
// andares de galhos caídos. Os de baixo ficam acima da cabeça, pra dar pra ver quem passa por trás
function pinheiro(andares, cheio) {
  const r = semente(11), R = () => r() * 2 - 1, P = [], N = [], U = [], C = [], cb = new THREE.Color('#1f4a33'), ca = new THREE.Color('#6da04c'), c = new THREE.Color();
  for (let k = 0; k < andares; k++) {
    const u = k / (andares - 1), y = 3.1 + u * 6.2, L = 2.75 * (1 - u) ** .85 + .42, n = Math.round((11 - u * 5) * cheio);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + k * 1.3 + R() * .22, l = L * (.85 + r() * .3), w = l * .47 / Math.sqrt(cheio), cai = .34 - u * .6, sx = Math.sin(a), cz = Math.cos(a);
      const q = (d, s) => [sx * d + cz * s, y - d * cai - Math.abs(s) * .28 + (d / l) ** 2 * .3, cz * d - sx * s], A = q(.05, -w), B = q(.05, w), D = q(l, -w), E = q(l, w), M0 = [sx * .05, y + .1, cz * .05], M1 = [sx * l, y - l * cai + .4, cz * l];
      for (const [p, uv] of [[A, [0, 0]], [M0, [.5, 0]], [M1, [.5, 1]], [A, [0, 0]], [M1, [.5, 1]], [D, [0, 1]], [M0, [.5, 0]], [B, [1, 0]], [E, [1, 1]], [M0, [.5, 0]], [E, [1, 1]], [M1, [.5, 1]]]) {
        P.push(...p); const m = Math.hypot(p[0] * .5, .9, p[2] * .5); N.push(p[0] * .5 / m, .9 / m, p[2] * .5 / m); U.push(...uv); c.lerpColors(cb, ca, Math.min(1, Math.max(0, u * .55 + uv[1] * .5 + R() * .06))); C.push(c.r, c.g, c.b);
      }
    }
  }
  return geoDe(P, N, U, C);
}
function tronco(h, r0, r1, galhos, cor, cor2, lados) {
  const partes = [], c1 = new THREE.Color(cor), c2 = new THREE.Color(cor2), c = new THREE.Color(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const um = (a, b, ra, rb, l, alt) => {
    const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(rb, ra, d.length(), l, alt, true), p = g.attributes.position, cc = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const an = Math.atan2(p.getZ(i), p.getX(i)), pe = a.y < .1 ? Math.max(0, .5 - (p.getY(i) + d.length() / 2)) * 1.5 * (1 + .5 * Math.sin(an * 4)) : 0, k = 1 + Math.sin(an * 5) * .1 + pe;
      p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); const y = p.getY(i) + (a.y + b.y) / 2; c.lerpColors(c1, c2, .5 + .5 * Math.sin(an * 5 + y * 2)); if (!galhos.length) c.multiplyScalar(1 - .72 * passo(1.6, 3.2, y)); cc.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.computeVertexNormals(); g.deleteAttribute('uv'); partes.push(g.toNonIndexed());
  };
  const meio = V(.12, h * .55, .06); um(V(0, -.3, 0), meio, r0, (r0 + r1) / 2, lados, 4); um(V(.1, h * .53, .05), V(-.04, h, 0), (r0 + r1) / 2, r1, lados, 1);
  for (const [x, y, z] of galhos) um(V(0, h * .72, 0), V(x, y, z), r1 * .8, r1 * .3, 5, 1);
  if (!galhos.length) { const m = pinta(new THREE.ConeGeometry(.95, 6.6, 7, 1, true).translate(0, 6.2, 0), '#12291f', '#2c5a37', 3, 9); partes.push(m); }   // miolo escuro do pinheiro, senão o tronco aparece entre os galhos
  return mergeGeometries(partes);
}
const BOLAS = [[0, 5.3, 0, 2.15], [1.6, 5.9, .6, 1.45], [-1.5, 5.7, -.7, 1.5], [.2, 7, -.3, 1.55], [-.5, 5, 1.6, 1.3], [.8, 4.7, -1.6, 1.25]];
const FLORIDA = [[0, 4.5, 0, 1.85], [1.5, 5, .4, 1.3], [-1.3, 4.8, -.7, 1.3], [.1, 5.9, -.6, 1.25], [-.3, 4.2, 1.3, 1.1]];
// leve: menos folhas, um pouco maiores, pro celular
export const detalhadas = (leve) => ({
  pinho: { copa: pinheiro(leve ? 11 : 15, leve ? .72 : 1), tronco: tronco(8.6, .34, .05, [], '#5b4130', '#3c2a20', leve ? 6 : 9), tex: 'pinho' },
  folha: { copa: copa(BOLAS, leve ? 30 : 56, leve ? .68 : .52, '#2f6a35', '#b6d656'), tronco: tronco(4.6, .42, .2, [[1.4, 5.5, .5], [-1.3, 5.3, -.6], [.6, 4.6, -1.3]], '#7a614c', '#54402f', leve ? 6 : 9), tex: 'folha' },
  florida: { copa: copa(FLORIDA, leve ? 34 : 60, leve ? .56 : .43, '#d987ad', '#fff3f7'), tronco: tronco(3.9, .38, .17, [[1.2, 4.6, .4], [-1.1, 4.5, -.6]], '#7b5a50', '#523a35', leve ? 6 : 9), tex: 'folha' },
});

// ---------------------------------------------------------------- de longe: as mesmas silhuetas e cores, com pouquíssimas faces
function pinta(g, baixo, alto, y0, y1) {
  const p = g.attributes.position, a = new THREE.Color(baixo), b = new THREE.Color(alto), c = new THREE.Color(), cc = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { c.lerpColors(a, b, passo(y0, y1, p.getY(i))); cc.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g;
}
const tora = (r0, r1, h, cor) => pinta(new THREE.CylinderGeometry(r1, r0, h, 5, 1, true).translate(0, h / 2, 0), cor, cor, 0, 1);
export function simples() {
  const r = semente(5), saia = (raio, y0, y1, n) => {   // cone aberto com a barra irregular, pra não parecer um cone
    const P = [], C = [], b = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + r() * .3, d = raio * (i % 2 ? .66 : 1.1) * (.94 + r() * .12); return [Math.cos(a) * d, y0 + (i % 2 ? .75 : -.1), Math.sin(a) * d]; });
    const a = new THREE.Color('#1c4530'), z = new THREE.Color('#4d7f42'), c = new THREE.Color(), u = (y) => passo(1.5, 10.5, y);
    b.forEach((p, i) => { for (const q of [p, [0, y1, 0], b[(i + 1) % n]]) { P.push(...q); c.lerpColors(a, z, u(q[1])); C.push(c.r, c.g, c.b); } });
    const g = geoDe(P, null, null, C); g.computeVertexNormals(); return g;
  };
  // as normais apontam pra fora do conjunto: sem elas a copa fica facetada
  const macia = (g, cx, cy, cz) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i) - cx, y = (p.getY(i) - cy) * .6 + 1.2, z = p.getZ(i) - cz, m = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / m, y / m, z / m); } return g; };
  const bolas = (l, baixo, alto, y0, y1) => l.map(([x, y, z, raio]) => { const g = new THREE.IcosahedronGeometry(raio * 1.02, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .13 * Math.sin(p.getX(i) * 5 + p.getY(i) * 7 + p.getZ(i) * 4); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .9, p.getZ(i) * k); } return macia(pinta(g.translate(x, y, z), baixo, alto, y0, y1), x * .6, y - raio * .3, z * .6); });
  return {
    pinho: mergeGeometries([tora(.32, .2, 2.4, '#4a3426'), ...[[2.8, 2.4, 5.7, 12], [2.3, 3.8, 7.1, 11], [1.75, 5.3, 8.4, 10], [1.15, 6.9, 10.2, 8]].map((q) => macia(saia(...q), 0, q[1] - .5, 0))]),
    folha: mergeGeometries([tora(.4, .24, 3.6, '#5a4636'), ...bolas([BOLAS[0], [1.5, 5.8, .5, 1.6], [-1.4, 5.6, -.6, 1.65], BOLAS[3]], '#2c6233', '#86ac4c', 3.4, 8.6)]),
    florida: mergeGeometries([tora(.36, .2, 3, '#6a4a3e'), ...bolas(FLORIDA.slice(0, 4), '#d58aae', '#fff0f5', 2.9, 6.8)]),
  };
}

// ---------------------------------------------------------------- pedras: quatro formas, lascadas e com musgo em cima
export function pedras(ruido, det) {
  return [[1, .72, 1], [.85, 1.05, .8], [1.25, .5, 1], [.95, .8, 1.15]].map(([ex, ey, ez], k) => {
    const r = semente(21 + k * 13), cortes = Array.from({ length: 7 }, () => { const v = new THREE.Vector3(r() * 2 - 1, r() * 1.5 - .5, r() * 2 - 1).normalize(); return [v, .62 + r() * .26]; });
    const bruta = new THREE.IcosahedronGeometry(1, det); bruta.deleteAttribute('uv'); bruta.deleteAttribute('normal'); const g = mergeVertices(bruta, 1e-4), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const o = v.clone(); for (const [n, d] of cortes) { const q = v.dot(n) - d; if (q > 0) v.addScaledVector(n, -q); }
      v.multiplyScalar(.96 + .22 * (ruido(o.x * 2.4 + 5 + k * 9, o.z * 2.4 + o.y * 3.1) - .5)); p.setXYZ(i, v.x * ex, v.y * ey, v.z * ez);
    }
    g.computeVertexNormals(); const n = g.attributes.normal, cc = new Float32Array(p.count * 3), a = new THREE.Color('#c9c2b8'), b = new THREE.Color('#8aa956'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { c.lerpColors(a, b, passo(.5, .9, n.getY(i) + (ruido(p.getX(i) * 4 + 2 + k, p.getZ(i) * 4) - .5) * .8)); const s = .6 + .4 * passo(-.5, .45, p.getY(i)); cc.set([c.r * s, c.g * s, c.b * s], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); return g;
  });
}
