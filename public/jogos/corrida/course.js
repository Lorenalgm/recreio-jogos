import { Vector3, CatmullRomCurve3 } from 'three'
export const cars = [
  { name: 'Cometa GT', speed: 37, grip: 11, acc: 1.7, info: 'Velocidade nas retas' },
  { name: 'Maré Rally', speed: 34, grip: 15, acc: 2.15, info: 'Controle nas curvas' },
  { name: 'Raio RS', speed: 35, grip: 12.2, acc: 2.8, info: 'Arrancada e recuperação' },
]
// as mesmas cores dos bonecos do Recreio
export const paints = [
  ['Amarelo', '#ffce2e'],
  ['Rosa', '#ff8fb1'],
  ['Verde-água', '#7fe0c3'],
  ['Branco', '#ffffff'],
  ['Laranja', '#ff9a3d'],
  ['Lilás', '#b59cff'],
  ['Azul', '#8ed0ff'],
  ['Azul-escuro', '#3b4a6b'],
]
export const L = 1600
const path = new CatmullRomCurve3(
  [
    [0, 0, 0],
    [0, 0, 100],
    [65, 4, 182],
    [175, 9, 206],
    [235, 12, 278],
    [340, 14, 309],
    [432, 5, 246],
    [405, 0, 140],
    [485, -3, 45],
    [485, -3, -65],
    [388, -1, -140],
    [269, 5, -120],
    [191, 3, -186],
    [84, 0, -167],
    [0, 0, -101],
  ].map((a) => new Vector3(...a)),
  true,
)
path.arcLengthDivisions = 4096
const scale = L / path.getLength(),
  up = new Vector3(0, 1, 0)
const nodes = Array.from({ length: L }, (_, i) => path.getPointAt(i / L).multiplyScalar(scale))
const wrap = (i) => ((i % L) + L) % L
const dirs = nodes.map((_, i) =>
  nodes[wrap(i + 1)]
    .clone()
    .sub(nodes[wrap(i - 1)])
    .normalize(),
)
const turns = dirs.map(
  (t, i) =>
    dirs[wrap(i + 6)]
      .clone()
      .sub(dirs[wrap(i - 6)])
      .dot(t.clone().cross(up).normalize()) / 12,
)
export function frame(d) {
  const i = wrap(Math.floor(d)),
    f = d - Math.floor(d),
    j = (i + 1) % L
  const p = nodes[i].clone().lerp(nodes[j], f),
    t = dirs[i].clone().lerp(dirs[j], f).normalize()
  const turn = turns[i] * (1 - f) + turns[j] * f
  const right = t
    .clone()
    .cross(up)
    .normalize()
    .applyAxisAngle(t, Math.max(-0.085, Math.min(0.085, turn * 4)))
  const normal = right.clone().cross(t).normalize()
  return { p, t, right, normal }
}
export function point(d, x = 0, h = 0) {
  const { p, right, normal } = frame(d)
  return p.addScaledVector(right, x).addScaledVector(normal, h)
}
export const barriers = [
  [121, 0],
  [178, 4],
  [244, -4],
  [295, 0],
  [295, 4],
  [368, -4],
  [429, 4],
  [487, 0],
  [558, -4],
  [558, 0],
  [641, 4],
  [702, 0],
  [788, 4],
  [788, 0],
  [881, -4],
  [955, 4],
  [1038, 0],
  [1108, -4],
  [1108, 4],
  [1192, 0],
  [1266, 4],
  [1314, -4],
  [1370, 0],
  [1370, -4],
  [1431, 4],
  [1496, 0],
]
export const pads = [
  [520, -4],
  [602, 0],
  [668, -4],
  [749, 4],
  [922, 0],
  [1000, -4],
  [1156, 4],
  [1230, -4],
]
export const stars = [
  [93, 4],
  [150, -4],
  [209, 0],
  [265, -4],
  [329, 4],
  [399, 0],
  [456, -4],
  [578, 4],
  [727, 0],
  [830, -4],
  [900, 4],
  [1071, 0],
  [1170, -4],
  [1292, 0],
  [1341, 4],
  [1406, 0],
  [1463, -4],
  [1530, 4],
]
export function grid(id) {
  return {
    d: -1 - Math.floor(id / 4) * 5.8,
    x: ((id % 4) - 1.5) * 3.15,
    v: 0,
    dx: 0,
    k: 0,
    b: 0,
    n: 0,
    hit: 0,
    crashes: 0,
    f: 0,
    ack: 0,
  }
}
export function drive(p, dt, laps) {
  if (p.f || p.out) return
  const car = cars[p.car],
    dir = Number(!!(p.k & 2)) - (p.k & 1)
  const drift = Math.max(-10, Math.min(10, turns[wrap(Math.floor(p.d))] * p.v * p.v * 0.48))
  p.dx += (dir * car.grip - drift - p.dx) * Math.min(1, dt * 9)
  p.x = Math.max(-6.45, Math.min(6.45, p.x + p.dx * dt))
  p.b = Math.max(0, p.b - dt)
  p.hit = Math.max(0, p.hit - dt)
  const target = p.k & 8 ? 0 : p.hit ? 8 : Math.abs(p.x) > 5.72 ? 10 : p.b ? 48 : p.k & 4 ? car.speed : 0
  p.v += (target - p.v) * dt * (p.k & 8 ? 5 : car.acc)
  const old = p.d
  p.d = Math.min(laps * L, old + p.v * dt)
  const base = Math.max(0, Math.floor(old / L)) * L
  const crossed = ([s, x], w) => old < base + s && p.d >= base + s && Math.abs(p.x - x) < w
  if (stars.some((a) => crossed(a, 1.6))) {
    p.n++
    p.b = 1.25
  }
  if (pads.some((a) => crossed(a, 1.85))) p.b = 1.5
  if (barriers.some((a) => crossed(a, 2.1))) {
    p.hit = 0.75
    p.b = 0
    p.v *= 0.25
    p.crashes++
  }
}

// The server owns all results. This clock and predicted pose only affect drawing.
export function createPrediction() {
  let pose, lastFrame, lastReceive, lastStamp, offset, rtt, jitter, gap
  const offsets = []
  const history = []
  let cursor,
    renderedAt,
    reserve = 60
  const reset = () => {
    pose = lastFrame = lastReceive = lastStamp = offset = jitter = gap = undefined
    offsets.length = history.length = 0
    cursor = renderedAt = undefined
    reserve = 60
  }
  function ping(ms) {
    if (!Number.isFinite(ms) || ms < 0) return
    rtt = rtt == null ? ms : rtt + 0.18 * (ms - rtt)
  }
  function packet(receive, stamp, players = []) {
    if (lastReceive != null && (stamp <= lastStamp || receive - lastReceive > 750)) reset()
    if (lastReceive != null) {
      gap = receive - lastReceive
      const variation = Math.abs(gap - (stamp - lastStamp))
      jitter = jitter == null ? variation : jitter + (variation - jitter) / 16
    }
    lastReceive = receive
    lastStamp = stamp
    // Keep the best recent transit time. Late messages must not rewind race time.
    offsets.push(receive - stamp)
    if (offsets.length > 40) offsets.shift()
    const baseline = Math.min(...offsets)
    offset = offset == null ? baseline : offset + Math.max(-2, Math.min(2, baseline - offset))
    // Each browser estimates its own delay variation. A high but steady ping
    // alone does not justify delaying the other cars further.
    const variation = Math.max(0, receive - stamp - baseline)
    const target = Math.min(160, 60 + Math.max(variation, 2 * (jitter || 0)))
    reserve += (target - reserve) * (target > reserve ? 0.65 : 0.045)
    if (players.length) {
      history.push({ stamp, cars: new Map(players.map((p) => [p.id, p])) })
      if (history.length > 10) history.shift()
    }
  }

  // Sample a single monotonic playback clock for every opponent. Never
  // extrapolate past the newest snapshot or run backwards on a late packet.
  function opponents(now) {
    if (history.length < 2) return null
    const first = history[0].stamp
    const desired = Math.min(lastStamp, Math.max(first, now - offset - reserve))
    const elapsed = Math.max(0, now - (renderedAt ?? now))
    if (cursor == null || elapsed > 300 || cursor < first) cursor = desired
    else {
      const error = desired - (cursor + elapsed)
      const rate = Math.max(0.82, Math.min(1.12, 1 + error / 300))
      cursor = Math.min(lastStamp, cursor + elapsed * rate)
    }
    renderedAt = now
    let i = 1
    while (i < history.length - 1 && history[i].stamp < cursor) i++
    const a = history[i - 1],
      b = history[i]
    const f = Math.max(0, Math.min(1, (cursor - a.stamp) / (b.stamp - a.stamp)))
    return (p) => {
      const from = a.cars.get(p.id),
        to = b.cars.get(p.id)
      if (!from?.online || !to?.online || !p.online || p.out || p.watch) return p
      const q = { ...p }
      for (const k of ['d', 'x', 'dx', 'v', 'b']) q[k] = from[k] + (to[k] - from[k]) * f
      return q
    }
  }
  function predict(p, now, keys, queue, laps) {
    if (lastReceive == null || p.f || !p.online || p.out || lastStamp < 0) {
      pose = undefined
      return { ...p }
    }
    const sampleTime = Math.max(now, lastReceive)
    const dt = lastFrame == null ? 0 : Math.max(0, sampleTime - lastFrame)
    lastFrame = sampleTime
    if (pose && sampleTime - lastReceive > 300) return { ...pose }
    // Reconstruct the server pose at display time, replaying unacknowledged input.
    const target = { ...p }
    const horizon = Math.min(
      420,
      Math.max(0, sampleTime - offset - lastStamp) + Math.min(150, (rtt || 0) / 2),
    )
    let index = 0
    for (let left = horizon; left > 0; left -= 25) {
      while (index < queue.length && queue[index].time <= sampleTime - left) {
        target.k = queue[index++].k
      }
      drive(target, Math.min(25, left) / 1000, laps)
    }
    if (!pose || dt > 300 || Math.abs(target.d - pose.d) > 18) {
      pose = target
    } else {
      // Move on every display frame, independently of the 20 Hz network clock.
      const before = pose.d
      pose.k = keys
      for (let left = dt; left > 0; left -= 25) drive(pose, Math.min(left, 25) / 1000, laps)
      // Spread reconciliation over a longer window on uneven connections.
      const smoothing = 135 + Math.min(85, (reserve - 60) * 0.85)
      const blend = 1 - Math.exp(-dt / smoothing)
      const limit = dt * 0.007
      const adjust = (error) => Math.max(-limit, Math.min(limit, error * blend))
      pose.d = Math.max(before, pose.d + adjust(target.d - pose.d))
      pose.x += adjust(target.x - pose.x)
      pose.v += (target.v - pose.v) * blend
      pose.dx += (target.dx - pose.dx) * blend
      for (const k of ['b', 'hit', 'n', 'crashes']) pose[k] = target[k]
    }
    return { ...p, d: pose.d, x: pose.x, v: pose.v, dx: pose.dx, b: pose.b, hit: pose.hit }
  }
  return { ping, packet, predict, opponents, reset, metrics: () => ({ ping: rtt, jitter, gap }) }
}
