// Ferramentas do cenário: terreno, água, pista e peças low-poly juntadas em blocos de 90 m.
import { COR } from './cor.js'
import * as T from 'three'
import { M, L, point, frame, meia, curva } from './course.js'

export const caixa = new T.BoxGeometry(),
  bolota = new T.IcosahedronGeometry(1, 1),
  bolinha = new T.IcosahedronGeometry(1, 0),
  tubo = new T.CylinderGeometry(1, 1, 1, 8, 1),
  cone = new T.ConeGeometry(1, 1, 7),
  piramide = new T.ConeGeometry(1, 1, 4),
  anel = new T.TorusGeometry(1, 0.13, 5, 18)
piramide.rotateY(Math.PI / 4)

export function sorteio(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
const suave = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export { suave }
// ruído de valor, barato e sem costura
const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}
export function ruido(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = suave(0, 1, x - i),
    v = suave(0, 1, y - j)
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
}

export function align(o, s, x = 0, h = 0) {
  const a = frame(s)
  o.position.copy(a.p).addScaledVector(a.right, x).addScaledVector(a.normal, h)
  o.up.copy(a.normal)
  o.lookAt(o.position.clone().add(a.t))
  return o
}
export function tela(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const m = new T.CanvasTexture(c)
  m.colorSpace = T.SRGBColorSpace
  m.anisotropy = 4
  return m
}

// ---------- peças juntadas ----------
const BLOCO = 90
class Balde {
  pos = new Float32Array(9000)
  cor = new Uint8Array(9000)
  n = 0
  cabe(k) {
    if (this.n + k <= this.pos.length) return
    const p = new Float32Array(Math.max(this.pos.length * 2, this.n + k)),
      c = new Uint8Array(p.length)
    p.set(this.pos)
    c.set(this.cor)
    this.pos = p
    this.cor = c
  }
  malha(material) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(this.pos.slice(0, this.n), 3))
    g.setAttribute('color', new T.BufferAttribute(this.cor.slice(0, this.n), 3, true))
    g.computeBoundingSphere()
    return new T.Mesh(g, material)
  }
}
const soltas = new Map() // geometrias sem índice
function solta(geo) {
  if (!soltas.has(geo)) soltas.set(geo, (geo.index ? geo.toNonIndexed() : geo).attributes.position.array)
  return soltas.get(geo)
}
export function criarPecas(cena) {
  const blocos = new Map(),
    luzes = new Map(),
    o = new T.Object3D(),
    m = new T.Matrix4(),
    cor = new T.Color(),
    v = new T.Vector3()
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }),
    aceso = new T.MeshBasicMaterial({ vertexColors: true })
  function por(onde, base, c, x, y, z, w, h, d, geo = caixa, rx = 0, ry = 0, rz = 0) {
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    o.rotation.set(rx, ry, rz)
    o.updateMatrix()
    m.multiplyMatrices(base, o.matrix)
    const chave = Math.round(m.elements[12] / BLOCO) + ',' + Math.round(m.elements[14] / BLOCO)
    if (!onde.has(chave)) onde.set(chave, new Balde())
    const b = onde.get(chave),
      a = solta(geo)
    b.cabe(a.length)
    cor.set(c)
    const redondo = geo !== caixa
    for (let i = 0; i < a.length; i += 3) {
      v.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(m)
      b.pos[b.n] = v.x
      b.pos[b.n + 1] = v.y
      b.pos[b.n + 2] = v.z
      // um tico mais escuro embaixo: dá volume sem custar luz
      const s = onde === luzes ? 1 : redondo ? 0.86 + 0.14 * Math.min(1, Math.max(0, a[i + 1] + 0.6)) : 0.93 + 0.14 * a[i + 1]
      b.cor[b.n] = Math.min(255, cor.r * s * 255)
      b.cor[b.n + 1] = Math.min(255, cor.g * s * 255)
      b.cor[b.n + 2] = Math.min(255, cor.b * s * 255)
      b.n += 3
    }
  }
  return {
    peca: (base, ...a) => por(blocos, base, ...a),
    luz: (base, ...a) => por(luzes, base, ...a),
    fechar() {
      const lista = []
      for (const [mapa, mat] of [
        [blocos, material],
        [luzes, aceso],
      ])
        for (const b of mapa.values()) {
          const x = b.malha(mat)
          if (mat === material) x.castShadow = x.receiveShadow = true
          cena.add(x)
          lista.push(x)
        }
      return lista
    },
  }
}

// junta as malhas de um grupo numa só, com a cor em cada ponto
export function juntar(g, opcoes = {}) {
  const pos = [],
    cor = []
  g.updateMatrixWorld(true)
  const inv = g.matrixWorld.clone().invert(),
    partes = []
  g.traverse((o) => o.isMesh && partes.push(o))
  const v = new T.Vector3()
  for (const o of partes) {
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry,
      p = geo.attributes.position,
      m = inv.clone().multiply(o.matrixWorld)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m)
      pos.push(v.x, v.y, v.z)
      cor.push(o.material.color.r, o.material.color.g, o.material.color.b)
    }
  }
  const s = [g.scale.clone(), g.position.clone(), g.quaternion.clone()]
  g.clear()
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(cor, 3))
  geo.computeVertexNormals()
  g.add(new T.Mesh(geo, opcoes.basico ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true })))
  return g
}

// ---------- distância até a pista ----------
export function criarMedidor() {
  const amostras = []
  for (let s = 0; s < L; s += 4) {
    const p = M.nodes[s]
    amostras.push([p.x, p.y, p.z, meia(s), !!M.pontes[s], s])
  }
  // [distância, altura da pista, meia largura, metro]
  return (x, z, semPonte) => {
    let q = 1e12,
      r = amostras[0]
    for (const a of amostras) {
      if (semPonte && a[4]) continue
      const u = a[0] - x,
        w = a[2] - z,
        k = u * u + w * w
      if (k < q) {
        q = k
        r = a
      }
    }
    return [Math.sqrt(q), r[1], r[3], r[5]]
  }
}

// ---------- terreno e água ----------
// natural(x,z) é a altura sem a pista; cores(h, inclinação, x, z, distância da pista) devolve um T.Color
export function criarTerreno(cena, medir, { natural, cores, agua, margem = 230, passo = 6 }) {
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9
  for (const p of M.nodes) {
    x0 = Math.min(x0, p.x)
    x1 = Math.max(x1, p.x)
    z0 = Math.min(z0, p.z)
    z1 = Math.max(z1, p.z)
  }
  x0 -= margem
  z0 -= margem
  const nx = Math.ceil((x1 + margem - x0) / passo),
    nz = Math.ceil((z1 + margem - z0) / passo)
  const alt = new Float32Array((nx + 1) * (nz + 1)),
    dist = new Float32Array(alt.length)
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = x0 + i * passo,
        z = z0 + j * passo,
        [d, y, w] = medir(x, z, true)
      const k = j * (nx + 1) + i
      dist[k] = d
      const n = natural(x, z)
      alt[k] = y - 1.5 + (n - y + 1.5) * suave(w + 9, w + 40, d)
      // embaixo de ponte o chão fica sempre abaixo do tabuleiro
      const [d2, y2, w2, s2] = medir(x, z)
      if (M.pontes[s2] && d2 < w2 + 9) alt[k] = Math.min(alt[k], y2 - 2.4)
    }
  const altura = (x, z) => {
    const u = Math.max(0, Math.min(nx - 0.001, (x - x0) / passo)),
      v = Math.max(0, Math.min(nz - 0.001, (z - z0) / passo)),
      i = Math.floor(u),
      j = Math.floor(v),
      a = (p, q) => alt[(j + q) * (nx + 1) + i + p],
      f = u - i,
      g = v - j
    return f + g < 1 ? a(0, 0) + (a(1, 0) - a(0, 0)) * f + (a(0, 1) - a(0, 0)) * g : a(1, 1) + (a(0, 1) - a(1, 1)) * (1 - f) + (a(1, 0) - a(1, 1)) * (1 - g)
  }
  const pos = new Float32Array(alt.length * 3),
    cor = new Float32Array(alt.length * 3),
    ix = []
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const k = j * (nx + 1) + i,
        x = x0 + i * passo,
        z = z0 + j * passo
      pos.set([x, alt[k], z], k * 3)
      const inc = Math.hypot(altura(x + 3, z) - altura(x - 3, z), altura(x, z + 3) - altura(x, z - 3)) / 6
      cores(alt[k], inc, x, z, dist[k]).toArray(cor, k * 3)
      if (i < nx && j < nz) ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('color', new T.BufferAttribute(cor, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  const chao = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))
  chao.receiveShadow = true
  cena.add(chao)

  let relogio = null,
    neblina = null
  if (agua) {
    // a água sabe a própria profundidade, pra fazer espuma na beira
    const p = [],
      f = [],
      q = [],
      mapa = new Map()
    const vert = (i, j) => {
      const k = j * (nx + 1) + i
      if (!mapa.has(k)) {
        mapa.set(k, p.length / 3)
        p.push(x0 + i * passo, agua.nivel, z0 + j * passo)
        f.push(agua.nivel - alt[k])
      }
      return mapa.get(k)
    }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * (nx + 1) + i
        if (Math.min(alt[k], alt[k + 1], alt[k + nx + 1], alt[k + nx + 2]) > agua.nivel + 0.2) continue
        const [a, b, c, d] = [vert(i, j), vert(i + 1, j), vert(i, j + 1), vert(i + 1, j + 1)]
        q.push(a, c, b, b, c, d)
      }
    if (agua.longe) {
      // moldura até o horizonte, em volta da grade
      const R = 1500,
        X = x0 + nx * passo,
        Z = z0 + nz * passo
      for (const [a, b, c, d] of [
        [-R, -R, R, z0],
        [-R, Z, R, R],
        [-R, z0, x0, Z],
        [X, z0, R, Z],
      ]) {
        const n = p.length / 3
        p.push(a, agua.nivel, b, c, agua.nivel, b, a, agua.nivel, d, c, agua.nivel, d)
        f.push(9, 9, 9, 9)
        q.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
      }
    }
    const ag = new T.BufferGeometry()
    ag.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    ag.setAttribute('fundo', new T.Float32BufferAttribute(f, 1))
    ag.setIndex(q)
    const mat = new T.ShaderMaterial({
      uniforms: {
        t: { value: 0 },
        raso: { value: new T.Color(agua.raso) },
        fundoCor: { value: new T.Color(agua.fundo) },
        brilho: { value: new T.Color(agua.brilho) },
        nevoa: { value: cena.fog.color },
        perto: { value: cena.fog.near },
        longe: { value: cena.fog.far },
        sol: { value: agua.sol.clone().normalize() },
      },
      vertexShader: `attribute float fundo;varying float f;varying vec3 w;varying float z;
void main(){f=fundo;w=(modelMatrix*vec4(position,1.)).xyz;vec4 v=viewMatrix*vec4(w,1.);z=-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform float t,perto,longe;uniform vec3 raso,fundoCor,brilho,nevoa,sol;varying float f;varying vec3 w;varying float z;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
void main(){
 vec2 p=w.xz;float a=n(p*.16+vec2(t*.35,t*.2)),b=n(p*.31-vec2(t*.3,-t*.25));
 vec3 c=mix(raso,fundoCor,smoothstep(.2,4.5,f+a*.9));
 float perto2=1.-smoothstep(60.,260.,z);
 float fio=smoothstep(.045,.0,abs(a-b)-.01)*perto2;
 c=mix(c,brilho,fio*.34);
 float beira=smoothstep(.55,.35,f+.28*sin(t*1.3+a*7.))*step(-.4,f);
 c=mix(c,vec3(1.),beira*.75);
 vec3 olho=normalize(cameraPosition-w),nn=normalize(vec3((a-.5)*.42,1.,(b-.5)*.42));
 float r=max(0.,dot(reflect(-sol,nn),olho));
 float fres=pow(1.-max(0.,olho.y),4.);
 c=mix(c,nevoa,fres*.45);
 c+=brilho*(pow(r,120.)*.7+pow(r,14.)*.1);
 c=mix(c,nevoa,smoothstep(perto,longe,z));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 ${COR}
}`,
    })
    cena.add(new T.Mesh(ag, mat))
    relogio = (t) => (mat.uniforms.t.value = t / 1000)
    neblina = (a, b) => {
      mat.uniforms.perto.value = a
      mat.uniforms.longe.value = b
    }
  }
  return { altura, relogio, neblina }
}

// ---------- pista ----------
// cada faixa vai de (x0,y0) a (x1,y1) com uma cor; tudo vira uma malha só a cada 100 m
export function criarPista(cena, estilo) {
  const grao = tela(256, 256, (c, w, h) => {
    const a = c.createImageData(w, h)
    for (let j = 0; j < a.data.length; j += 4) {
      const n = 226 + Math.random() * 29
      a.data.set([n, n, n, 255], j)
    }
    c.putImageData(a, 0, 0)
    for (let i = 0; i < 160; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(150,150,150,.25)'
      c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2)
    }
  })
  grao.wrapS = grao.wrapT = T.RepeatWrapping
  const material = new T.MeshStandardMaterial({ map: grao, vertexColors: true, roughness: 0.88, side: T.DoubleSide })
  const cor = new T.Color(),
    malhas = []
  for (let ini = 0; ini < L; ini += 100) {
    const fim = Math.min(L, ini + 100),
      vs = [],
      ns = [],
      cs = [],
      us = [],
      ix = []
    let atual = frame(ini)
    for (let s = ini; s < fim; s++) {
      const prox = frame(s + 1),
        w0 = meia(s),
        w1 = meia(s + 1)
      const faixa = (a0, y0, b0, y1, c, a1 = a0, b1 = b0) => {
        if (a0 > b0) [a0, y0, a1, b0, y1, b1] = [b0, y1, b1, a0, y0, a1] // sempre a mesma face pra cima
        const k = vs.length / 3
        cor.set(c)
        for (const [q, x, y] of [
          [atual, a0, y0],
          [atual, b0, y1],
          [prox, a1, y0],
          [prox, b1, y1],
        ]) {
          vs.push(q.p.x + q.right.x * x + q.normal.x * y, q.p.y + q.right.y * x + q.normal.y * y, q.p.z + q.right.z * x + q.normal.z * y)
          ns.push(q.normal.x, q.normal.y, q.normal.z)
          cs.push(cor.r, cor.g, cor.b)
          us.push(x / 5, (q === atual ? s : s + 1) / 5)
        }
        ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
      }
      estilo(s, w0, w1, faixa, Math.abs(curva(s)))
      atual = prox
    }
    const g = new T.BufferGeometry()
    for (const [n, d, k] of [
      ['position', vs, 3],
      ['normal', ns, 3],
      ['color', cs, 3],
      ['uv', us, 2],
    ])
      g.setAttribute(n, new T.Float32BufferAttribute(d, k))
    g.setIndex(ix)
    g.computeBoundingSphere()
    const o = new T.Mesh(g, material)
    o.receiveShadow = true
    cena.add(o)
    malhas.push(o)
  }
  return malhas
}
export { T, point, frame }
