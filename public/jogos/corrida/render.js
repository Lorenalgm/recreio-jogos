const ms = (value) => (value == null ? '—' : Math.round(value) + ' ms')
import * as T from 'three'
import { point, L, M, paints, usarPercurso, CARGA } from './course.js'
import { align, construir } from './mundo.js'
import { criarEfeitos } from './efeitos.js'
import { COR } from './cor.js'
const box = new T.BoxGeometry(),
  rod = new T.CylinderGeometry(1, 1, 1, 12),
  ball = new T.SphereGeometry(1, 12, 8),
  cone = new T.ConeGeometry(1, 1, 8),
  pi = Math.PI
const TOQUE = matchMedia('(pointer:coarse)').matches
let reflexo = null // céu do mapa em uso, refletido no verniz
// ---------- sombra do carro ----------
// Mancha macia no formato do carro: escura só debaixo dele, some logo depois da lataria.
const SOMBRA = [3.9, 5.7] // largura e comprimento
const manchaSombra = (() => {
  const w = 96,
    h = 140,
    c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d'),
    a = g.createImageData(w, h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      // distância até um retângulo arredondado do tamanho do carro
      const x = Math.max(0, Math.abs(((i + 0.5) / w - 0.5) * SOMBRA[0]) - 0.55),
        y = Math.max(0, Math.abs(((j + 0.5) / h - 0.5) * SOMBRA[1]) - 1.45),
        u = Math.max(0, 1 - Math.hypot(x, y) / 1.38)
      a.data.set([255, 255, 255, 255 * u * u * (3 - 2 * u)], (j * w + i) * 4)
    }
  g.putImageData(a, 0, 0)
  return new T.CanvasTexture(c)
})()
const cache = new Map()
function mesh(g, geo, c, x, y, z, w, h, d) {
  if (!cache.has(c)) cache.set(c, new T.MeshStandardMaterial({ color: c }))
  const o = new T.Mesh(geo, cache.get(c))
  o.position.set(x, y, z)
  o.scale.set(w, h, d)
  g.add(o)
  return o
}
// Bake colored bodywork into one draw call, keeping the wheels independent.
function bake(g, verniz) {
  const pos = [],
    norm = [],
    colors = [],
    indices = []
  for (const part of [...g.children]) {
    if (!part.isMesh) continue
    part.updateMatrix()
    const geo = part.geometry.clone().applyMatrix4(part.matrix),
      offset = pos.length / 3
    pos.push(...geo.attributes.position.array)
    norm.push(...geo.attributes.normal.array)
    for (let i = 0; i < geo.attributes.position.count; i++) colors.push(...part.material.color.toArray())
    if (geo.index) for (const i of geo.index.array) indices.push(offset + i)
    else for (let i = 0; i < geo.attributes.position.count; i++) indices.push(offset + i)
    geo.dispose()
    g.remove(part)
  }
  const geo = new T.BufferGeometry()
  for (const [name, data] of [
    ['position', pos],
    ['normal', norm],
    ['color', colors],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(data, 3))
  geo.setIndex(indices)
  // verniz leve; no celular é só um brilho mais vivo, que sai de graça
  const out = new T.Mesh(
    geo,
    verniz && !TOQUE
      ? new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.05, clearcoat: 0.55, clearcoatRoughness: 0.18, envMap: reflexo, envMapIntensity: 0.3 })
      : new T.MeshStandardMaterial({ vertexColors: true, roughness: verniz ? 0.42 : 0.54, metalness: 0.08 }),
  )
  out.castShadow = false // a sombra do carro é a mancha macia
  out.receiveShadow = true
  g.add(out)
  return out
}
function kart(scene, id, style, paint) {
  const g = new T.Group(),
    c = paints[paint][1]
  scene.add(g)
  function part(geo, col, ...args) {
    return mesh(g, geo, col, ...args)
  }
  const dark = 0x141e36,
    cream = 0xfff4d9,
    rally = style === 1,
    rs = style === 2
  const wheels = []
  part(box, dark, 0, 0.39, 0, 2.16, 0.25, 3.62)
  part(box, c, 0, 0.69, 0, 2.18, 0.52, 3.6)
  part(ball, c, 0, 0.87, 0.14, 1.14, 0.48, 1.86)
  part(box, c, 0, 0.62, 1.82, 2.16, 0.42, 0.28)
  part(box, dark, 0, 0.41, 1.98, 2.26, 0.13, 0.17)
  part(ball, 0x172d50, 0, 1.13, -0.14, 0.94, rally ? 0.79 : 0.61, 1.12)
  part(box, c, 0, rally ? 1.77 : 1.6, -0.22, 1.48, 0.14, rally ? 1.36 : 0.97)
  for (let x of [-1, 1]) {
    for (let z of [-1.13, 1.15]) {
      const wheel = new T.Group()
      g.add(wheel)
      wheel.position.set(x * 1.04, 0.49, z)
      wheels.push(wheel)
      function hub(col, r, h, dx) {
        mesh(wheel, rod, col, dx, 0, 0, r, h, r).rotation.z = pi / 2
      }
      hub(0x111522, 0.48, 0.45, 0)
      hub(0xabbad1, 0.32, 0.47, 0)
      hub(dark, 0.265, 0.49, 0)
      hub(cream, 0.1, 0.52, 0)
      for (let j = 0; j < 5; j++)
        mesh(wheel, box, 0xf7c669, x * 0.252, 0, 0, 0.03, 0.055, 0.51).rotation.x = (j * pi) / 5
      part(ball, c, x * 0.94, 0.9, z, 0.38, 0.23, 0.65)
    }
    part(box, cream, x * 0.75, 0.82, 1.969, 0.52, 0.16, 0.05)
    part(box, dark, x * 0.75, 0.76, -1.81, 0.69, 0.29, 0.12)
    for (let j = 0; j < 3; j++) part(box, 0xff3028, x * (0.53 + 0.21 * j), 0.77, -1.883, 0.15, 0.17, 0.04)
    part(rod, 0x8497ae, x * 0.76, 0.36, -1.88, 0.15, 0.31, 0.15).rotation.x = pi / 2
    part(rod, dark, x * 0.76, 0.36, -2.05, 0.106, 0.04, 0.106).rotation.x = pi / 2
    part(box, c, x * 1.12, 1.24, 0.56, 0.32, 0.16, 0.26)
    part(box, cream, x * 0.21, 0.97, -1.47, 0.19, 0.045, 0.68)
    part(box, cream, x * 0.21, rally ? 1.85 : 1.68, -0.22, 0.19, 0.026, rally ? 1.36 : 0.97)
    part(box, dark, x * 0.82, 1.24, -1.48, 0.11, 0.66, 0.21)
    part(box, c, x * 1.02, 1.58, -1.5, 0.09, 0.32, 0.56)
  }
  part(box, rs ? dark : c, 0, 1.57, -1.48, rs ? 2.5 : 2.09, 0.12, 0.46)
  part(box, cream, 0, 0.72, -1.829, 0.58, 0.25, 0.05)
  for (let j = -3; j <= 3; j++) part(box, dark, j * 0.22, 0.28, -1.76, 0.05, 0.18, 0.42)
  if (rally) {
    part(box, c, 0, 1.19, -0.93, 1.9, 0.93, 0.9)
    part(box, 0x162c4a, 0, 1.33, -1.4, 1.72, 0.51, 0.05)
    part(box, dark, 0, 1.8, -0.28, 1.7, 0.1, 1.52)
  }
  if (rs) {
    g.scale.set(1.05, 0.84, 1.08)
    part(box, dark, 0, 0.26, 1.95, 2.44, 0.1, 0.5)
  }
  if (rally) for (let j = -2; j <= 2; j++) part(ball, 0xffe49c, j * 0.28, 1.95, 0.27, 0.125, 0.125, 0.125)
  if (rs) part(box, dark, 0, 1.8, -0.23, 0.55, 0.22, 0.58)
  const flame = new T.Group()
  g.add(flame)
  for (let x of [-0.76, 0.76]) {
    mesh(flame, cone, 0xff8a1f, x, 0.36, -2.75, 0.26, 1.6, 0.26).rotation.x = -pi / 2
    mesh(flame, cone, 0xfff1a8, x, 0.36, -2.5, 0.16, 1, 0.16).rotation.x = -pi / 2
  }
  const tag = document.createElement('span')
  tag.className = 'label'
  document.getElementById('tags').append(tag)
  const chama = bake(flame)
  chama.material.emissive.setHex(0xff7a1f)
  chama.material.emissiveIntensity = 0.6
  const body = bake(g, true),
    surfaces = [body, ...wheels.map((w) => bake(w)), chama]
  // A single low-poly silhouette for opponents in the distance.
  const simple = new T.Group()
  mesh(simple, box, c, 0, 0.69, 0, 2.24, 0.86, 3.7)
  mesh(simple, box, dark, 0, 1.22, -0.17, 1.86, 0.72, 1.86)
  mesh(simple, box, c, 0, 1.63, -0.22, 1.75, 0.16, 1.52)
  mesh(simple, box, c, 0, 1.53, -1.5, 2.32, 0.13, 0.5)
  mesh(simple, box, dark, 0, 0.31, 0, 2.2, 0.2, 3.91)
  for (let side of [-1, 1]) {
    mesh(simple, box, 0xff341c, side * 0.73, 0.8, -1.89, 0.59, 0.21, 0.12)
    for (let z of [-1.18, 1.18]) mesh(simple, box, dark, side * 1.04, 0.46, z, 0.46, 0.91, 0.85)
  }
  const lite = bake(simple)
  g.add(lite)
  surfaces.push(lite)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(...SOMBRA),
    new T.MeshBasicMaterial({ map: manchaSombra, color: 0x141a30, opacity: 0.6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  )
  shadow.rotation.x = -pi / 2
  shadow.position.y = 0.06
  g.add(shadow)
  return {
    g,
    tag,
    flame,
    wheels,
    style,
    paint,
    surfaces,
    body,
    lite,
    shadow,
    remove() {
      tag.remove()
      scene.remove(g)
      g.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
    },
  }
}
export async function rendererForGame() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(58, 1, 0.4, 1700)
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  document.body.append(renderer.domElement)
  const sun = new T.DirectionalLight(),
    ambiente = new T.HemisphereLight()
  scene.add(sun, sun.target, ambiente)
  renderer.shadowMap.type = T.PCFSoftShadowMap
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(TOQUE ? 1024 : 2048)
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.05
  sun.shadow.intensity = 0.5 // sombra clara: marca o chão sem virar mancha escura na pista
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 0.1, far: 220 })
  sun.shadow.camera.updateProjectionMatrix()
  scene.fog = new T.Fog(0xffffff, 100, 400)
  const ceu = { alto: { value: new T.Color() }, baixo: { value: new T.Color() }, halo: { value: new T.Color() }, sol: { value: new T.Vector3() }, tela: { value: 1 } }
  const sky = new T.Mesh(
    new T.SphereGeometry(1500, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: ceu,
      vertexShader: 'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 alto,baixo,halo,sol;uniform float tela;varying vec3 dir;
void main(){vec3 n=normalize(dir);float l=max(0.,dot(n,sol));
 vec3 c=mix(baixo,alto,smoothstep(-.02,.5,n.y));
 c=mix(c,halo,pow(l,7.)*.42);c+=halo*(pow(l,60.)*.35+smoothstep(.9975,.9985,l));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 if(tela>.5)${COR}
}`,
    }),
  )
  sky.renderOrder = -1
  scene.add(sky)
  let low = false,
    mode = 'auto',
    fpsTime = 0,
    frames = 0,
    slow = 0,
    teste = 0, // fps de antes de baixar, pra conferir se adiantou
    piso = 38,
    scale = 1,
    lastShadow = -Infinity
  renderer.shadowMap.autoUpdate = false
  let stats = location.search.includes('stats')
  const meter = document.createElement('output')
  meter.id = 'meter'
  document.body.append(meter)
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
      stats = !stats
      meter.textContent = stats ? 'Medindo…' : ''
    }
  })
  function resize() {
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
    const maxPixels = low ? 720000 : mode === 'high' ? 2800000 : 1650000
    const ratio = Math.min(low ? 1 : mode === 'high' ? 1.75 : matchMedia('(pointer:coarse)').matches ? 2 : 1.4, devicePixelRatio, Math.sqrt(maxPixels / (innerWidth * innerHeight))) * scale
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight)
    renderer.shadowMap.enabled = !low
    envernizar()
    renderer.shadowMap.needsUpdate = true
    nevoa()
  }
  function quality(value) {
    mode = value
    low = value === 'low'
    scale = 1
    slow = frames = fpsTime = 0
    resize()
  }
  // ---------- mapa ----------
  const mundos = [],
    models = new Map()
  let mundo = null
  const nuvens = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ fog: false }), 90),
    tmp = new T.Object3D()
  for (let i = 0; i < 90; i++) {
    const g = Math.floor(i / 5),
      k = i % 5,
      a = g * 2.4,
      q = 620 + 200 * Math.sin(g * 4.1)
    tmp.position.set(Math.cos(a) * q + (k - 2) * 21 * Math.sin(a), 150 + Math.sin(g * 5) * 55 + (k === 2 ? 9 : k % 2 ? 4 : 0), Math.sin(a) * q - (k - 2) * 21 * Math.cos(a))
    tmp.scale.set(26, (k === 2 ? 17 : k % 2 ? 13 : 8), 22)
    tmp.updateMatrix()
    nuvens.setMatrixAt(i, tmp.matrix)
  }
  scene.add(nuvens)
  function nevoa() {
    if (!mundo) return
    const { tema } = mundo
    scene.fog.color.setHex(tema.nevoa)
    scene.fog.near = low ? tema.perto * 0.55 : tema.perto
    scene.fog.far = low ? tema.longe * 0.5 : tema.longe
    Object.assign(mundo.cena.fog, { near: scene.fog.near, far: scene.fog.far })
    mundo.aguaPerto?.(scene.fog.near, scene.fog.far)
  }
  // o céu de cada mapa vira o reflexo do verniz; em 'Desempenho' o verniz sai
  const reflexos = []
  function refletir(i) {
    if (TOQUE) return
    if (!reflexos[i]) {
      const pmrem = new T.PMREMGenerator(renderer),
        so = new T.Scene()
      ceu.tela.value = 0
      sky.position.set(0, 0, 0)
      so.add(sky)
      reflexos[i] = pmrem.fromScene(so, 0.03, 1, 1700).texture
      scene.add(sky)
      ceu.tela.value = 1
      pmrem.dispose()
    }
    reflexo = reflexos[i]
    envernizar()
  }
  function envernizar() {
    if (TOQUE) return
    for (const { body: { material: m } } of models.values()) {
      m.clearcoat = low ? 0 : 0.55
      m.envMap = low ? null : reflexo
      m.needsUpdate = true
    }
  }
  const podium = new T.Group()
  scene.add(podium)
  function mapa(i) {
    usarPercurso(i)
    if (mundo) scene.remove(mundo.cena)
    mundo = mundos[i] ||= construir(i)
    scene.add(mundo.cena)
    const { ceu: c, luz: l, nuvem } = mundo.tema
    ceu.alto.value.setHex(c.alto)
    ceu.baixo.value.setHex(c.baixo)
    ceu.halo.value.setHex(c.halo)
    ceu.sol.value.set(...c.sol).normalize()
    sun.color.setHex(l.sol)
    sun.intensity = l.forca * 1.22
    ambiente.color.setHex(l.ceu)
    ambiente.groundColor.setHex(l.chao)
    ambiente.intensity = l.ambiente * 0.86
    refletir(i)
    nuvens.material.color.setHex(nuvem)
    align(podium, 0)
    lastShadow = -Infinity
    previous = ''
    nevoa()
  }
  for (let i = 0; i < 3; i++) {
    const o = mesh(podium, box, [0xffc33e, 0xc4d3e4, 0xd98a57][i], [0, 3.8, -3.8][i], [1, 0.66, 0.38][i], 0, 3.63, [2, 1.32, 0.76][i], 5)
    o.receiveShadow = true
  }
  const confetti = new T.InstancedMesh(box, new T.MeshBasicMaterial(), 155)
  podium.add(confetti)
  for (let i = 0; i < 155; i++) confetti.setColorAt(i, new T.Color([0xf7673e, 0x1ac098, 0xffcb43, 0x5784ee][i % 4]))
  // faíscas da curva, rastro do turbo e poeira fora da pista
  const FAISCAS = 36,
    faiscas = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), FAISCAS),
    corF = new T.Color()
  for (let i = 0; i < FAISCAS; i++) faiscas.setColorAt(i, corF.setHex(0xffffff))
  faiscas.frustumCulled = false
  scene.add(faiscas)
  // riscos de vento, presos na câmera
  const vento = new T.InstancedMesh(box, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, fog: false, depthWrite: false }), 26)
  vento.frustumCulled = false
  scene.add(vento)
  const efeitos = criarEfeitos(scene, TOQUE)
  let last = performance.now(),
    previous = '',
    balanco = 0,
    antesNoAr = false
  const cameraTarget = new T.Vector3()
  addEventListener('resize', resize)
  mapa(0)
  resize()
  function render(now, view) {
    const dt = Math.min(0.1, (now - last) * 0.001)
    last = now
    const { ps, focus, phase, t, laps } = view
    const preview = phase === 'garage',
      room = phase === 'lobby',
      end = phase === 'result'
    const change = previous !== phase
    previous = phase
    const me = ps.find((p) => p.id === focus) || ps[0]
    if (!me) return
    const d = preview ? 8 : end ? 0 : me.d
    const speed = me.v || 0
    const alcance = scene.fog.far
    mundo.update(now, { d: d < 0 ? 0 : d % L, v: speed, t, L }, cam.position, alcance)
    sky.position.copy(cam.position)
    nuvens.position.set(cam.position.x, 0, cam.position.z)
    nuvens.rotation.y = now * 0.000004
    podium.visible = end
    for (const [id, a] of models)
      if (!ps.some((p) => p.id === id)) {
        a.remove()
        models.delete(id)
      }
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i]
      let a = models.get(p.id)
      if (!a || a.style !== p.car || a.paint !== p.paint) {
        a?.remove()
        a = kart(scene, p.id, p.car, p.paint)
        models.set(p.id, a)
        if (low) envernizar()
      }
      const own = p.id === focus
      const delta = ((p.d - me.d + L * 10 + L / 2) % L) - L / 2
      a.g.visible = end || preview || room || (delta > -13 && delta < (low ? 130 : 230))
      if (!a.g.visible) {
        a.tag.hidden = true
        continue
      }
      const simplified = !own && !end && !room && delta > (low ? 16 : 40)
      a.body.visible = !simplified
      a.lite.visible = simplified
      for (const w of a.wheels) w.visible = !simplified
      const h = p.h || 0
      if (end) {
        const x = i < 3 ? [0, -3.8, 3.8][i] : (i - 7) * 3.05
        align(a.g, i < 3 ? 0 : 7, x, i < 3 ? [2.04, 1.36, 0.8][i] : 0)
        a.g.rotateY(pi + 0.08 * Math.sin(i))
      } else if (preview) {
        align(a.g, 8, 0, 0.03)
        a.g.rotateY(0.35 * Math.sin(now * 0.00056) - 0.18)
      } else {
        align(a.g, p.d, p.x, 0.035 + h)
        // na curva carregada o carro atravessa um pouco
        a.vira = (a.vira || 0) + ((p.c > 0.15 ? Math.sign(-p.dx || 0) * Math.min(0.2, p.c * 0.16) : 0) - (a.vira || 0)) * Math.min(1, dt * 7)
        a.g.rotateY(-p.dx * 0.019 + a.vira)
        a.g.rotateZ(p.dx * 0.006)
        const sobe = h - (a.h ?? h)
        a.h = h
        a.bico = (a.bico || 0) + ((h > 0.02 && dt ? Math.max(-0.3, Math.min(0.3, (sobe / dt) * -0.028)) : 0) - (a.bico || 0)) * Math.min(1, dt * 12)
        a.g.rotateX(a.bico)
        if (p.hit) a.g.rotateY(Math.sin(now * 0.03) * 0.16 * p.hit)
      }
      // no salto a mancha fica no chão, abre e clareia
      a.shadow.position.y = 0.06 - (end || preview ? 0 : h)
      a.shadow.scale.setScalar(1 + h * 0.08)
      a.shadow.material.opacity = 0.6 / (1 + (end || preview ? 0 : h) * 0.45)
      a.flame.visible = !!p.b && !end
      if (p.b) a.flame.scale.z = 0.8 + 0.35 * Math.sin(now * 0.05 + p.id)
      if (!simplified) for (const wheel of a.wheels) wheel.rotation.x += dt * p.v * 2
      const fade = !own && !room && !end && delta < 3 && delta > -10 && Math.abs(p.x - me.x) < 2.45
      for (const o of a.surfaces) {
        if (o.material.transparent !== fade) {
          o.material.transparent = fade
          o.material.depthWrite = !fade
          o.material.opacity = fade ? 0.22 : 1
          o.material.needsUpdate = true
        }
      }
      a.near = delta > 0 && delta < 70 && !own && !fade
    }
    let eye, target
    const tall = cam.aspect < 0.92
    if (preview) {
      eye = point(2.55, 5.1, 2.64)
      target = point(8, tall ? 0 : -3.7, tall ? -1.9 : 1.04)
    } else if (room) {
      // de frente pro grid, passeando devagar
      const g = now * 0.00022,
        fundo = Math.min(17, 4 + Math.ceil(ps.length / 4) * 5.8)
      eye = point(tall ? 15 : 12, (tall ? 0 : 3) + Math.sin(g) * 4, tall ? 6.5 : 4.4)
      target = point(-fundo / 2, tall ? 0 : 5, tall ? -4.5 : 1)
    } else if (end) {
      eye = point(-15, 1, 5.1)
      target = point(0, tall ? 0 : -4.2, tall ? 0 : 2.48)
      for (let i = 0; i < 155; i++) {
        tmp.position.set(Math.sin(i * 4) * 8, 11 - ((now * 0.003 + i * 1.5) % 11), Math.cos(i * 65) * 4)
        tmp.scale.set(0.11, 0.24, 0.02)
        tmp.rotation.set(now * 0.002 + i, i, now * 0.003 + i)
        tmp.updateMatrix()
        confetti.setMatrixAt(i, tmp.matrix)
      }
      confetti.instanceMatrix.needsUpdate = true
    } else if (t < -1500) {
      const u = Math.max(0, Math.min(1, (t + 4200) / 2700)),
        e = u * u * (3 - 2 * u)
      eye = point(d + 15 - 24.7 * e, me.x + 9 * Math.sin(e * pi) + 3 * (1 - e), 6.2 - 1.4 * e)
      target = point(d + 7 * e, me.x, 1.1)
    } else if (me.f) {
      // chegou: a câmera dá a volta no carro
      const g = Math.min(1.9, (view.desde || 0) / 1500)
      eye = point(d - 9.7 * Math.cos(g), me.x + 8.5 * Math.sin(g), 3.6)
      target = point(d + 1, me.x, 1)
    } else {
      const h = me.h || 0
      eye = point(d - 9.4 - (me.b ? 1.2 : 0), me.x * 0.86, 4.6 + h * 0.62)
      target = point(d + 10 + speed * 0.07, me.x * 0.66, 0.75 + h * 0.45)
    }
    const snap = change || eye.distanceTo(cam.position) > 26
    cam.position.lerp(eye, snap ? 1 : 1 - Math.exp(-dt * 19))
    cameraTarget.lerp(target, snap ? 1 : 1 - Math.exp(-dt * 15))
    const noAr = (me.h || 0) > 1.2
    if (me.hit > 0.5 || (antesNoAr && !noAr && phase === 'race')) balanco = Math.max(balanco, me.hit > 0.5 ? 0.34 : 0.16)
    antesNoAr = noAr
    balanco *= Math.exp(-dt * 7)
    if (balanco > 0.01) cam.position.y += Math.sin(now * 0.055) * balanco
    cam.up.set(0, 1, 0)
    cam.lookAt(cameraTarget)
    if (!room && !preview && !end) cam.rotateZ(-me.dx * 0.0035)
    cam.fov += ((preview ? 54 : (me.b && !me.f ? 70 : 60) + (tall ? 8 : 0)) - cam.fov) * Math.min(1, dt * 6)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    if (!low && (change || Math.abs(d - lastShadow) > 5)) {
      const center = point(d + 16)
      sun.target.position.copy(center)
      sun.position.copy(center).add(new T.Vector3(...mundo.tema.luz.dir))
      lastShadow = d
      renderer.shadowMap.needsUpdate = true
    }
    for (const p of ps) {
      const a = models.get(p.id)
      if (!a.g.visible || preview || (!end && !room && !a.near) || (end && ps.indexOf(p) > 2)) {
        a.tag.hidden = true
        continue
      }
      const q = a.g.position.clone()
      q.y += 2.65
      q.project(cam)
      if (q.z < 0 || q.z >= 1 || Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.95) {
        a.tag.hidden = true
        continue
      }
      if (a.tag.textContent !== p.name) a.tag.textContent = p.name
      a.tag.hidden = false
      a.tag.style.transform =
        'translate3d(' + Math.round((q.x + 1) * innerWidth * 0.5) + 'px,' + Math.round((1 - q.y) * innerHeight * 0.5) + 'px,0) translate(-50%,-100%)'
    }
    const corre = phase === 'race' && !me.f,
      carga = corre && me.c > 0.2 && !(me.h > 0.05),
      poeira = corre && Math.abs(me.x) > M.meia[Math.floor(d < 0 ? 0 : d % L)] && speed > 6
    faiscas.visible = corre && (!!me.b || carga || poeira)
    if (faiscas.visible) {
      const c = me.b ? 0xffb52e : carga ? (me.c > CARGA[1] ? 0xff5ad1 : me.c > CARGA[0] ? 0xffa21f : 0x6fd8ff) : 0xe9d3a0
      for (let i = 0; i < FAISCAS; i++) {
        const u = (now * 0.0034 + i * 0.381) % 1,
          l = i % 2 ? 1 : -1
        tmp.position.copy(point(d - 1.3 - u * (carga ? 2.6 : 4.5), me.x + l * (1 + u * (carga ? 1.3 : 0.5) * ((i % 5) / 3)), (me.h || 0) + 0.18 + u * (1 - u) * (1.2 + (i % 4) * 0.7)))
        tmp.scale.setScalar((poeira && !me.b && !carga ? 0.3 : 0.13) * (1.15 - u))
        tmp.rotation.set(i, now * 0.01, 0)
        tmp.updateMatrix()
        faiscas.setMatrixAt(i, tmp.matrix)
        faiscas.setColorAt(i, corF.setHex(i % 4 ? c : 0xffffff))
      }
      faiscas.instanceMatrix.needsUpdate = faiscas.instanceColor.needsUpdate = true
    }
    vento.visible = corre && (!!me.b || !!me.vacuo)
    if (vento.visible) {
      vento.material.opacity = me.b ? 0.5 : 0.28
      for (let i = 0; i < 26; i++) {
        const u = (now * 0.0021 + i * 0.617) % 1,
          a = i * 2.4
        tmp.position.set(Math.cos(a) * (3.6 + (i % 4)) * cam.aspect * 0.75, Math.sin(a) * (3 + (i % 3) * 0.8), -26 + u * 24).applyMatrix4(cam.matrixWorld)
        tmp.quaternion.copy(cam.quaternion)
        tmp.scale.set(0.028, 0.028, 2.6)
        tmp.updateMatrix()
        vento.setMatrixAt(i, tmp.matrix)
      }
      vento.instanceMatrix.needsUpdate = true
    }
    efeitos.quadro({ now, dt, ps, models, cam, phase, low, trocou: change, altura: renderer.domElement.height })
    renderer.render(scene, cam)
    if (!fpsTime || change) {
      fpsTime = now
      frames = 0
    }
    if (++frames && now - fpsTime >= 1600) {
      const fps = Math.round((frames * 1000) / (now - fpsTime))
      if (!document.hidden && mode === 'auto') {
        // economia de bateria no iPhone trava em 30: se baixar não ganhou quadro nenhum, volta pra imagem boa
        if (teste && fps < teste * 1.12) {
          low = false
          piso = fps * 0.8
          slow = 0
          resize()
        }
        teste = 0
        slow = fps < (preview || room ? 21 : low ? 26 : piso) ? slow + 1 : 0
        if (slow >= 2 && (!low || scale > 0.72)) {
          if (low) scale = 0.72
          else teste = fps
          low = true
          slow = 0
          resize()
        }
      }
      frames = 0
      fpsTime = now
      if (stats)
        meter.textContent =
          fps + ' FPS · ' + (low ? $t('Desempenho') : $t('Qualidade')) + ' · ' + renderer.info.render.calls + ' desenhos' +
          (view.network ? '\nPing ' + ms(view.network.ping) + ' · Intervalo ' + ms(view.network.gap) : '')
    }
  }
  const info = () => ({ desenhos: renderer.info.render.calls, triangulos: renderer.info.render.triangles })
  return { render, quality, mapa, info }
}
