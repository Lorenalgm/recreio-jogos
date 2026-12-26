import { FASES } from './fases.js'
export { FASES }
// A física, sem nada de desenho. Tudo que se mexe é função do tempo da prova,
// então todo mundo vê o mesmo martelo no mesmo lugar sem precisar mandar isso pela rede.
//   s = quanto já andou pra frente · x = lado (direita positivo) · y = altura
export const PORTAS = 4, LARGURA = 16, PORTAO = 15.4
export const VEL = 8.4, PULO = 9.6, RAIO = 0.45, ALTO = 1.5
export const TREME = 0.5, SUMIDO = 4.5
export function sorteio(a) {
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v))

export function criarMundo(semente, fase = 0) {
  const r = sorteio(semente), f = FASES[fase]
  // em cada parede, duas portas de mentira (atravessam) e duas de verdade (não)
  const portas = f.paredes.map(() => { const l = [true, true, false, false]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l })
  return { semente, f, portas, quebradas: new Set(), pisados: new Map() }
}
export const desvio = (c, t, eixo = 'x') => (c.onda && (c.onda.eixo || 'x') === eixo ? c.onda.a * Math.sin(t * c.onda.w + c.onda.f) : 0)
export const giro = (g, t) => g.w * t
export const martelo = (m, t) => { const a = m.a * Math.sin(t * m.w + m.f); return { a, x: Math.sin(a) * (m.alto - 1.4), y: m.y + m.alto - Math.cos(a) * (m.alto - 1.4) } }
export function bolas(mundo, t) {
  const l = []
  mundo.f.bolas.forEach((b, q) => {
    for (let n = Math.max(0, Math.ceil((t - b.dur) / b.cada)); n * b.cada <= t; n++) {
      const u = (t - n * b.cada) / b.dur, lado = b.x0 !== undefined
      const x = lado ? b.x0 + (b.x1 - b.x0) * u : (sorteio(mundo.semente * 31 + n + q * 999)() - 0.5) * b.larg, s = lado ? b.s : b.s0 + (b.s1 - b.s0) * u
      l.push({ x, s, u, r: b.r, y: (lado ? b.y : alturaEm(mundo.f, s)) + b.r, vx: lado ? Math.sign(b.x1 - b.x0) * 8 : 0, vs: lado ? 0 : -10 })
    }
  })
  return l
}
function alturaEm(f, s) { const c = f.chao.find((c) => c.k === 'caixa' && s >= c.s0 && s <= c.s1); return c ? c.y0 + (c.y1 - c.y0) * ((s - c.s0) / (c.s1 - c.s0)) : 0 }
// prensa: espera lá em cima, treme, despenca, descansa e sobe. Devolve a altura da parte de baixo
export function prensa(p, t) {
  const u = (((t / p.per + p.f) % 1) + 1) % 1, alto = 4.6
  if (u < 0.5) return { h: alto, cai: false, treme: u > 0.38 }
  if (u < 0.56) return { h: alto * (1 - ((u - 0.5) / 0.06) ** 2), cai: true }
  if (u < 0.72) return { h: 0, cai: u < 0.6 }
  return { h: alto * ((u - 0.72) / 0.28), cai: false }
}
export const sumiu = (mundo, c, t) => { if (c.some === undefined) return false; const q = mundo.pisados.get(c.some); return q !== undefined && t > q + TREME && t < q + SUMIDO }
export function topo(c, x, s, t, m = 0.2, mundo = null) {
  if (c.k === 'disco') return Math.hypot(x - c.x, s - c.s) < c.r + m ? c.y : null
  if (s < c.s0 - m || s > c.s1 + m || Math.abs(x - c.x - desvio(c, t)) > c.w / 2 + m) return null
  if (mundo && sumiu(mundo, c, t)) return null
  return c.y0 + (c.y1 - c.y0) * lim((s - c.s0) / (c.s1 - c.s0), 0, 1) + desvio(c, t, 'y')
}
export const temChao = (mundo, x, s, t, m = 0) => mundo.f.chao.find((c) => (c.k === 'disco' ? Math.abs(c.s - s) < 9 : s > c.s0 - 1 && s < c.s1 + 1) && topo(c, x, s, t, m, mundo) !== null)

export const novoCorpo = (vaga = 0) => ({ x: ((vaga % 6) - 2.5) * 2.4, s: 11 - Math.floor(vaga / 6) * 2.6, y: 0, vx: 0, vs: 0, vy: 0, ang: 0, chao: true, ar: 0, tonto: 0, peixe: 0, usou: false, morto: 0, volta: 0, f: 0, ev: [] })

function bater(p, vx, vs, vy, tonto) {
  if (p.tonto > 0.15) return
  if (p.leve) { vx *= 0.62; vs *= 0.62; vy *= 0.6 }   // com pouca gravidade a pancada levaria longe demais
  p.vx = vx; p.vs = vs; p.vy = vy; p.tonto = tonto; p.peixe = 0; p.chao = false; p.ar = 1; p.ev.push('bate')
}

// um passo de física; `e` = { x, s, pulo }, a vontade de quem controla
export function passo(p, e, dt, t, mundo, aberto) {
  const F = mundo.f, VOLTAS = F.voltas, G = F.g
  p.leve = G < 20
  if (p.morto > 0) {
    p.morto -= dt
    if (p.morto <= 0) { const [s, y] = VOLTAS[p.volta]; Object.assign(p, { x: (Math.random() - 0.5) * 5, s: s + (p.volta ? 0 : 8), y: y + 3.5, vx: 0, vs: 0, vy: 0, tonto: 0, peixe: 0, usou: false, chao: false }); p.ev.push('volta') }
    return
  }
  p.tonto = Math.max(0, p.tonto - dt)
  const livre = p.tonto <= 0 && p.peixe <= 0, em = p.piso
  const l = Math.hypot(e.x, e.s), k = l > 1 ? 1 / l : 1
  if (livre) {
    const a = 1 - Math.exp(-(p.chao ? 12 : 4.5) * dt)
    p.vx += (e.x * k * VEL - p.vx) * a
    p.vs += (e.s * k * VEL + (p.chao && em?.escorrega ? 9 : 0) - p.vs) * a
    if (l > 0.15) p.ang = Math.atan2(e.x, e.s)
  } else if (p.chao) { const a = Math.exp(-(p.peixe > 0 ? 2.2 : 5) * dt); p.vx *= a; p.vs *= a }
  if (e.pulo && p.tonto <= 0) {
    if ((p.chao || p.ar < 0.11) && p.peixe <= 0) { p.vy = PULO; p.chao = false; p.ar = 1; p.ev.push('pulo') }
    else if (!p.usou && !p.chao) { p.usou = true; p.peixe = 0.5; p.vx = Math.sin(p.ang) * 12.5; p.vs = Math.cos(p.ang) * 12.5; p.vy = Math.max(p.vy, 3.4); p.ev.push('peixe') }
  }
  p.vy -= G * dt
  const y0 = p.y, s0 = p.s
  p.x += p.vx * dt; p.s += p.vs * dt; p.y += p.vy * dt

  // chão
  let piso = null, h = -99
  for (const c of F.chao) {
    if (c.k === 'disco' ? Math.abs(c.s - p.s) > 9 : p.s < c.s0 - 1 || p.s > c.s1 + 1) continue
    const q = topo(c, p.x, p.s, t, 0.2, mundo)
    if (q !== null && q > h && y0 >= q - 0.6) { h = q; piso = c }
  }
  const antes = p.chao
  if (piso && p.vy <= 0.01 && (p.y <= h + 0.02 || (antes && p.y - h < 0.5))) {
    const queda = -p.vy
    p.y = h
    if (piso.pula) { p.vy = piso.pula; p.chao = false; p.ar = 1; p.usou = false; p.peixe = 0; p.ev.push('quica') }
    else {
      p.vy = 0; p.chao = true; p.ar = 0; p.usou = false
      if (!antes && queda > 5) p.ev.push('pousa')
      if (p.peixe > 0) p.peixe -= dt
      if (piso.onda) p.x += desvio(piso, t) - desvio(piso, t - dt)
      if (piso.leva) p.s += piso.leva * dt
      if (piso.roda) { const a = piso.roda * dt, dx = p.x - piso.x, ds = p.s - piso.s; p.x = piso.x + dx * Math.cos(a) - ds * Math.sin(a); p.s = piso.s + dx * Math.sin(a) + ds * Math.cos(a) }
      if (piso.some !== undefined && aberto) { const q = mundo.pisados.get(piso.some); if (q === undefined || t > q + SUMIDO) { mundo.pisados.set(piso.some, t); p.ev.push('biscoito:' + piso.some) } }
      if (piso.esteira) p.x += piso.esteira.a * Math.sin(t * piso.esteira.w) * dt
    }
  } else { p.chao = false; p.ar += dt }
  p.piso = piso

  // portão da largada
  if (!aberto && p.s > PORTAO - RAIO) { p.s = PORTAO - RAIO; p.vs = Math.min(0, p.vs) }
  if (p.s < 0.5 && p.s > -1.5 && p.y > -1) { p.s = 0.5; p.vs = Math.max(0, p.vs) }
  // paredes com portas
  F.paredes.forEach((w, i) => {
    if (p.y > 4.4 || Math.abs(p.x) > LARGURA / 2 || (s0 - w) * (p.s - w) > 0 && Math.abs(p.s - w) > RAIO) return
    const j = lim(Math.floor((p.x + LARGURA / 2) / (LARGURA / PORTAS)), 0, PORTAS - 1), id = i * PORTAS + j
    if (mundo.portas[i][j]) {
      if (!mundo.quebradas.has(id)) { mundo.quebradas.add(id); p.ev.push('porta:' + id); p.vs *= 0.55 }
      return
    }
    const lado = s0 < w ? -1 : 1, v = Math.abs(p.vs)
    p.s = w + lado * (RAIO + 0.01)
    if (v > 5 && lado < 0) bater(p, p.vx * 0.3, -5.5, 4, 0.5)
    else p.vs = 0
  })
  // giradores: barra na altura do joelho, dá pra pular
  for (const g of F.giradores) {
    const dx = p.x - g.x, ds = p.s - g.s
    if (Math.abs(ds) > g.l + 1 || p.y > g.y + 1.05 || p.y < g.y - 1) continue
    const d = Math.hypot(dx, ds)
    if (d < 1.15) { p.x += (dx / (d || 1)) * (1.15 - d); p.s += (ds / (d || 1)) * (1.15 - d) }
    for (let b = 0; b < g.n * 2; b++) {
      const a = giro(g, t) + (b * Math.PI) / g.n, ux = Math.cos(a), us = Math.sin(a), ao = dx * ux + ds * us
      if (ao < 0.6 || ao > g.l + 0.3 || Math.abs(dx * us - ds * ux) > 0.78) continue
      const v = Math.sign(g.w) * (3.5 + Math.abs(g.w) * ao * 0.42)
      bater(p, -us * v, ux * v, 6.5, 0.8)
    }
  }
  for (const m of F.martelos) {
    if (Math.abs(p.s - m.s) > 3) continue
    const c = martelo(m, t), dx = p.x - c.x, ds = p.s - m.s, dy = lim(c.y, p.y + 0.3, p.y + ALTO) - c.y
    if (Math.hypot(dx, ds, dy) < m.r + RAIO) bater(p, Math.sign(dx || 1) * 6.5, ds * 2, 6, 0.7)
  }
  if (F.bolas.some((b) => (b.x0 !== undefined ? Math.abs(p.s - b.s) < 4 : p.s > b.s1 - 3 && p.s < b.s0 + 3))) for (const b of bolas(mundo, t)) {
    const dx = p.x - b.x, ds = p.s - b.s, dy = lim(b.y, p.y + 0.3, p.y + ALTO) - b.y
    if (Math.hypot(dx, ds, dy) < b.r + RAIO) bater(p, b.vx || dx * 4, b.vs || ds * 3, 6, 0.8)
  }
  for (const q of F.prensas) {
    const dx = p.x - q.x, ds = p.s - q.s, l = q.w / 2 + 0.25
    if (Math.abs(dx) > l || Math.abs(ds) > l || p.y > q.y + 4) continue
    const h = prensa(q, t)
    if (q.y + h.h > p.y + ALTO - 0.15) continue
    if (h.cai) { bater(p, dx * 2, ds < 0 ? -9 : 9, 4.5, 0.75); p.ev.push('amassa') }
    else if (l - Math.abs(dx) < l - Math.abs(ds)) p.x = q.x + Math.sign(dx || 1) * (l + 0.02)
    else { p.s = q.s + Math.sign(ds || -1) * (l + 0.02); p.vs = 0 }
  }
  for (const v of F.ventos) if (p.s > v.s0 && p.s < v.s1 && Math.abs(p.x - v.x) < v.w / 2 && p.y > v.y && !p.chao) { p.vy += (lim((v.ate - p.y) * 2.2, -2, 7) - p.vy) * (1 - Math.exp(-7 * dt)); p.usou = false; p.voa = 0.2 }
  p.voa = Math.max(0, (p.voa || 0) - dt)

  for (let i = p.volta + 1; i < VOLTAS.length; i++) if (p.s > VOLTAS[i][0] - 1 && p.chao) p.volta = i
  if (!p.f && aberto && p.s >= F.chegada && p.y > 0) { p.f = Math.max(1, Math.round(t * 1000)); p.ev.push('chegou') }
  if (p.f && p.s < F.chegada + 1) { p.s = F.chegada + 1; p.vs = Math.max(0, p.vs) }
  if (p.s > F.fim - 1) { p.s = F.fim - 1; p.vs = 0 }
  if (p.f && p.chao) p.x = lim(p.x, -9.5, 9.5)
  if (p.y < VOLTAS[p.volta][1] - 9) { p.morto = 0.8; p.ev.push('cai') }
}

// empurra `p` pra fora de quem está em cima dele
export function esbarrar(p, outros, dt) {
  if (p.morto > 0) return
  for (const o of outros) {
    if (o === p || o.morto > 0 || Math.abs(o.y - p.y) > 1.3) continue
    const dx = p.x - o.x, ds = p.s - o.s, d = Math.hypot(dx, ds)
    if (d > 0.95) continue
    const f = ((0.95 - d) / 0.95) * 15 * dt, a = d > 0.01 ? [dx / d, ds / d] : [Math.random() - 0.5, -1]
    p.vx += a[0] * f; p.vs += a[1] * f
    if (o.peixe > 0 && !(p.peixe > 0) && p.tonto <= 0 && p.chao) { bater(p, a[0] * 4, a[1] * 4, 3.5, 0.4) }
  }
}

/* ---------- bots: jogam com a mesma física, e erram ---------- */
export const novaMente = (r = Math.random) => ({ esp: 0.84 + r() * 0.15, x: (r() - 0.5) * 8, erro: 0.1 + r() * 0.25, pensa: 0, porta: {}, vai: 1, r })
export function pensar(p, m, dt, t, mundo) {
  const F = mundo.f, e = { x: 0, s: m.esp, pulo: false }
  if (p.morto > 0 || p.tonto > 0) return e
  if (p.f) return { x: Math.sin(t * 2 + m.x) * 0.5, s: p.s < F.chegada + 7 + m.x * 0.6 ? 0.5 : 0, pulo: p.chao && m.r() < 0.03 }
  m.pensa -= dt
  if (m.pensa <= 0) { m.pensa = 0.6 + m.r(); m.x += (m.r() - 0.5) * 3; m.sorte = m.r() }
  const esperto = m.sorte > m.erro, ar = (2 * PULO) / F.g
  let alvo = lim(m.x, -4.5, 4.5)
  const parede = F.paredes.findIndex((w) => p.s < w && w - p.s < 9)
  if (parede >= 0) {
    if (m.porta[parede] === undefined || (m.bateu !== p.nb && p.nb)) {
      const l = [0, 1, 2, 3].filter((j) => j !== m.porta[parede]), aberta = l.filter((j) => mundo.quebradas.has(parede * PORTAS + j)), de = aberta.length && m.r() < 0.7 ? aberta : l
      m.porta[parede] = de[Math.floor(m.r() * de.length)]; m.bateu = p.nb
    }
    alvo = (m.porta[parede] + 0.5) * (LARGURA / PORTAS) - LARGURA / 2
    if (Math.abs(alvo - p.x) > 1.2 && F.paredes[parede] - p.s < 3) e.s = 0.1
  } else m.bateu = p.nb
  // discos e plataformas soltas: mira no meio da próxima
  const s0 = (c) => (c.k === 'disco' ? c.s : c.s0)
  const prox = F.chao.find((c) => (c.k === 'disco' ? c.s - 0.6 > p.s : c.onda && c.s0 > p.s - 0.3) && s0(c) - p.s < (F.g < 20 ? 15 : 9))
  if (prox) alvo = prox.x + desvio(prox, t + ar * 0.6)
  const estreito = F.chao.find((c) => c.w < 10 && !c.onda && c.some === undefined && c.leva === undefined && c.s0 > p.s && c.s0 - p.s < 9)
  if (estreito && !prox) alvo = lim(alvo, -estreito.w / 5, estreito.w / 5)
  if (p.piso?.w < 11 && !p.piso.onda && !prox && p.piso.some === undefined && !p.piso.leva) alvo = p.piso.tronco ? -Math.sin(t * p.piso.esteira.w) * 0.8 : lim(m.x, -1.6, 1.6)
  // esteira que ajuda, se for esperto
  const faixa = F.chao.filter((c) => c.leva && c.s1 > p.s + 1 && c.s0 < p.s + 4)
  if (faixa.length && m.erro < 0.27) { const boa = faixa.filter((c) => c.leva > 0).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (boa) alvo = boa.x }
  if (F.ventos.some((v) => p.s > v.s0 - 7 && p.s < v.s1)) alvo = lim(m.x, -2.5, 2.5)
  // biscoitos: vai pra coluna que ainda tem chão na frente
  if (F.chao.some((c) => c.some !== undefined && c.s1 > p.s && c.s0 < p.s + 5)) {
    let melhor = 1e9
    for (const c of F.chao) if (c.some !== undefined && c.s0 > p.s - 0.2 && c.s0 < p.s + 5.6 && !sumiu(mundo, c, t + 0.4)) { const d = Math.abs(c.x - p.x) + (c.s0 - p.s) * 0.3; if (d < melhor) { melhor = d; alvo = c.x } }
  }
  if (prox?.k === 'disco' && !p.chao && prox.s - p.s < 0.5) e.s = 0.3
  if (F.bolas.length) for (const b of bolas(mundo, t)) {
    if (!b.vx && b.s > p.s && b.s - p.s < 9 && Math.abs(b.x - p.x) < 2.4 && esperto) alvo = p.x + (p.x > b.x ? 4 : -4) * (Math.abs(p.x) > 5 ? -1 : 1)
    if (b.vx && b.s > p.s + 1.4 && b.s - p.s < 3.6 && Math.abs(b.x + b.vx * 0.35 - p.x) < 2.6 && esperto) e.s = 0
  }
  e.x = lim((alvo - p.x) * 0.7, -1, 1)
  if (!p.chao) return e
  for (const h of F.martelos) if (h.s - p.s > 1.6 && h.s - p.s < 3.4 && esperto) { const c = martelo(h, t + (h.s - p.s) / VEL); if (Math.abs(c.x) < 2.4) e.s = 0 }
  for (const q of F.prensas) if (q.s - p.s > 2.4 && q.s - p.s < 4 && Math.abs(q.x - p.x) < 2.7 && esperto) { const a = prensa(q, t + 0.35), b = prensa(q, t + 0.75); if (a.h < 2 || b.h < 2) e.s = 0 }
  for (const g of F.giradores) {
    const T = 0.22
    for (let b = 0; b < g.n * 2; b++) {
      const a = giro(g, t + T) + (b * Math.PI) / g.n, dx = p.x + p.vx * T - g.x, ds = p.s + p.vs * T - g.s, ao = dx * Math.cos(a) + ds * Math.sin(a)
      if (ao > 0.5 && ao < g.l + 0.6 && Math.abs(dx * Math.sin(a) - ds * Math.cos(a)) < 1.3 && m.sorte > m.erro * 1.4) e.pulo = true
    }
    if (Math.abs(g.s - p.s) < 3 && Math.abs(p.x - g.x) < 1.6) e.x = p.x > g.x ? 1 : -1
  }
  // beirada: pula se tem onde cair, senão espera
  if (!temChao(mundo, p.x, p.s + 0.9, t)) {
    const vento = F.ventos.some((v) => p.s + 1 > v.s0 && p.s < v.s1), longe = VEL * m.esp * ar
    const cai = vento || [1, 0.85, 0.7].some((k) => temChao(mundo, p.x + p.vx * ar * 0.5, p.s + longe * k, t + ar * k))
    if (cai || m.r() < 0.01) { e.pulo = true; e.s = 1 } else e.s = -0.05
  }
  return e
}
