import * as T from 'three'
import { frame, point, L, barriers, pads, stars } from './course.js'
const pi = Math.PI,
  box = new T.BoxGeometry(),
  ball = new T.IcosahedronGeometry(1, 1),
  rod = new T.CylinderGeometry(1, 1, 1, 10),
  cone = new T.ConeGeometry(1, 1, 8)
const ivory = 0xfff1d4,
  ink = 0x233956,
  wood = 0xbf7544,
  terra = 0xe66f4c,
  teal = 0x257e77,
  blue = 0x305fad,
  amber = 0xffb832
let seed = 892
function rng() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export function align(o, s, x = 0, h = 0) {
  const a = frame(s)
  o.position.copy(a.p).addScaledVector(a.right, x).addScaledVector(a.normal, h)
  o.up.copy(a.normal)
  o.lookAt(o.position.clone().add(a.t))
  return o
}
function canvas(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const m = new T.CanvasTexture(c)
  m.colorSpace = T.SRGBColorSpace
  m.anisotropy = 4
  return m
}
export function buildIsland(scene) {
  const cheapBall = new T.IcosahedronGeometry(1, 0),
    cheapRod = new T.CylinderGeometry(1, 1, 1, 5),
    lod = []
  const sections = Array.from({ length: 32 }, () => new T.Group()),
    staticParts = new T.Group(),
    updates = []
  sections.forEach((o) => scene.add(o))
  function base(s, x = 0, h = 0, turn = 0) {
    const g = align(new T.Group(), s, x, h)
    g.rotateY(turn)
    g.userData.section = Math.floor((((s % L) + L) % L) / 50)
    staticParts.add(g)
    return g
  }
  const standard = new T.MeshStandardMaterial({ roughness: 0.87, flatShading: true })
  function solid(g, c, x, y, z, w, h, d, geo = box) {
    const o = new T.Mesh(geo, standard)
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    o.userData.color = c
    g.add(o)
    return o
  }
  function moving(g, c, x, y, z, w, h, d, geo = box) {
    const o = solid(g, c, x, y, z, w, h, d, geo)
    o.material = new T.MeshStandardMaterial({ color: c, roughness: 0.7 })
    return o
  }
  function face(g, x, y, z, w, h, map) {
    const aspect = map.image.width / map.image.height
    w = Math.min(w, h * aspect)
    h = w / aspect
    const f = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    )
    f.position.set(x, y, z)
    f.rotation.y = pi
    g.add(f)
    return f
  }
  function text(g, x, y, z, w, h, label, color = '#203957') {
    const tex = canvas(768, 128, (ctx, W, H) => {
      ctx.fillStyle = color
      ctx.font = '800 88px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(label, W / 2, 96, W - 12)
    })
    return face(g, x, y, z, w, h, tex)
  }
  function on(s, x, h, w, height, len, c, geo = box) {
    return solid(base(s, x, h), c, 0, 0, 0, w, height, len, geo)
  }
  // Continuous road ribbons share normals and distances with the physics engine.
  const asphalt = canvas(512, 512, (ctx, w, h) => {
    const a = ctx.createImageData(w, h)
    for (let j = 0; j < a.data.length; j += 4) {
      const x = (j / 4) % w
      const noise = rng() * 15 - 8 + Math.sin(x * 0.021) * 1.8 + Math.sin(x * 0.039) * 1.1
      a.data.set([73 + noise, 78 + noise, 91 + noise, 255], j)
    }
    ctx.putImageData(a, 0, 0)
    for (let j = 0; j < 1200; j++) {
      ctx.fillStyle = 'rgba(250,230,200,.09)'
      ctx.fillRect(rng() * 512, rng() * 512, 1 + rng() * 2, 1)
    }
  })
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping
  const roadMat = new T.MeshStandardMaterial({ map: asphalt, roughness: 0.91, side: T.DoubleSide })
  function ribbon(start, end, left, right, y0, y1, material) {
    const vs = [],
      uv = [],
      ix = []
    for (let s = start; s <= end; s++) {
      for (const [x, y, t] of [
        [left, y0, 0],
        [right, y1, 1],
      ]) {
        vs.push(...point(s, x, y).toArray())
        uv.push(t, s / 12)
      }
      const i = 2 * (s - start)
      if (s !== end) ix.push(i, i + 2, i + 1, i + 1, i + 2, i + 3)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vs, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(ix)
    geo.computeVertexNormals()
    const mat =
      typeof material === 'number'
        ? new T.MeshStandardMaterial({ color: material, side: T.DoubleSide })
        : material
    const o = new T.Mesh(geo, mat)
    o.receiveShadow = true
    sections[start / 50].add(o)
  }
  const isBridge = (s) => s >= 350 && s < 450,
    isPortal = (s) => s >= 800 && s < 1250
  for (let s = 0; s < L; s += 50) {
    const digital = isPortal(s)
    ribbon(s, s + 50, -7, 7, 0, 0, isBridge(s) ? 0xb1805c : digital ? 0x546991 : roadMat)
    for (let j of [-1, 1]) {
      ribbon(s, s + 50, 6.38 * j, 6.52 * j, 0.022, 0.022, digital ? 0x95edff : ivory)
      ribbon(s, s + 50, 7 * j, 7.4 * j, 0.015, 0.14, digital ? 0x85bffd : 0xc5b6a8)
      if (!isBridge(s)) {
        ribbon(s, s + 50, 7.4 * j, 10 * j, 0.14, 0.14, digital ? 0xcadcf6 : 0xd7bfa0)
        ribbon(s, s + 50, 10 * j, 42 * j, 0.12, -0.38, digital ? 0x97bdea : 0x9cc36a)
        ribbon(s, s + 50, 42 * j, 62 * j, -0.38, -10, digital ? 0x8dafe2 : 0x82ac59)
      }
    }
  }
  for (let s = 0; s < L; s += 2) {
    if (isBridge(s)) {
      on(s, 0, -0.34, 15, 0.64, 2.12, wood)
      for (const j of [-1, 1]) {
        on(s, j * 7.3, 0.85, 0.32, 1.85, 0.32, wood)
        for (const h of [0.56, 1.5]) on(s, j * 7.3, h, 0.23, 0.2, 2.2, ivory)
      }
    } else if (s % 10 === 0)
      for (let x of [-2.16, 2.16]) on(s, x, 0.022, 0.095, 0.02, 2.8, isPortal(s) ? 0xa2eaff : 0xd4ceba)
    if (Math.abs(frame(s).t.dot(frame(s + 6).t)) < 0.995)
      for (const j of [-1, 1]) on(s, j * 6.83, 0.046, 0.37, 0.06, 2.03, s % 4 ? ivory : terra)
  }
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 2; j++)
      on(j * 0.55, i * 0.54 - 6.21, 0.044, 0.55, 0.028, 0.57, (i + j) % 2 ? 0xfaf4de : ink)
  for (let i = 0; i < 12; i++) {
    const d = -1 - Math.floor(i / 4) * 5.8,
      x = ((i % 4) - 1.5) * 3.15
    on(d + 2, x, 0.05, 2.75, 0.025, 0.14, ivory)
    for (let side of [-1, 1]) on(d + 1.35, x + side * 1.32, 0.05, 0.12, 0.025, 1.36, ivory)
  }
  const lake = new T.Mesh(
    new T.PlaneGeometry(3500, 3500),
    new T.MeshStandardMaterial({ color: 0x49b7bf, roughness: 0.34 }),
  )
  lake.rotation.x = -pi / 2
  lake.position.y = -11
  scene.add(lake)
  const pond = new T.Mesh(
    new T.CircleGeometry(102, 64),
    new T.MeshStandardMaterial({ color: 0x51bdc7, roughness: 0.36 }),
  )
  pond.position.copy(point(401))
  pond.position.y = 8.4
  pond.rotation.x = -pi / 2
  scene.add(pond)
  for (let i = 0; i < 110; i++) {
    const s = 350 + rng() * 100,
      x = (rng() < 0.5 ? -1 : 1) * (8 + rng() * 52)
    const g = base(s, x)
    g.position.y = 8.44
    g.rotation.set(0, 0, 0)
    const o = solid(g, 0xb9eeee, 0, 0, 0, 1 + rng() * 4, 0.02, 0.08)
    if (i % 9 === 0) {
      o.material = new T.MeshBasicMaterial({ color: 0xe7ffff })
      updates.push((t) => (o.scale.x = 2 + Math.sin(t * 0.001 + i)))
    }
  }
  for (let i = 0; i < 75; i++) {
    const a = i * 2.4,
      g = base(0)
    g.position.set(220 + Math.sin(a) * 555, -27, 50 + Math.cos(a) * 560)
    solid(g, i % 2 ? 0x788f94 : 0x96ac9d, 0, 0, 0, 72 + rng() * 45, 100 + rng() * 180, 100, cone)
  }
  function tree(s, x, r = 1) {
    const g = base(s, x),
      height = 3.9 * r
    solid(g, 0x966041, 0, height * 0.48, 0, 0.23 * r, height, 0.24 * r, rod)
    const leaf = [0x438c63, 0x76a64c, 0x3c9375, 0x9dbd4a, 0xe69b49][Math.floor(rng() * 5)]
    for (let i = 0; i < 3; i++) {
      const m = solid(
        g,
        leaf,
        (i - 1) * r,
        height + (i === 1 ? 1.4 : 0.3) * r,
        (rng() - 0.5) * 1.55,
        1.78 * r,
        (1.85 + rng()) * r,
        1.9 * r,
        ball,
      )
      m.rotation.y = rng() * 3
      if (i === 1 && s % 24 === 0) {
        m.material = new T.MeshStandardMaterial({ color: leaf, flatShading: true })
        updates.push((t) => {
          m.rotation.z = 0.042 * Math.sin(t * 0.0017 + s)
        })
      }
    }
    solid(g, 0x739f4e, 0, 0.08, 0, 2.25 * r, 0.08, 1.7 * r, ball)
  }
  for (let s = 0; s < L; s += 4) {
    if (isPortal(s) || isBridge(s) || (s >= 1290 && s < 1430)) continue
    for (const sign of [-1, 1]) {
      if (rng() < 0.7) tree(s, sign * (30 + rng() * 10), 0.95 + rng() * 0.85)
      if (rng() < 0.3 && s > 45 && s < 1540 && !(s > 145 && s < 325) && !(s > 490 && s < 640))
        tree(s, sign * (12 + rng() * 6), 0.8 + rng() * 0.48)
      if (rng() < 0.55) {
        const g = base(s, sign * (10.7 + rng()))
        for (let i = 0; i < 4; i++)
          solid(g, i % 2 ? 0x619d50 : 0x86b653, 0, 0.4, i * 0.8, 0.84, 0.4 + rng() * 0.72, 0.88, ball)
        for (let i = 0; i < 6; i++)
          solid(g, i % 2 ? ivory : 0xffa64b, sign * 0.47, 0.98, i * 0.56, 0.13, 0.14, 0.13, ball)
      }
    }
  }
  // School courtyards, classrooms, library and labs.
  function building(s, x, w, levels, c, sign, detail) {
    const g = base(s, x, 0, -Math.sign(x) * 1.24),
      h = levels * 3.9 + 1
    solid(g, c, 0, h / 2, 0, w, h, 9)
    solid(g, ivory, 0, h, 0, w + 1, 0.52, 10.3)
    solid(g, ink, 0, h + 0.33, 0, w + 0.25, 0.2, 9.5)
    for (let k = 0; k < levels; k++) {
      for (let i = -w / 2 + 1.7; i < w / 2 - 1; i += 3.2) {
        solid(g, 0x284968, i, k * 3.9 + 2.12, -4.55, 2.79, 2.53, 0.16)
        solid(g, (i + k) % 3 < 0.7 ? 0x86c2cb : 0x608faa, i, k * 3.9 + 2.37, -4.68, 2.52, 1.81, 0.12)
        solid(g, ivory, i, k * 3.9 + 2.1, -4.77, 0.1, 2.39, 0.08)
        if (detail === 'books')
          for (let q = 0; q < 6; q++)
            solid(
              g,
              [amber, terra, teal, blue][q % 4],
              i - 1 + q * 0.39,
              k * 3.9 + 1.29,
              -4.89,
              0.29,
              0.42 + rng() * 0.55,
              0.12,
            )
      }
      solid(g, ivory, 0, k * 3.9 + 0.6, -4.85, w + 0.4, 0.26, 1.05)
    }
    solid(g, ivory, 0, 3.32, -5.1, 10, 6.64, 2.4)
    for (const x of [-1.33, 1.33]) solid(g, 0x295370, x, 2.1, -6.36, 2.45, 4.2, 0.2)
    solid(g, c, 0, 4.49, -6.8, 10.45, 0.35, 2.6)
    text(g, 0, 5.52, -6.37, 9.6, 1.68, sign)
    if (detail === 'school') {
      solid(g, terra, 0, h + 1.4, 0, 6, 4, 6)
      solid(g, ink, 0, h + 3.5, 0, 6.7, 0.3, 6.7)
      face(
        g,
        0,
        h + 1.44,
        -3.1,
        3.55,
        3.55,
        canvas(256, 256, (ctx) => {
          ctx.fillStyle = '#fff5d6'
          ctx.beginPath()
          ctx.arc(128, 128, 125, 0, 7)
          ctx.fill()
          ctx.strokeStyle = '#213555'
          ctx.lineWidth = 12
          ctx.beginPath()
          ctx.moveTo(66, 128)
          ctx.lineTo(128, 128)
          ctx.lineTo(150, 50)
          ctx.stroke()
        }),
      )
    }
  }
  building(21, -23, 41, 3, 0xd77952, 'Escola', 'school')
  building(174, 22, 35, 2, 0x568fc1, 'Biblioteca', 'books')
  building(546, -24, 45, 2, 0xda734d, 'Laboratório', 'lab')
  building(1510, 24, 32, 2, 0xe1b069, 'Artes', 'books')
  for (let s of [37, 145, 224, 328, 480, 640, 750, 1470, 1550]) {
    const g = base(s, 10.6, 0, -pi / 2)
    for (let i of [-1, 1]) solid(g, ink, i * 1.33, 0.39, 0, 0.17, 0.78, 1)
    for (let i = 0; i < 3; i++) solid(g, wood, 0, 0.8, i * 0.38 - 0.38, 3.6, 0.13, 0.31)
    for (let i = 0; i < 2; i++) solid(g, wood, 0, 1.16 + i * 0.33, 0.45, 3.6, 0.26, 0.12)
  }
  for (let s of [12, 1571]) {
    const g = base(s, 15, 0, -1.52)
    for (let i = 0; i < 5; i++) {
      solid(g, 0xdfc6a4, 0, 0.37 + i * 0.66, i, 21, 0.7, 1.04)
      for (let j = -9; j <= 9; j++)
        solid(g, [teal, terra, amber, blue][(j + 9 + i) % 4], j, 1 + i * 0.66, i, 0.83, 0.48, 0.82)
    }
  }
  const tire = new T.TorusGeometry(0.47, 0.063, 5, 14)
  for (let i = 0; i < 5; i++) {
    const bike = base(38 + i * 1.6, -11.6, 0.17, -0.8)
    for (const j of [-1, 1]) {
      solid(bike, ink, j * 0.74, 0.5, 0, 1, 1, 1, tire)
      solid(bike, teal, j * 0.4, 0.81, 0, 0.075, 1, 0.075).rotation.z = j * 0.84
    }
    solid(bike, [blue, teal, terra, amber, ink][i], 0, 1.06, 0, 1.15, 0.1, 0.1)
    solid(bike, ink, 0.61, 1.36, 0, 0.08, 0.51, 0.08)
    solid(bike, ink, 0.61, 1.59, 0, 0.06, 0.06, 0.65)
    solid(bike, ink, -0.48, 1.23, 0, 0.42, 0.12, 0.19)
  }
  const bus = base(123, -14, 0, 0.05)
  solid(bus, amber, 0, 1.88, 0, 3.4, 2.86, 10.8)
  solid(bus, ivory, 0, 3.39, 0, 3.52, 0.26, 10.91)
  solid(bus, ink, 0, 2.32, -5.43, 3.13, 1.44, 0.09)
  for (let j of [-1, 1]) {
    for (let z = -4; z < 5; z += 1.5) solid(bus, ink, 1.72 * j, 2.5, z, 0.09, 1.27, 1.31)
    for (let z of [-3.4, 3.4]) solid(bus, ink, 1.65 * j, 0.68, z, 0.69, 0.37, 0.69, rod).rotation.z = pi / 2
    solid(bus, ivory, j * 1.23, 1.15, -5.48, 0.51, 0.29, 0.12)
  }
  const court = base(266, -22)
  solid(court, teal, 0, 0.28, 0, 20, 0.28, 36)
  solid(court, 0xd58257, 0, 0.45, 0, 15, 0.1, 30)
  for (let j of [-1, 1]) {
    solid(court, ivory, 7.5 * j, 0.53, 0, 0.15, 0.03, 30)
    solid(court, ivory, 0, 0.53, j * 15, 15, 0.03, 0.15)
    solid(court, ink, 0, 2.35, 15.7 * j, 0.22, 4.7, 0.24)
    solid(court, ivory, 0, 4.47, 15.4 * j, 3.15, 1.96, 0.25)
    solid(court, terra, 0, 3.98, 14.64 * j, 1, 1, 1, new T.TorusGeometry(0.58, 0.065, 6, 16)).rotation.x =
      pi / 2
  }

  solid(court, ivory, 0, 0.53, 0, 15, 0.03, 0.16)
  solid(court, ivory, 0, 0.55, 0, 1, 1, 1, new T.TorusGeometry(2.45, 0.08, 6, 30)).rotation.x = pi / 2
  // Portão que abre quando o carro chega.
  const gate = base(78)
  for (const sign of [-1, 1]) {
    solid(gate, teal, sign * 8, 3.18, 0, 0.7, 6.36, 0.8)
    const pivot = new T.Group()
    pivot.position.set(sign * 7.42, 1.45, 0)
    gate.add(pivot)
    const arm = moving(pivot, ivory, -sign * 3.53, 0, 0, 7.1, 0.22, 0.24)
    for (let k = 0; k < 6; k++) moving(pivot, terra, -sign * (0.68 + 1.17 * k), 0, -0.135, 0.56, 0.23, 0.025)
    updates.push(
      (_, d) =>
        (pivot.rotation.z =
          -sign * 1.51 * T.MathUtils.smoothstep(d, 34, 65) * (1 - T.MathUtils.smoothstep(d, 92, 107))),
    )
  }
  solid(gate, teal, 0, 6.98, 0, 17.6, 2.43, 2)
  solid(gate, ivory, 0, 8.35, 0, 18.8, 0.38, 3.15)
  solid(gate, ivory, 10.55, 2.3, 0, 4.4, 4.6, 4.7)
  solid(gate, 0x34617a, 10.55, 2.8, -2.38, 3.97, 2.32, 0.12)
  solid(gate, teal, 10.55, 4.74, 0, 5, 0.37, 5)
  for (let i = 0; i < 6; i++) {
    const x = (2.5 - i) * 1.46
    const tile = moving(gate, ivory, x, 6.99, -1.03, 1.23, 1.6, 0.1)
    const f = face(
      gate,
      x,
      6.99,
      -1.1,
      1.14,
      1.5,
      canvas(120, 150, (ctx) => {
        ctx.fillStyle = '#0d3e43'
        ctx.font = 'bold 104px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('LARGOU'[i], 60, 112)
      }),
    )
    updates.push((_, d) => {
      f.visible = d > 12 + i * 7 && d < 104
      tile.material.color.setHex(f.visible ? 0x9af9cd : ivory)
    })
  }
  const traffic = base(5)
  for (let j of [-1, 1]) solid(traffic, ink, 7.7 * j, 3.55, 0, 0.33, 7.1, 0.35)
  solid(traffic, ink, 0, 7, 0, 15.7, 0.33, 0.48)
  solid(traffic, ink, 0, 6.8, 0, 5.4, 1.9, 0.6)
  for (let j = 0; j < 3; j++) {
    const light = moving(traffic, ink, 1.6 - j * 1.6, 6.8, -0.38, 0.63, 0.63, 0.27, ball)
    updates.push((_, d, v, t) => {
      const c =
        t == null || t > 4000 ? 0x405069 : t >= 0 ? 0x27ff96 : t >= -3000 + j * 1000 ? 0xff3423 : 0x405069
      light.material.color.setHex(c)
      light.material.emissive.setHex(c).multiplyScalar(0.42)
    })
  }
  // Pergola along the laboratory straight.
  for (let s = 505; s < 588; s += 9) {
    const g = base(s)
    for (let j of [-1, 1]) {
      solid(g, wood, j * 7.85, 3.68, 0, 0.31, 7.36, 0.37)
      solid(g, wood, j * 6.83, 6.34, 0, 0.26, 2.8, 0.35).rotation.z = j * 0.8
    }
    solid(g, wood, 0, 7.32, 0, 16.25, 0.32, 0.46)
    const bulb = moving(g, ivory, 0, 7.1, 0, 13.75, 0.09, 0.21)
    updates.push((t, d) => bulb.material.emissive.setHex(d > s - 22 && d < s + 4 ? 0xffa716 : 0))
  }
  for (const s of [515, 562]) {
    const g = base(s, 10, 2.2, -0.4)
    solid(g, ink, 0, -1.1, 0, 0.15, 2.22, 0.22)
    solid(g, ink, 0, 0, 0, 1.54, 1.54, 0.22, ball)
    face(
      g,
      0,
      0,
      -0.25,
      2.62,
      2.62,
      canvas(256, 256, (c) => {
        c.strokeStyle = '#ffe4ad'
        c.lineWidth = 17
        c.beginPath()
        c.arc(128, 128, 106, 2.6, 6.84)
        c.stroke()
      }),
    )
    const n = moving(g, amber, 0, 0, -0.29, 1.08, 0.12, 0.07)
    updates.push((t, d, v) => {
      const a = 3.6 - v * 0.086
      n.rotation.z = a
      n.position.set(0.54 * Math.cos(a), 0.54 * Math.sin(a), -0.29)
    })
  }
  // Rua dos jogos: portal com letreiro e cartazes do que tem no pátio.
  const arch = base(807)
  for (const sign of [-1, 1]) solid(arch, amber, sign * 9.6, 5.4, 0, 1.5, 10.8, 1.5)
  solid(arch, 0xff8fb1, 0, 11.6, 0, 22.6, 4.2, 1.2)
  solid(arch, ivory, 0, 9.35, 0, 23.4, 0.4, 1.9)
  solid(arch, ivory, 0, 13.85, 0, 23.4, 0.4, 1.9)
  text(arch, 0, 11.35, -0.66, 20, 3.4, 'Recreio', '#ffffff')
  const cartaz = (fundo, nome, desenho) =>
    canvas(512, 620, (c) => {
      c.fillStyle = fundo
      c.fillRect(0, 0, 512, 620)
      c.save()
      c.translate(256, 250)
      c.lineWidth = 16
      c.lineCap = c.lineJoin = 'round'
      desenho(c)
      c.restore()
      c.fillStyle = '#fff'
      c.font = '800 76px Arial'
      c.textAlign = 'center'
      c.fillText(nome, 256, 560, 470)
    })
  const forma = (c, cor, ...pts) => {
    c.fillStyle = cor
    c.beginPath()
    pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y))
    c.closePath()
    c.fill()
  }
  const disco = (c, cor, x, y, r) => {
    c.fillStyle = cor
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fill()
  }
  const cartazes = [
    cartaz('#1f7a5a', 'Arena', (c) => {
      disco(c, '#ffce2e', 0, -40, 105)
      for (const x of [-170, -95, 95, 170]) forma(c, '#0f4d39', [x - 58, 170], [x, -30], [x + 58, 170])
      forma(c, '#ef5a40', [-42, 170], [0, 40], [42, 170])
    }),
    cartaz('#ef5a40', 'Golzinho', (c) => {
      c.strokeStyle = '#fff'
      c.strokeRect(-180, -120, 360, 240)
      disco(c, '#fff', 0, 60, 74)
      disco(c, '#15233f', 0, 60, 24)
      for (let i = 0; i < 5; i++) disco(c, '#15233f', Math.cos(i * 1.257 - 1.57) * 58, 60 + Math.sin(i * 1.257 - 1.57) * 58, 12)
    }),
    cartaz('#2e78d2', 'Amarelinha', (c) => {
      c.strokeStyle = '#fff'
      for (const [x, y] of [[-45, 80], [-90, -10], [0, -10], [-45, -100]]) c.strokeRect(x, y, 90, 90)
      c.beginPath()
      c.arc(0, -100, 90, Math.PI, 0)
      c.stroke()
    }),
    cartaz('#7a57d1', 'Próximo jogo', (c) => {
      forma(c, '#ff9a3d', [-90, 150], [-22, -120], [22, -120], [90, 150])
      forma(c, '#fff', [-62, 40], [-42, -40], [42, -40], [62, 40])
    }),
    cartaz('#15233f', 'Corrida', (c) => {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { c.fillStyle = '#fff'; c.fillRect(-150 + i * 50, -100 + j * 50, 50, 50) }
      forma(c, '#ffce2e', [-170, -130], [-150, -130], [-150, 180], [-170, 180])
    }),
  ]
  for (let i = 0; i < 5; i++) {
    const g = base(849 + i * 84, -11.4, 5, 0.55)
    solid(g, ivory, 0, 0, 0, 8.7, 10.3, 0.7)
    solid(g, ink, 0, -4.9, 0, 9, 0.5, 1.1)
    face(g, 0, 0.1, -0.42, 8, 9.7, cartazes[i])
    const o = base(849 + i * 84 + 30, 12.6, 5, -0.6)
    solid(o, ivory, 0, 0, 0, 8.7, 10.3, 0.7)
    solid(o, ink, 0, -4.9, 0, 9, 0.5, 1.1)
    face(o, 0, 0.1, -0.42, 8, 9.7, cartazes[(i + 2) % 5])
  }
  for (let s = 805; s < 1250; s += 9) {
    for (let j of [-1, 1]) {
      const g = base(s, 23 * j),
        h = 5 + 15 * rng(),
        c = [0x72a5f0, 0x96ddc7, 0xf8bb90, 0xc7b4f1][Math.floor(rng() * 4)]
      solid(g, c, 0, h / 2, 0, 8.5, h, 8.45)
      solid(g, 0xebf1ff, 0, h, 0, 8.8, 0.55, 8.8)
      for (let y = 2; y < h - 1; y += 3) solid(g, 0xe2f2ff, 0, y, 0, 8.61, 0.81, 8.57)
      if (s % 3 === 1) solid(g, ivory, 0, h + 1.5, 0, 1, 0.98, 1, ball)
    }
  }
  for (let s = 810; s < 1245; s += 2) {
    for (let j of [-1, 1]) on(s, j * 7.3, 0.37, 0.24, 0.64, 2.35, 0x7acfff)
  }
  // Covered glass passage with a travelling scan line.
  for (let s = 1290; s < 1422; s += 3) {
    const g = base(s)
    solid(g, 0x1d3855, 0, 7.81, 0, 16, 0.5, 3.65)
    for (let sign of [-1, 1]) {
      solid(g, 0x2a5879, sign * 7.72, 3.88, 0, 0.54, 7.77, 3.7)
      solid(g, 0x7af3ea, sign * 7.37, 1.2, 0, 0.21, 0.22, 3.55)
      if (s % 12 === 6) {
        solid(g, ink, sign * 7.36, 3.8, 0, 0.49, 7.66, 0.54)
        solid(g, 0x74ccda, sign * 6.3, 6.53, 0, 0.32, 3.1, 0.47).rotation.z = sign * 0.78
      }
    }
    if (s % 12 === 6) solid(g, 0x8affeb, 0, 7.42, 0, 13, 0.2, 0.44)
  }
  const scan = moving(base(1304), 0x72fff2, 0, 2, 0, 14, 0.09, 0.15)
  scan.material.emissive.setHex(0x5efff5)
  updates.push((t) => (scan.position.y = 3.5 + 3.1 * Math.sin(t * 0.003)))
  const shield = base(1288.7, 0, 7.6)
  face(
    shield,
    0,
    0,
    -0.7,
    3.6,
    4,
    canvas(256, 280, (c) => {
      c.beginPath()
      c.moveTo(128, 12)
      c.lineTo(242, 52)
      c.quadraticCurveTo(249, 215, 128, 265)
      c.quadraticCurveTo(7, 215, 14, 52)
      c.closePath()
      c.fillStyle = '#167c83'
      c.fill()
      c.lineWidth = 13
      c.strokeStyle = 'white'
      c.stroke()
      c.beginPath()
      c.moveTo(61, 123)
      c.lineTo(111, 171)
      c.lineTo(192, 85)
      c.stroke()
    }),
  )
  for (const [s, x] of barriers) {
    const g = base(s, x)
    for (let j of [-1, 1]) solid(g, ink, j * 0.93, 0.22, 0, 0.39, 0.43, 0.84)
    solid(g, 0xff7940, 0, 0.75, 0, 2.65, 0.94, 0.67)
    for (let j = -1; j <= 1; j++) solid(g, ivory, j * 0.79, 0.76, -0.35, 0.34, 0.89, 0.045).rotation.z = -0.45
  }
  for (const [s, x] of pads) {
    for (let j = -2; j <= 2; j++) {
      on(s + j, x, 0.052, 3.56, 0.045, 1.09, isPortal(s) ? 0x009fbb : 0xe88c20)
      if (j % 2 === 0)
        for (let k of [-1, 1]) on(s + j, x + k * 0.76, 0.094, 1.86, 0.04, 0.44, ivory).rotation.y += k * -0.51
    }
  }
  const shape = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (pi * i) / 5,
      r = i % 2 ? 0.48 : 0.98
    shape[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a))
  }
  shape.closePath()
  const starGeo = new T.ExtrudeGeometry(shape, {
    depth: 0.21,
    bevelThickness: 0.082,
    bevelSize: 0.069,
    bevelSegments: 2,
  })
  for (const [s, x] of stars) {
    const f = moving(base(s, x), amber, 0, 1.5, 0, 1, 1, 1, starGeo)
    f.material.emissive.setHex(0xdd8506)
    f.material.emissiveIntensity = 0.52
    updates.push((t, d) => {
      f.rotation.y = Math.sin(t * 0.003 + s) * 0.85
      f.position.y = 1.52 + 0.16 * Math.sin(t * 0.004 + s)
      f.visible = d < s || d > s + 12
    })
  }
  // Batch each sector separately so hidden sections never reach the GPU.
  staticParts.updateMatrixWorld(true)
  const batches = new Map()
  for (const g of [...staticParts.children]) {
    const index = g.userData.section
    for (const o of [...g.children]) {
      if (o.material !== standard) continue
      const key = index + ':' + o.geometry.uuid
      if (!batches.has(key)) batches.set(key, { index, list: [] })
      batches.get(key).list.push(o)
      g.remove(o)
    }
    if (g.children.length) sections[index].add(g)
  }
  for (const { index, list } of batches.values()) {
    const b = new T.InstancedMesh(list[0].geometry, standard, list.length)
    list.forEach((o, i) => {
      b.setMatrixAt(i, o.matrixWorld)
      b.setColorAt(i, new T.Color(o.userData.color))
    })
    b.receiveShadow = true
    b.castShadow = true
    sections[index].add(b)
    if (b.geometry === ball || b.geometry === rod)
      lod.push([b, b.geometry, b.geometry === ball ? cheapBall : cheapRod])
  }
  let lastLow,
    previousSector = -1,
    behind
  return {
    update(t, d, v, clock, lap, low) {
      const distance = ((d % L) + L) % L,
        here = Math.floor(distance / 50)
      const back = distance % 50 < 25 || here === 0 || here === 31
      if (low !== lastLow || previousSector !== here || behind !== back) {
        if (low !== lastLow) for (const [obj, geo, small] of lod) obj.geometry = low ? small : geo
        sections.forEach((o, i) => {
          const diff = (i - here + 32) % 32
          o.visible = diff <= (low ? 2 : 4) || (diff === 31 && back)
        })
        previousSector = here
        lastLow = low
        behind = back
      }
      for (const fn of updates) fn(t, d < 0 ? 0 : distance, v, clock, lap)
    },
  }
}
