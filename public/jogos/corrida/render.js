const ms = (value) => (value == null ? '—' : Math.round(value) + ' ms')
import * as T from 'three'
import { frame, point, L, paints } from './course.js'
import { align, buildIsland } from './island.js'
const box = new T.BoxGeometry(),
  rod = new T.CylinderGeometry(1, 1, 1, 12),
  ball = new T.SphereGeometry(1, 12, 8),
  cone = new T.ConeGeometry(1, 1, 8),
  pi = Math.PI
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
function bake(g) {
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
  const out = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.54, metalness: 0.08 }),
  )
  out.castShadow = false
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
  part(ball, 0x303651, 0, 0.065, 0, 1.35, 0.035, 2.03)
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
  for (let x of [-0.76, 0.76]) mesh(flame, cone, 0x2ceeff, x, 0.36, -2.7, 0.2, 1.5, 0.2).rotation.x = -pi / 2
  const tag = document.createElement('span')
  tag.className = 'label'
  document.getElementById('tags').append(tag)
  const body = bake(g),
    surfaces = [body, ...wheels.map((w) => bake(w)), bake(flame)]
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
    new T.CircleGeometry(1, 26),
    new T.MeshBasicMaterial({ color: 0x17223b, opacity: 0.28, transparent: true, depthWrite: false }),
  )
  shadow.scale.set(1.56, 2.29, 1)
  shadow.rotation.x = -pi / 2
  shadow.position.y = 0.109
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
    cam = new T.PerspectiveCamera(58, 1, 0.17, 850)
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })
  document.body.append(renderer.domElement)
  const sun = new T.DirectionalLight(0xffdfb0, 2.35)
  scene.add(sun, sun.target, new T.HemisphereLight(0xfffaff, 0xffcfbc, 1.68))
  renderer.shadowMap.type = T.PCFSoftShadowMap
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.00037
  sun.shadow.normalBias = 0.045
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 0.1, far: 180 })
  sun.shadow.camera.updateProjectionMatrix()
  scene.fog = new T.FogExp2(0xffe1be, 0.0093)
  scene.background = new T.Color(0xffe4be)
  const sky = new T.Mesh(
    new T.SphereGeometry(750, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `
 varying vec3 dir;void main(){vec3 n=normalize(dir);float l=max(0.,dot(n,normalize(vec3(-.65,.36,.67))));
 vec3 c=mix(vec3(1.,.87,.73),vec3(.38,.73,.95),smoothstep(-.06,.46,n.y));
 c+=vec3(.38,.22,.04)*pow(l,15.)+vec3(.55,.6,.55)*smoothstep(.998,.999,l);gl_FragColor=vec4(c,1.);}`,
    }),
  )
  scene.add(sky)
  let low = false,
    mode = 'auto',
    fpsTime = 0,
    frames = 0,
    slow = 0,
    scale = 1,
    lastShadow = -Infinity
  renderer.shadowMap.autoUpdate = false
  let stats = location.search.includes('stats')
  const meter = document.createElement('output')
  meter.id = 'meter'
  document.body.append(meter)
  addEventListener('keydown', (e) => {
    if (
      e.code === 'KeyF' &&
      !e.repeat &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
    ) {
      stats = !stats
      meter.textContent = stats ? 'Medindo…' : ''
    }
  })
  function resize() {
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
    const maxPixels = low ? 720000 : mode === 'high' ? 2800000 : 1650000
    const ratio =
      Math.min(
        low ? 0.8 : mode === 'high' ? 1.6 : 1.2,
        devicePixelRatio,
        Math.sqrt(maxPixels / (innerWidth * innerHeight)),
      ) * scale
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight)
    renderer.shadowMap.enabled = !low
    renderer.shadowMap.needsUpdate = true
  }
  function quality(value) {
    mode = value
    low = value === 'low'
    scale = 1
    slow = frames = fpsTime = 0
    resize()
  }
  addEventListener('resize', resize)
  resize()
  const island = buildIsland(scene)
  const clouds = new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 0),
      new T.MeshBasicMaterial({ color: 0xfff8ed, fog: false }),
      72,
    ),
    tmp = new T.Object3D()
  for (let i = 0; i < 72; i++) {
    const a = Math.floor(i / 3) * 2.4,
      r = 250 + 82 * Math.sin(a * 4)
    tmp.position.set(Math.cos(a) * r + (i % 3) * 12, 39 + Math.sin(a * 5) * 15 + (i % 3) * 2, Math.sin(a) * r)
    tmp.scale.set(17, 5 + (i % 3) * 2, 10)
    tmp.updateMatrix()
    clouds.setMatrixAt(i, tmp.matrix)
  }
  scene.add(clouds)
  const models = new Map(),
    podium = new T.Group()
  scene.add(podium)
  align(podium, 0)
  for (let i = 0; i < 3; i++) {
    const o = mesh(
      podium,
      box,
      [0xffc33e, 0xc4d3e4, 0xd98a57][i],
      [0, 3.8, -3.8][i],
      [1, 0.66, 0.38][i],
      0,
      3.63,
      [2, 1.32, 0.76][i],
      5,
    )
    o.receiveShadow = true
  }
  const confetti = new T.InstancedMesh(box, new T.MeshBasicMaterial(), 155)
  podium.add(confetti)
  for (let i = 0; i < 155; i++)
    confetti.setColorAt(i, new T.Color([0xf7673e, 0x1ac098, 0xffcb43, 0x5784ee][i % 4]))
  const streaks = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: 0xffcf58 }),
    16,
  )
  scene.add(streaks)
  let last = performance.now(),
    previous = ''
  const cameraTarget = new T.Vector3()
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
    island.update(now, d, speed, t, Math.min(laps - 1, Math.max(0, Math.floor(d / L))), low)
    sky.position.copy(cam.position)
    clouds.position.copy(cam.position)
    clouds.position.y = 0
    clouds.rotation.y = now * 0.000005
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
      }
      const own = p.id === focus
      const delta = ((p.d - me.d + L * 10 + L / 2) % L) - L / 2
      a.g.visible = end || preview || room || (delta > -13 && delta < (low ? 85 : 152))
      if (!a.g.visible) {
        a.tag.hidden = true
        continue
      }
      const simplified = !own && !end && !room && (low || delta > 35)
      a.body.visible = !simplified
      a.lite.visible = simplified
      for (const w of a.wheels) w.visible = !simplified
      if (end) {
        const x = i < 3 ? [0, -3.8, 3.8][i] : (i - 7) * 3.05
        align(a.g, i < 3 ? 0 : 7, x, i < 3 ? [2.04, 1.36, 0.8][i] : 0)
        a.g.rotateY(pi + 0.08 * Math.sin(i))
      } else if (preview) {
        align(a.g, 8, 0, 0.03)
        a.g.rotateY(0.35 * Math.sin(now * 0.00056) - 0.18)
      } else {
        align(a.g, p.d, p.x, 0.035)
        a.g.rotateY(-p.dx * 0.019)
        a.g.rotateZ(p.dx * 0.005)
      }
      a.flame.visible = !!p.b && !end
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
      a.near = delta > 0 && delta < 54 && !own && !fade
    }
    let eye, target
    const tall = cam.aspect < 0.92
    if (preview) {
      eye = point(2.55, 5.1, 2.64)
      target = point(8, tall ? 0 : -3.7, tall ? -1.9 : 1.04)
    } else if (room) {
      eye = point(-22, 7.8, 7.4)
      target = point(-4, -5.7, 1.38)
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
    } else if (t < -1200) {
      const u = (t + 3500) / 2300
      eye = point(d - 15 + 5 * u, me.x + 7 * (1 - u), 8 - 3 * u)
      target = point(d + 7, me.x, 1.1)
    } else {
      eye = point(d - 9.7, me.x * 0.86, 4.65)
      target = point(d + 10 + speed * 0.06, me.x * 0.68, 0.55)
    }
    const snap = change || eye.distanceTo(cam.position) > 18
    cam.position.lerp(eye, snap ? 1 : 1 - Math.exp(-dt * 19))
    cameraTarget.lerp(target, snap ? 1 : 1 - Math.exp(-dt * 15))
    cam.up.set(0, 1, 0)
    cam.lookAt(cameraTarget)
    if (!room && !preview && !end) cam.rotateZ(-me.dx * 0.002)
    cam.fov += ((preview ? 54 : me.b ? 65 : 58) - cam.fov) * Math.min(1, dt * 6)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    if (!low && (change || Math.abs(d - lastShadow) > 5)) {
      const center = point(d + 14)
      sun.target.position.copy(center)
      sun.position.copy(center).add(new T.Vector3(-58, 58, 32))
      lastShadow = d
      renderer.shadowMap.needsUpdate = true
    }
    for (const p of ps) {
      const a = models.get(p.id)
      if (!a.g.visible || preview || room || (!end && !a.near) || (end && ps.indexOf(p) > 2)) {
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
        'translate3d(' +
        Math.round((q.x + 1) * innerWidth * 0.5) +
        'px,' +
        Math.round((1 - q.y) * innerHeight * 0.5) +
        'px,0) translate(-50%,-100%)'
    }
    streaks.visible = !!me.b && !end
    if (streaks.visible)
      for (let i = 0; i < 16; i++) {
        tmp.position.copy(
          point(
            d - 1.8 - ((now * 0.012 + i * 0.45) % 5),
            me.x + (i % 2 ? 1 : -1) * (0.77 + 0.2 * Math.sin(i)),
            0.42 + 0.12 * Math.sin(i),
          ),
        )
        tmp.scale.set(0.065, 0.055, 0.09)
        tmp.updateMatrix()
        streaks.setMatrixAt(i, tmp.matrix)
        streaks.instanceMatrix.needsUpdate = true
      }
    renderer.render(scene, cam)
    if (!fpsTime || change) {
      fpsTime = now
      frames = 0
    }
    if (++frames && now - fpsTime >= 1600) {
      const fps = Math.round((frames * 1000) / (now - fpsTime))
      if (!document.hidden && mode === 'auto') {
        slow = fps < (preview || room ? 21 : low ? 26 : 35) ? slow + 1 : 0
        if (slow >= 2 && (!low || scale > 0.72)) {
          if (low) scale = 0.72
          low = true
          slow = 0
          resize()
        }
      }
      frames = 0
      fpsTime = now
      if (stats)
        meter.textContent =
          fps +
          ' FPS · ' +
          (low ? 'Desempenho' : 'Qualidade') +
          ' · ' +
          renderer.info.render.calls +
          ' desenhos' +
          (view.network
            ? '\nPing ' +
              ms(view.network.ping) +
              ' · Variação ' +
              ms(view.network.jitter) +
              ' · Intervalo ' +
              ms(view.network.gap)
            : '')
    }
  }
  return { render, quality }
}
