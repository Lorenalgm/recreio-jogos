import { Vector3, CatmullRomCurve3 } from 'three'
import { percursos } from './percursos.js'
export { percursos }
export const cars = [
  { name: $t('Cometa GT'), speed: 37, grip: 11, acc: 1.7, info: $t('Velocidade nas retas') },
  { name: $t('Maré Rally'), speed: 34, grip: 15, acc: 2.15, info: $t('Controle nas curvas') },
  { name: $t('Raio RS'), speed: 35, grip: 12.2, acc: 2.8, info: $t('Arrancada e recuperação') },
]
// as mesmas cores dos bonecos do Recreio
export const paints = [
  [$t('Amarelo'), '#ffce2e'],
  [$t('Rosa'), '#ff8fb1'],
  [$t('Verde-água'), '#7fe0c3'],
  [$t('Branco'), '#ffffff'],
  [$t('Laranja'), '#ff9a3d'],
  [$t('Lilás'), '#b59cff'],
  [$t('Azul'), '#8ed0ff'],
  [$t('Azul-escuro'), '#3b4a6b'],
]
const ALTURA = 1.35, // exagera as subidas
  GRAVIDADE = 22,
  up = new Vector3(0, 1, 0)
// L e M são do percurso em uso; usarPercurso troca os dois
export let L = 0,
  M = null
const prontos = []
function montar(m) {
  const n = m.L
  const path = new CatmullRomCurve3(m.pontos.map(([x, y, z]) => new Vector3(x, y * ALTURA, z)), true)
  path.arcLengthDivisions = 4096
  const scale = n / path.getLength(),
    w = (i) => ((i % n) + n) % n
  const nodes = Array.from({ length: n }, (_, i) => path.getPointAt(i / n).multiplyScalar(scale))
  const dirs = nodes.map((_, i) => nodes[w(i + 1)].clone().sub(nodes[w(i - 1)]).normalize())
  const turns = dirs.map((t, i) => dirs[w(i + 6)].clone().sub(dirs[w(i - 6)]).dot(t.clone().cross(up).normalize()) / 12)
  const em = (lista) => {
    const a = new Array(n).fill(null)
    for (const [de, ate, v = true] of lista) for (let s = de; s < ate; s++) a[w(s)] = v
    return a
  }
  const cru = em(m.largo).map((v) => v || 7)
  // a pista abre e fecha aos poucos
  const meia = cru.map((_, i) => {
    let t = 0
    for (let j = -12; j <= 12; j++) t += cru[w(i + j)]
    return t / 25
  })
  return { ...m, nodes, dirs, turns, meia, pontes: em(m.ponte), tuneis: em(m.tunel) }
}
export function usarPercurso(i) {
  M = prontos[i] ||= montar(percursos[i])
  L = M.L
  return M
}
usarPercurso(0)
const wrap = (i) => ((i % L) + L) % L
export const metro = (d) => wrap(Math.floor(d))
export const curva = (d) => M.turns[metro(d)]
export const meia = (d) => M.meia[metro(d)]
export const ponte = (d) => M.pontes[metro(d)]
// até onde dá pra ir de lado: na ponte tem grade, no resto sobra um acostamento que freia
export const borda = (d) => meia(d) + (ponte(d) || M.tuneis[metro(d)] ? -0.75 : 1.5)
export const limite = (voltas) => voltas * L * 60
export function frame(d) {
  const i = metro(d),
    f = d - Math.floor(d),
    j = (i + 1) % L
  const p = M.nodes[i].clone().lerp(M.nodes[j], f),
    t = M.dirs[i].clone().lerp(M.dirs[j], f).normalize()
  const turn = M.turns[i] * (1 - f) + M.turns[j] * f
  const right = t
    .clone()
    .cross(up)
    .normalize()
    .applyAxisAngle(t, Math.max(-0.12, Math.min(0.12, turn * 6)))
  const normal = right.clone().cross(t).normalize()
  return { p, t, right, normal }
}
export function point(d, x = 0, h = 0) {
  const { p, right, normal } = frame(d)
  return p.addScaledVector(right, x).addScaledVector(normal, h)
}
// meia largura da ilha no meio da pista, em ponta nas duas extremidades
export function canteiro(d) {
  const s = wrap(d)
  for (const [a, b, w] of M.canteiro) if (s > a && s < b) return w * Math.sqrt(Math.min(1, (s - a) / 14, (b - s) / 14))
  return 0
}
export const RAMPA = 7, // metros de subida até o salto
  ALTO = 1.15
export function chao(d, x) {
  const s = wrap(d)
  for (const [a, rx, w] of M.rampas) if (s > a - RAMPA && s <= a && Math.abs(x - rx) < w) return ((s - a + RAMPA) / RAMPA) * ALTO
  return 0
}
export const bola = ([, amp, seg, fase], t) => amp * Math.sin((t / 1000 / seg) * 2 * Math.PI + fase)
export function grid(id) {
  return {
    d: -1 - Math.floor(id / 4) * 5.8,
    x: ((id % 4) - 1.5) * 3.15,
    v: 0,
    dx: 0,
    h: 0, // altura do salto
    vh: 0,
    c: 0, // carga do turbo de curva
    k: 0,
    b: 0,
    n: 0,
    hit: 0,
    f: 0,
  }
}
// turbo de curva: quanto precisa segurar pra valer, e pra valer o maior
export const CARGA = [0.55, 1.35]
export function drive(p, dt, laps, t = 0) {
  if (p.f || p.out) return
  const car = cars[p.car],
    dir = Number(!!(p.k & 2)) - (p.k & 1),
    ar = p.h > 0.05 && p.h > chao(p.d, p.x) + 0.05,
    curvatura = curva(p.d)
  const drift = ar ? 0 : Math.max(-10, Math.min(10, curvatura * p.v * p.v * 0.48))
  const lado = borda(p.d)
  let vira = dir * car.grip * (ar ? 0.6 : 1) - drift
  // Na beira, a pista puxa o carro de volta: ninguém fica preso ali. Só não puxa quem insiste em sair.
  const beira = Math.min(meia(p.d) - 0.9, lado - 0.7),
    ajuda = ar ? 0 : Math.max(0, Math.min(1, (Math.abs(p.x) - beira) / 0.7)),
    s = Math.sign(p.x),
    // embalado na curva ele ainda escapa e perde velocidade; devagar, sempre volta
    firme = dir || ponte(p.d) ? 1 : Math.max(0, Math.min(1, (30 - p.v) / 8))
  if (ajuda && dir !== s) vira += (-s * Math.max(dir ? 9 : 3.5, -s * vira) - vira) * ajuda * firme
  p.dx += (vira - p.dx) * Math.min(1, dt * (ar ? 3 : 9))
  p.x += p.dx * dt
  if (Math.abs(p.x) > lado) {
    p.x = Math.sign(p.x) * lado
    if (p.dx * p.x > 0) p.dx = 0 // encostou: não guarda embalo pra fora
  }
  // canteiro no meio: escorrega pro lado mais perto
  const ilha = canteiro(p.d)
  if (ilha && Math.abs(p.x) < ilha + 1.05) {
    p.x = (p.x < 0 ? -1 : 1) * (ilha + 1.05)
    p.v *= 1 - Math.min(0.5, dt * 0.9)
  }
  // virar pra dentro da curva carrega o turbo; endireitar solta
  if (!ar && !p.hit && p.v > 20 && !(p.k & 8) && dir * curvatura > 0.0055) {
    p.c = Math.min(2, p.c + dt * Math.min(1.5, 0.55 + Math.abs(curvatura) * 55))
    p.solto = 0
  } else if (p.c && (p.solto = (p.solto || 0) + dt) > 0.24) {
    if (p.c > CARGA[0] && !p.hit) p.b = Math.max(p.b, p.c > CARGA[1] ? 1.35 : 0.75)
    p.c = 0
  }
  p.b = Math.max(0, p.b - dt)
  p.hit = Math.max(0, p.hit - dt)
  const fora = !ar && Math.abs(p.x) > meia(p.d) - 0.2 && !ponte(p.d)
  const target = p.k & 8 ? 0 : p.hit ? 15 : fora ? 19 : p.b ? 49 : p.k & 4 ? car.speed + (p.vacuo ? 6 : 0) : 0
  if (!ar) p.v += (target - p.v) * dt * (p.k & 8 ? 5 : car.acc)
  const old = p.d
  p.d = Math.min(laps * L, old + p.v * dt)
  const base = Math.floor(old / L) * L
  const crossed = (s) => old < base + s && p.d >= base + s,
    perto = (x, w) => Math.abs(p.x - x) < w
  // salto
  const piso = chao(p.d, p.x)
  if (M.rampas.some(([s, x, w]) => crossed(s) && perto(x, w)) && p.h < ALTO + 0.5) {
    p.h = ALTO
    p.vh = 4.6 + p.v * 0.115
    p.voo = 0
  } else if (ar || p.vh > 0) {
    p.h += p.vh * dt
    p.vh -= GRAVIDADE * dt
    p.voo = (p.voo || 0) + dt
    if (p.h <= piso) {
      p.h = piso
      p.vh = 0
      if (p.voo > 0.4) p.b = Math.max(p.b, 0.55) // pousar bem dá um empurrão
    }
  } else p.h = piso
  if (M.estrelas.some(([s, x, h]) => crossed(s) && perto(x, 1.7) && (h ? p.h > 0.9 : p.h < 1.6))) {
    p.n++
    p.b = Math.max(p.b, 0.7)
  }
  if (p.h < 0.7 && M.setas.some(([s, x]) => crossed(s) && perto(x, 1.9))) p.b = Math.max(p.b, 1.5)
  if ((p.h < 1.1 && M.cones.some(([s, x]) => crossed(s) && perto(x, 2.05))) || (p.h < 1.9 && M.bolas.some((q) => crossed(q[0]) && perto(bola(q, t), 2.2)))) {
    p.hit = 0.6
    p.b = p.c = 0
    p.v *= 0.55
  }
}

// Relógio da prova: quanto tempo já passou, sem dar pulinhos quando um pacote atrasa.
export function createPrediction() {
  let last, offset, rtt, gap
  const offsets = []
  const reset = () => {
    last = offset = gap = undefined
    offsets.length = 0
  }
  const ping = (ms) => {
    if (Number.isFinite(ms) && ms >= 0) rtt = rtt == null ? ms : rtt + 0.18 * (ms - rtt)
  }
  function packet(receive, stamp) {
    if (last && stamp <= last[1]) reset()
    if (last) gap = receive - last[0]
    last = [receive, stamp]
    offsets.push(receive - stamp)
    if (offsets.length > 40) offsets.shift()
    const base = Math.min(...offsets)
    offset = offset == null || Math.abs(base - offset) > 400 ? base : offset + Math.max(-2, Math.min(2, base - offset))
  }
  return { ping, packet, reset, clock: (now) => (offset == null ? null : now - offset), metrics: () => ({ ping: rtt, gap }) }
}

// Onde desenhar o carro das outras pessoas.
// Cada aviso traz a hora de quem dirige (`s`), então o caminho sai certo mesmo se os avisos chegarem embolados.
// O carro é mostrado um tiquinho no passado, só o bastante pra cobrir a variação da rede de cada pessoa.
// Se faltar aviso, segue na velocidade que vinha e corrige aos poucos, sem parar nem pular.
export function seguir() {
  const pilotos = new Map()
  const CAMPOS = ['x', 'dx', 'v', 'h', 'c', 'b', 'hit']
  function chegou(p, now) {
    if (!Number.isFinite(p.s)) return pilotos.delete(p.id)
    let q = pilotos.get(p.id)
    const ultimo = q?.fila[q.fila.length - 1]
    if (ultimo?.s === p.s) return
    if (!q || p.s < ultimo.s || p.s - ultimo.s > 4000 || p.d < ultimo.d - 50) pilotos.set(p.id, (q = { fila: [], folgas: [], atraso: null }))
    q.fila.push({ s: p.s, d: p.d, x: p.x, dx: p.dx, v: p.v, h: p.h || 0, c: p.c || 0, b: p.b, hit: p.hit })
    if (q.fila.length > 24) q.fila.shift()
    q.folgas.push(now - p.s)
    if (q.folgas.length > 40) q.folgas.shift()
    const menor = Math.min(...q.folgas),
      ordem = [...q.folgas].sort((a, b) => a - b)
    q.alvo = menor + 45 + Math.min(260, ordem[Math.floor((ordem.length - 1) * 0.92)] - menor)
    q.atraso ??= q.alvo
  }
  function ver(p, now) {
    const q = pilotos.get(p.id)
    if (!q || p.out || p.watch) return p
    const dt = Math.min(0.1, Math.max(0, (now - (q.visto ?? now)) / 1000))
    q.visto = now
    const falta = q.alvo - q.atraso
    q.atraso += Math.abs(falta) > 600 ? falta : Math.max(-60 * dt, Math.min(110 * dt, falta))
    const t = now - q.atraso,
      f = q.fila
    let i = f.length - 1
    while (i > 0 && f[i].s > t) i--
    const a = f[i],
      b = f[i + 1],
      o = { ...p }
    let d, v
    if (b && t >= a.s) {
      const T = (b.s - a.s) / 1000,
        u = (t - a.s) / 1000 / T,
        u2 = u * u,
        u3 = u2 * u
      d = (2 * u3 - 3 * u2 + 1) * a.d + (u3 - 2 * u2 + u) * T * a.v + (3 * u2 - 2 * u3) * b.d + (u3 - u2) * T * b.v
      for (const k of CAMPOS) o[k] = a[k] + (b[k] - a[k]) * u
      v = o.v
    } else {
      const e = Math.max(0, Math.min(0.3, (t - a.s) / 1000))
      for (const k of CAMPOS) o[k] = a[k]
      v = p.f ? 0 : a.v * (t - a.s > 300 ? 0 : 1)
      d = a.d + a.v * e
      o.h = Math.max(0, a.h - 8 * e)
    }
    if (p.f) d = Math.max(d, p.d)
    if (q.d == null || Math.abs(d - q.d) > 30) q.d = d
    else {
      const segue = q.d + v * dt
      q.d = Math.max(q.d, segue + (d - segue) * (1 - Math.exp(-dt * 13)))
    }
    o.d = q.d
    return o
  }
  return { chegou, ver, limpar: () => pilotos.clear() }
}
