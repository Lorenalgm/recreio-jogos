// O corpo dos tributos em movimento (a forma de cada peça está em modelo.js): peças instanciadas, ligadas por juntas (ombro, cotovelo, quadril, joelho, tornozelo).
// Nada aqui decide o jogo. A pose sai do que todo mundo já recebe pela rede: posição, giro, velocidade, arma, golpe, vida e agachar.
// Dentro do corpo, +z é a frente, +y é pra cima e a mão direita fica em -x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MODELO, MEDIDA } from './modelo.js';

const { COXA, CANELA, PE, QUADRIL, OMBRO, BRACO, MAO, PESCOCO } = MEDIDA, LONGE = matchMedia('(pointer:coarse)').matches ? 20 : 26;
const PI = Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const macio = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const angulo = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// a cor do vértice multiplica a cor da pessoa: '#fff' vira a cor inteira, e luz > 1 clareia
function tinta(geo, hex, luz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(hex).multiplyScalar(luz), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const bola = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
const tubo = (r1, r2, h, y, l = 9) => new THREE.CylinderGeometry(r1, r2, h, l).translate(0, y, 0);
const caixa = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const junta = (...p) => mergeGeometries(p);

// visão em 1ª pessoa: a mão fecha em volta de um cabo no eixo y; o antebraço é outra peça, que sai do pulso e desce pro -y
// luva escura e manga comprida: uma forma cheia e macia, sem dedo solto
export function maoDePerto(lado, pele, roupa, sunFog) {
  const COURO = '#4a5a78', mat = sunFog(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .55 }));
  // caixa de cantos bem redondos
  const macia = (x, y, z, rx, ry, rz, n = .62, a = 16, b = 12) => {
    const g = new THREE.SphereGeometry(1, a, b), p = g.attributes.position, q = (v) => Math.sign(v) * Math.abs(v) ** n;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, q(p.getX(i)) * rx, q(p.getY(i)) * ry, q(p.getZ(i)) * rz);
    g.computeVertexNormals(); return g.translate(x, y, z);
  };
  const C = (g, l = 1) => tinta(g, COURO, l), partes = [C(macia(lado * .012, -.001, .014, .05, .056, .05), .94)];
  for (let i = 0; i < 4; i++) partes.push(C(macia(lado * .002, .0405 - i * .027, -.036, .05 - (i === 3 ? .005 : 0), .0148, .03 - (i === 3 ? .003 : 0), .7, 12, 8), 1.1 - i * .035));
  partes.push(C(macia(lado * -.006, .06, -.012, .019, .016, .042, .7, 12, 8).rotateY(lado * -.35), 1.14), tinta(macia(lado * .0535, .004, .016, .007, .03, .028, .6, 10, 8), roupa, 1.05));   // polegar e o emblema nas costas da luva
  const braco = [C(tubo(.04, .047, .09, -.055, 14), .86), tinta(tubo(.056, .058, .03, -.105, 16), '#f4ead6'), tinta(tubo(.054, .092, .5, -.37, 16), roupa), tinta(tubo(.0665, .0715, .034, -.24, 16), '#f4ead6')];
  return { mao: new THREE.Mesh(mergeGeometries(partes), mat), braco: new THREE.Mesh(mergeGeometries(braco), mat) };
}

export function criarCorpos({ scene, sunFog, N, itemMat, ITEM_GEO, chao, AGUA }) {
  // cada vértice escolhe entre a cor dele, a cor A e a cor B da pessoa
  const mat = sunFog(new THREE.MeshStandardMaterial({ roughness: .62, envMapIntensity: .75, vertexColors: true }), (sh) => {
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float canal; attribute vec3 corA; attribute vec3 corB;\nvoid main() {')
      .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= canal < .5 ? vec3(1.) : canal < 1.5 ? corA : corB;');
  }, 'gente');
  const G = MODELO, F = MODELO.LONGE, pecas = [];
  // cada peça guarda só quem aparece no quadro; perto e longe têm malhas diferentes
  function peca(geo, max, sombra = true, m = mat) {
    const q = new THREE.InstancedMesh(geo, m, max); q.frustumCulled = false; q.castShadow = sombra; q.receiveShadow = m === mat; q.count = 0; scene.add(q);
    q.attrs = [q.instanceMatrix]; if (m === mat) for (const k of ['corA', 'corB']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); geo.setAttribute(k, a); q.attrs.push(a); }
    for (const a of q.attrs) a.setUsage(THREE.DynamicDrawUsage); pecas.push(q); return q;
  }
  // direita em D, esquerda em E: o que tem lado é espelhado
  const lados = (o, nome, g, daDireita, sombra) => { const h = MODELO.espelha(g); o[nome + 'D'] = peca(daDireita ? g : h, N, sombra); o[nome + 'E'] = peca(daDireita ? h : g, N, sombra); };
  const perto = { torso: peca(G.torso(), N), quadril: peca(G.quadril(), N, false), cinto: peca(G.cinto(), N, false), cabeca: peca(G.cabeca(), N), canela: peca(G.canela(), N * 2), tenis: peca(G.tenis(), N * 2), mochila: peca(G.MOCHILA(), N), aljava: peca(G.ALJAVA(), N, false) };
  lados(perto, 'coxa', G.coxa(), false); lados(perto, 'braco', G.braco(), false); lados(perto, 'fechada', G.maoFechada(), true); lados(perto, 'aberta', G.maoAberta(), true);
  G.CABELOS.forEach((g, k) => { perto['cabelo' + k] = peca(g(), N); }); for (const k in G.CHAPEUS) perto[k] = peca(G.CHAPEUS[k](), N, k !== 'viseira'); perto.barco.receiveShadow = false;
  // de perto quem faz sombra é o corpo simples, invisível na cena: a silhueta é a mesma e custa bem menos
  for (const k in perto) perto[k].castShadow = false;
  const longe = {}, sombra = {}, soSombra = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  for (const k in F) { const n = /braco|mao|coxa|canela|tenis/.test(k) ? N * 2 : N, g = F[k](); longe[k] = peca(g, n, false); sombra[k] = peca(g, n, true, soSombra); }
  for (const o of [longe, sombra]) { o.boneTras = o.bone; for (let k = 0; k < 7; k++) o['cabelo' + k] = o.cabelo; for (const l of ['D', 'E']) { o['coxa' + l] = o.coxa; o['braco' + l] = o.braco; o['fechada' + l] = o['aberta' + l] = o.mao; } }
  for (const w of ['faca', 'machado', 'lanca', 'arco']) perto[w] = longe[w] = peca(ITEM_GEO[w], N, true, itemMat);
  let uso = perto;
  function poe(nome, M, A, B = A) {
    if (uso === perto) { const z = sombra[nome]; if (z) M.toArray(z.instanceMatrix.array, z.count++ * 16); }
    const q = uso[nome]; if (!q) return; const [m, a, b] = q.attrs;
    M.toArray(m.array, q.count * 16); if (a) { A.toArray(a.array, q.count * 3); B.toArray(b.array, q.count * 3); } q.count++;
  }

  // ---- cores e estilo: lenço que contrasta com o uniforme, short marrom, e uma combinação de cabelo e chapéu
  const cores = [], peles = [], base = [], cor = (h) => new THREE.Color(h), hsl = {};
  const LENCOS = ['#d8432f', '#f2b632', '#f07a2a', '#2f63c9', '#c8452d', '#2f8f5a', '#f2c230', '#2f7fc4', '#f4c52e', '#f6cf3a', '#ef7d2c', '#2c62b8'];
  const ESTILOS = [[0, 'barco'], [1, 'faixa'], [2], [3, 'barco'], [6, 'bone'], [5, 'faixa'], [4, 'viseira'], [3], [6, 'boneTras'], [2, 'faixa'], [1], [0]];
  const estilo = (i) => ESTILOS[(i * 5 + (i >> 2)) % 12], SHORTS = ['#8a6644', '#5a4030', '#7a5a3a', '#4a3528'].map(cor);
  function vestir(i, hex, { aliado = false } = {}) {
    if (!aliado) base[i] = hex;
    const c = cor(hex); c.getHSL(hsl); c.setHSL(hsl.h, Math.min(.92, hsl.s * 1.12), Math.max(.3, hsl.l * 1.06));
    Object.assign(cores[i] ||= {}, { camisa: c, lenco: cor(aliado ? '#f2c230' : LENCOS[(i >> 2) % 12]), short: SHORTS[i % 4], cinto: cor(aliado ? '#f2c76b' : '#5b3d28') });
  }
  function pintarRosto(i, pele, cabelo) { peles[i] = { pele, cabelo }; Object.assign(cores[i] ||= {}, { pele: cor(pele), cabelo: cor(cabelo) }); }

  // ---- juntas
  const e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1), L = new THREE.Matrix4();
  const lig = (out, pai, x, y, z, rx = 0, ry = 0, rz = 0) => out.multiplyMatrices(pai, L.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'XYZ')), um));
  const R = new THREE.Matrix4(), QD = new THREE.Matrix4(), ES = new THREE.Matrix4(), CB = new THREE.Matrix4(), A = new THREE.Matrix4(), B = new THREE.Matrix4(), W = new THREE.Matrix4();
  // arco na mão esquerda: a corda corre pelo z da mão e a flecha sai na direção do braço
  const arcoNaMao = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0));

  function perna(c, lado, f, h, lx, cai, dobra) {           // f: pé pra frente, h: quanto o pé está abaixo do quadril
    let tx, kx, pit = 0;
    if (cai > 0) { tx = -dobra * .5; kx = dobra; pit = .5; }
    else {
      const d = lim(Math.hypot(f, h), .2, COXA + CANELA - .002);
      kx = PI - Math.acos(lim((COXA * COXA + CANELA * CANELA - d * d) / (2 * COXA * CANELA), -1, 1));
      tx = -(Math.atan2(f, h) + Math.acos(lim((d * d + COXA * COXA - CANELA * CANELA) / (2 * d * COXA), -1, 1)));
      pit = -(tx + kx);
    }
    const L1 = lado < 0 ? 'D' : 'E'; lig(A, QD, lado * .092, -.055, 0, tx, 0, lado * lx); poe('coxa' + L1, A, c.short, c.pele);
    lig(B, A, 0, -COXA, 0, kx); poe('canela', B, c.pele, c.camisa);
    return pit;
  }
  const alvo = { r: [0, 0, 0], l: [0, 0, 0] };              // ombro (balanço), ombro (abertura), cotovelo

  function novo(n) { return { px: n.x, pz: n.z, vx: 0, vz: 0, fase: n.i * 1.7, gx: 0, baixo: 0, corre: 0, anda: 0, ar: 0, prep: 0, golpe: 9, mao: 1, w0: 0, dor: 0, hp: n.hp, yaw: n.yaw, vira: 0, olha: 0, r: [0, .1, -.3], l: [0, .1, -.3], tw: 0, arma: n.weapon, troca: 0 }; }

  const esfera = new THREE.Sphere(new THREE.Vector3(), 1.7), tronco = new THREE.Frustum(), vp = new THREE.Matrix4(), tam = new THREE.Vector3();
  function desenhar(n, dt, PL, camera) {
    const i = n.i, a = n.pose || (n.pose = novo(n)), c = cores[i], E = (r) => 1 - Math.exp(-r * dt);
    if (!n.alive) n.deadT += dt;
    if (!n.alive && n.deadT > 14) return;
    n.anim += dt;
    // pra onde o corpo realmente vai: dá pra ver quem anda de lado ou recua
    if (dt > 0) {
      const mx = (n.x - a.px) / dt, mz = (n.z - a.pz) / dt; if (Math.hypot(mx, mz) < 30) { a.vx += (mx - a.vx) * E(12); a.vz += (mz - a.vz) * E(12); }
      a.px = n.x; a.pz = n.z;
      a.vira = mix(a.vira, lim(angulo(n.yaw - a.yaw) / dt, -5, 5), E(8)); a.yaw = n.yaw;
    }
    const vel = n.alive ? n.speed : 0, s = Math.sin(n.yaw), co = Math.cos(n.yaw), vf = a.vx * s + a.vz * co, vl = a.vx * co - a.vz * s;
    let rumo = vel > .6 && Math.hypot(vf, vl) > .5 ? Math.atan2(vl, vf) : 0, re = 1;
    if (Math.abs(rumo) > 1.75) { rumo = angulo(rumo - PI); re = -1; }
    a.gx = mix(a.gx, lim(rumo, -.95, .95), E(9));
    a.anda = mix(a.anda, vel > .2 ? 1 : 0, E(11)); a.corre = mix(a.corre, macio(4.5, 8.5, vel), E(8));
    a.baixo = mix(a.baixo, n.alive && n.crouch ? 1 : 0, E(10));
    const piso = chao(n.x, n.z), nada = n.alive && piso < AGUA - .9 && n.y < AGUA + .2, noAr = n.alive && !nada && n.y > piso + .35 && !(n.y <= n.plateY + .05 && Math.hypot(n.x, n.z) > 30);
    a.ar = mix(a.ar, noAr ? 1 : 0, E(14));
    // golpe: levanta enquanto o aviso dura e solta quando ele acaba
    if (n.windup > 0) { a.prep = mix(a.prep, 1, E(16)); a.golpe = 9; } else { if (a.w0 > 0 && n.alive) { a.golpe = 0; a.mao = -a.mao; } a.prep = mix(a.prep, 0, E(18)); }
    a.w0 = n.windup; a.golpe += dt;
    if (n.hp < a.hp - 2 && n.alive) a.dor = 1; a.hp = n.hp; a.dor = Math.max(0, a.dor - dt * 3.4);
    if (a.arma !== n.weapon) { a.arma = n.weapon; a.troca = 1; } a.troca = Math.max(0, a.troca - dt * 4);
    // fora da tela só entra quem está perto o bastante pra sombra aparecer
    const dist = Math.hypot(n.x - camera.position.x, n.z - camera.position.z) * camera.fov / 70; esfera.center.set(n.x, n.y + .9, n.z);
    if (dist > 22 && !tronco.intersectsSphere(esfera)) return;
    uso = dist < LONGE ? perto : longe;
    const g = a.golpe < .5 ? (a.golpe < .09 ? a.golpe / .09 : 1 - macio(.16, .5, a.golpe)) : 0;

    // ---- passo: o pé pisa, fica preso no chão e volta pelo ar
    const passo = mix(.2 + vel * .03, .42, a.corre) * (1 - a.baixo * .3), apoio = mix(.6, .36, a.corre);
    a.fase += Math.min(3, vel * apoio / (2 * passo)) * 2 * PI * dt * (nada ? .5 : 1);
    const ciclo = a.fase / (2 * PI), and = a.anda * (1 - a.ar), bate = Math.cos(a.fase * 2);
    const queda = n.alive ? 0 : Math.min(1, (n.deadT / .55) ** 2), modo = i % 3, joelho = n.alive ? 0 : macio(0, .3, n.deadT);
    const quica = n.deadT > .55 && n.deadT < .85 && !n.alive ? Math.sin((n.deadT - .55) / .3 * PI) * .05 : 0;
    const respira = Math.sin(n.anim * 1.9 + i) * (1 - a.anda);
    const alt = QUADRIL - .015 - a.baixo * mix(.36, .28, a.anda) - a.corre * .035 * a.anda + bate * (.012 + .035 * a.corre) * and + respira * .004 - a.prep * .05 - g * .05 - joelho * .17 * (1 - queda);
    const afunda = n.alive ? 0 : macio(9, 14, n.deadT) * .7;
    v.set(n.x, n.y + queda * .13 + quica - afunda, n.z); q.setFromEuler(e.set(modo === 1 ? queda * PI / 2 : modo === 0 ? -queda * PI / 2 : -queda * .25, n.yaw, modo === 2 ? queda * PI / 2 : 0, 'YXZ'));
    R.compose(v, q, tam.setScalar(n.scale));
    const gira = a.gx * (1 - queda), balanco = Math.sin(a.fase) * and;
    lig(QD, R, Math.sin(n.anim * .8 + i) * .012 * (1 - a.anda), alt, 0, 0, gira + balanco * re * (.08 + .12 * a.corre), nada ? 0 : balanco * .03);
    poe('quadril', QD, c.short);

    // ---- pernas
    const solto = !n.alive || nada;
    for (const lado of [-1, 1]) {
      let f, y = 0, bico = 0;
      const u = ((ciclo + (lado < 0 ? 0 : .5)) % 1 + 1) % 1;
      if (u < apoio) { f = mix(passo, -passo, u / apoio); bico = u > apoio * .7 ? (u / apoio - .7) * 1.6 : 0; }
      else { const w = (u - apoio) / (1 - apoio); f = mix(-passo, passo, macio(0, 1, w)); y = Math.sin(w * PI) * mix(.08, .28, a.corre); bico = (.5 - w) * mix(.5, 1.5, a.corre); }
      f = f * and * re + (1 - a.anda) * lado * -.045 + a.baixo * (1 - a.anda) * (lado < 0 ? .17 : -.24) + (a.prep + g) * -lado * -.2; y *= and;
      if (a.ar > 0) { f = mix(f, lado * .22, a.ar); y = mix(y, .24 + lado * .08, a.ar); bico = mix(bico, .5, a.ar); }
      const pit = perna(c, lado, solto ? Math.sin(a.fase * 1.4 + lado) * .12 * +nada : f, solto ? .62 : alt - PE - .065 - y, .05 + a.baixo * .16 + queda * .16, !n.alive && queda > 0 ? 1 : 0, .5 + (lado * (i % 2 ? 1 : -1) > 0 ? .8 : 0) + (1 - queda));
      lig(W, B, 0, -CANELA, 0, pit + bico * (n.alive ? 1 : 0)); poe('tenis', W, c.camisa);
    }

    // ---- tronco e cabeça
    const arma = n.weapon, deOlho = n.alive && (n.target === PL || n.ally === PL) && Math.hypot(n.x - PL.x, n.z - PL.z) < 30;
    const briga = n.alive && (n.state === 'fight' || a.golpe < 1.2 || a.prep > .1);
    let tw = 0, inc = a.corre * .26 * re * a.anda + a.anda * .05 * re + a.baixo * .55 - a.dor * .38 + a.ar * .12 + joelho * .3 * (1 - queda);
    const { r, l } = alvo, bal = Math.sin(a.fase) * re * and, amp = mix(.42, 1.05, a.corre);
    r[0] = bal * amp; r[1] = .12 + a.corre * .06; r[2] = -mix(.28, 1.5, a.corre * a.anda) - a.baixo * .5;
    l[0] = -bal * amp; l[1] = r[1]; l[2] = r[2];
    const p = a.prep; let punho = 1.45, k2 = false;
    if (arma === 'punhos') {
      const m = a.mao > 0;                                   // um soco com cada mão
      if (briga) { r[0] = mix(r[0], -.75, .8); l[0] = mix(l[0], -.85, .8); r[2] = l[2] = -1.95; r[1] = l[1] = .22; }
      const X = m ? r : l, sg = m ? 1 : -1; X[0] = mix(mix(X[0], .35, p), -1.5, g); X[2] = mix(mix(X[2], -2.2, p), -.08, g); X[1] = mix(X[1], -.08, g); tw = sg * (-.5 * p + .65 * g); inc += g * .16;
    } else if (arma === 'faca') {
      r[0] = mix(r[0], -.35, .5); r[2] = Math.min(r[2], -.9);
      r[0] = mix(mix(r[0], -1.5, p), -1.15, g); r[1] = mix(mix(r[1], 1.05, p), -.65, g); r[2] = mix(mix(r[2], -1.5, p), -.25, g); tw = -.55 * p + .75 * g; inc += g * .14;
      if (briga) { l[0] = mix(l[0], -.7, .7); l[2] = -1.6; } punho = 1.35;
    } else if (arma === 'machado') {
      k2 = briga || p > .1 || g > 0; r[0] = mix(r[0], -.5, .5); r[2] = Math.min(r[2], -.95);
      r[0] = mix(mix(r[0], -2.75, p), -.75, g); r[2] = mix(mix(r[2], -1.05, p), -.2, g); r[1] = mix(mix(r[1], -.1, p), -.22, g); punho = mix(mix(1.1, 1.0, p), 1.75, g); inc += -.2 * p + .42 * g; tw = -.2 * p + .15 * g;
      if (k2) { l[0] = r[0] + .05; l[1] = r[1] - .22; l[2] = r[2] - .1; }
    } else if (arma === 'lanca') {
      k2 = briga || p > .1 || g > 0; r[0] = mix(r[0] * .4 - .1, .1, +briga); r[2] = -1.35; r[1] = .16;
      r[0] = mix(mix(r[0], .75, p), -1.15, g); r[2] = mix(mix(r[2], -1.9, p), -.25, g); tw = -.5 * p + .6 * g; inc += g * .22;
      if (k2) { l[0] = mix(mix(-.85, -.7, p), -1.35, g); l[1] = -.28; l[2] = mix(-.75, -.2, g); }
    } else if (arma === 'arco') {
      const m = Math.max(p, briga ? .85 : 0); k2 = m > .3;   // mira de lado, corda puxada até o rosto
      l[0] = mix(l[0] * .5 - .15, -1.5, m); l[1] = mix(.14, .12, m); l[2] = mix(-.5, -.04, m);
      r[0] = mix(r[0], -1.35, m); r[1] = mix(r[1], .75 + g * .35, m); r[2] = mix(r[2], -2.25 + g * .5, m); tw = -.55 * m;
    }
    if (nada) { r[0] = -2.2 + Math.sin(a.fase) * 1.1; l[0] = -2.2 - Math.sin(a.fase) * 1.1; r[1] = l[1] = .4; r[2] = l[2] = -.5; inc = .5; }
    if (a.ar > .1) { r[1] += a.ar * .6; l[1] += a.ar * .7; }
    if (a.dor > 0) { r[1] += a.dor * .5; l[1] += a.dor * .6; r[2] -= a.dor * .4; }
    if (a.troca > 0) { r[0] = mix(r[0], .5, a.troca); r[2] = mix(r[2], -1.6, a.troca); }
    if (!n.alive) { r[0] = l[0] = modo === 1 ? -2.4 : -.3; r[1] = .9 + (i % 5) * .12; l[1] = .6 + (i % 4) * .2; r[2] = -.3; l[2] = -.7; tw = .15; inc = joelho * .3 * (1 - queda); }
    const rap = g > 0 && a.golpe < .12 ? 1 : E(n.alive ? 20 : 7);
    for (let j = 0; j < 3; j++) { a.r[j] = mix(a.r[j], r[j], rap); a.l[j] = mix(a.l[j], l[j], rap); }
    a.tw = mix(a.tw, tw, rap);
    lig(ES, QD, 0, .03, 0, inc + respira * .012, -gira * .85 - balanco * re * (.16 + .2 * a.corre) + a.tw, lim(-a.vira * .035 * a.anda, -.16, .16) - balanco * .03);
    poe('torso', ES, c.camisa, c.lenco); lig(W, QD, 0, .018, 0, inc * .12); poe('cinto', W, c.cinto);
    if (arma === 'arco') poe('aljava', ES, c.camisa); else if (i % 4 === 1) poe('mochila', ES, c.camisa, c.lenco);
    // a cabeça segura o olhar no nível e acompanha quem está de olho em você
    const quer = deOlho ? lim(angulo(Math.atan2(PL.x - n.x, PL.z - n.z) - n.yaw), -1.1, 1.1) : (1 - a.anda) * (1 - +briga) * Math.sin(n.anim * .45 + i * 2.1) * .55;
    a.olha = mix(a.olha, n.alive ? quer : .5, E(6));
    lig(CB, ES, 0, PESCOCO, .01, n.alive ? -inc * .75 + a.dor * -.3 + (deOlho ? 0 : a.anda * .04) : -.25, a.olha - a.tw * .8 + balanco * re * .1, 0);
    const [cab, chap] = estilo(i); poe('cabeca', CB, c.pele, c.cabelo); poe('cabelo' + cab, CB, c.cabelo, c.lenco); if (chap) poe(chap, CB, c.camisa, c.lenco);

    // ---- braços e arma
    const total = inc + a.r[0] + a.r[2];
    for (const lado of [-1, 1]) {
      const d = lado < 0 ? a.r : a.l;
      const L1 = lado < 0 ? 'D' : 'E', segura = arma !== 'punhos' && ((arma === 'arco') === (lado > 0) || k2);
      lig(A, ES, lado * .21, OMBRO - .072, 0, d[0], 0, lado * d[1]); poe('braco' + L1, A, c.camisa, c.lenco);
      lig(B, A, 0, -BRACO, 0, d[2]); poe((n.alive && (segura || briga || a.corre > .4) ? 'fechada' : 'aberta') + L1, B, c.pele);
      if (arma !== 'punhos' && n.alive && (arma === 'arco') === (lado > 0)) {
        if (arma === 'arco') W.multiplyMatrices(B, L.copy(arcoNaMao).setPosition(lado * -.004, MAO - .018, .0));
        else lig(W, B, lado * -.004, MAO - .018, 0, arma === 'lanca' ? 1.5 - total : punho, -PI / 2);
        poe(arma, W);
      }
    }
  }
  return {
    vestir, pintarRosto, peles, corDe: (i) => base[i],
    desenhar(lista, dt, PL, camera) {
      camera.updateMatrixWorld(); tronco.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const q of pecas) q.count = 0;
      for (const n of lista) desenhar(n, dt, PL, camera);
      for (const q of pecas) if (q.count) for (const a of q.attrs) { a.clearUpdateRanges(); a.addUpdateRange(0, q.count * a.itemSize); a.needsUpdate = true; }
    },
  };
}
