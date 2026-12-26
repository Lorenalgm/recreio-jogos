// A pista e a física, sem nada de desenho. Tudo que se mexe é função do tempo da prova,
// então todo mundo vê o mesmo martelo no mesmo lugar sem precisar mandar isso pela rede.
//   s = quanto já andou pra frente · x = lado (direita positivo) · y = altura
export const CHEGADA = 279, PORTAO = 15.4
export const VEL = 8.4, PULO = 9.6, G = 25, RAIO = 0.45, ALTO = 1.5
const caixa = (s0, s1, w, y0, o = {}) => ({ k: 'caixa', s0, s1, x: 0, w, y0, y1: o.y1 ?? y0, ...o })
const disco = (s, x, r, y, o = {}) => ({ k: 'disco', s, x, r, y, ...o })

export const CHAO = [
  caixa(0, 16, 18, 0, { cor: 'rosa', nome: 'largada' }),
  caixa(16, 50, 16, 0, { cor: 'amarelo' }),
  caixa(52.6, 88, 16, 0, { cor: 'azul' }),
  disco(92.6, -2.5, 2.5, 0.2, { pula: 1 }), disco(98.6, 2.2, 2.4, 0.6, { pula: 1 }), disco(104.8, -1.6, 2.4, 1, { pula: 1 }), disco(110.6, 1.2, 2.7, 1.4, { pula: 1 }),
  caixa(113.2, 125, 14, 1.6, { cor: 'laranja' }),
  caixa(125, 156, 8, 1.6, { y1: 2, cor: 'lilas' }),
  caixa(156, 164, 12, 2, { cor: 'rosa' }),
  ...[0, 1, 2].map((i) => caixa(166.3 + i * 7, 171.5 + i * 7, 6, 2, { cor: 'amarelo', onda: { a: 3.6, w: 1.15, f: i * 2.1 } })),
  caixa(187, 193, 14, 2, { cor: 'verde' }),
  caixa(193, 226, 14, 2, { y1: 10, cor: 'azul' }),
  caixa(226, 238, 13, 10, { cor: 'rosa' }),
  caixa(238, 250, 4, 10, { cor: 'laranja', esteira: { a: 3.4, w: 0.9 }, tronco: 1 }),
  caixa(250, 254, 10, 10, { cor: 'amarelo' }),
  caixa(254, 275, 9, 10, { y1: 2, cor: 'azul', escorrega: 1 }),
  caixa(275, 296, 20, 2, { cor: 'verde', nome: 'chegada' }),
]
// onde a pessoa volta quando cai
export const VOLTAS = [[0, 0], [54.5, 0], [84.5, 0], [118, 1.6], [159, 2], [189, 2], [229, 10], [251.5, 10]]
export const GIRADORES = [
  { s: 25, x: 0, y: 0, l: 6.6, w: 1.7, n: 1 }, { s: 34, x: 0, y: 0, l: 6.6, w: -2.1, n: 1 }, { s: 43, x: 0, y: 0, l: 6.6, w: 1.5, n: 2 },
  { s: 232, x: 0, y: 10, l: 6, w: 2.2, n: 2 },
]
export const MARTELOS = [131, 138, 145, 152].map((s, i) => ({ s, y: 1.8, alto: 9, a: 1.15, w: 1.9 + (i % 2) * 0.3, f: i * 1.9, r: 1.35 }))
export const PAREDES = [61, 69, 77], PORTAS = 4, LARGURA = 16
export const BOLAS = { s0: 226, s1: 193, dur: 4, cada: 0.85, r: 1.35 }

export function sorteio(a) {
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v))

export function criarMundo(semente) {
  const r = sorteio(semente)
  // em cada parede, duas portas de mentira (atravessam) e duas de verdade (não)
  const portas = PAREDES.map(() => { const l = [true, true, false, false]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l })
  return { semente, portas, quebradas: new Set() }
}
export const desvio = (c, t) => (c.onda ? c.onda.a * Math.sin(t * c.onda.w + c.onda.f) : 0)
export const giro = (g, t) => g.w * t
export const martelo = (m, t) => { const a = m.a * Math.sin(t * m.w + m.f); return { a, x: Math.sin(a) * (m.alto - 1.4), y: m.y + m.alto - Math.cos(a) * (m.alto - 1.4) } }
export function bolas(mundo, t) {
  const l = []
  for (let n = Math.max(0, Math.ceil((t - BOLAS.dur) / BOLAS.cada)); n * BOLAS.cada <= t; n++) {
    const u = (t - n * BOLAS.cada) / BOLAS.dur, x = (sorteio(mundo.semente * 31 + n)() - 0.5) * 10.4
    const s = BOLAS.s0 + (BOLAS.s1 - BOLAS.s0) * u
    l.push({ n, x, s, u, y: alturaRampa(s) + BOLAS.r })
  }
  return l
}
const rampa = CHAO.find((c) => c.y1 === 10 && c.y0 === 2)
const alturaRampa = (s) => rampa.y0 + (rampa.y1 - rampa.y0) * lim((s - rampa.s0) / (rampa.s1 - rampa.s0), 0, 1)
export function topo(c, x, s, t, m = 0.2) {
  if (c.k === 'disco') return Math.hypot(x - c.x, s - c.s) < c.r + m ? c.y : null
  const dx = x - c.x - desvio(c, t)
  if (s < c.s0 - m || s > c.s1 + m || Math.abs(dx) > c.w / 2 + m) return null
  return c.y0 + (c.y1 - c.y0) * lim((s - c.s0) / (c.s1 - c.s0), 0, 1)
}
export const temChao = (x, s, t) => CHAO.find((c) => topo(c, x, s, t, 0)!== null)

export const novoCorpo = (vaga = 0) => ({ x: ((vaga % 6) - 2.5) * 2.4, s: 11 - Math.floor(vaga / 6) * 2.6, y: 0, vx: 0, vs: 0, vy: 0, ang: 0, chao: true, ar: 0, tonto: 0, peixe: 0, usou: false, morto: 0, volta: 0, f: 0, ev: [] })

function bater(p, vx, vs, vy, tonto) {
  if (p.tonto > 0.15) return
  p.vx = vx; p.vs = vs; p.vy = vy; p.tonto = tonto; p.peixe = 0; p.chao = false; p.ar = 1; p.ev.push('bate')
}

// um passo de física; `e` = { x, s, pulo }, a vontade de quem controla
export function passo(p, e, dt, t, mundo, aberto) {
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
  for (const c of CHAO) {
    if (c.k === 'disco' ? Math.abs(c.s - p.s) > 4 : p.s < c.s0 - 1 || p.s > c.s1 + 1) continue
    const q = topo(c, p.x, p.s, t)
    if (q !== null && q > h && y0 >= q - 0.6) { h = q; piso = c }
  }
  const antes = p.chao
  if (piso && p.vy <= 0.01 && (p.y <= h + 0.02 || (antes && p.y - h < 0.5))) {
    const queda = -p.vy
    p.y = h
    if (piso.pula) { p.vy = 14.2; p.chao = false; p.ar = 1; p.usou = false; p.peixe = 0; p.ev.push('quica') }
    else {
      p.vy = 0; p.chao = true; p.ar = 0; p.usou = false
      if (!antes && queda > 5) p.ev.push('pousa')
      if (p.peixe > 0) p.peixe -= dt
      if (piso.onda) p.x += desvio(piso, t) - desvio(piso, t - dt)
      if (piso.esteira) p.x += piso.esteira.a * Math.sin(t * piso.esteira.w) * dt
    }
  } else { p.chao = false; p.ar += dt }
  p.piso = piso

  // portão da largada
  if (!aberto && p.s > PORTAO - RAIO) { p.s = PORTAO - RAIO; p.vs = Math.min(0, p.vs) }
  if (p.s < 0.5 && p.s > -1.5 && p.y > -1) { p.s = 0.5; p.vs = Math.max(0, p.vs) }
  // paredes com portas
  PAREDES.forEach((w, i) => {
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
  for (const g of GIRADORES) {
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
  for (const m of MARTELOS) {
    if (Math.abs(p.s - m.s) > 3) continue
    const c = martelo(m, t), dx = p.x - c.x, ds = p.s - m.s, dy = lim(c.y, p.y + 0.3, p.y + ALTO) - c.y
    if (Math.hypot(dx, ds, dy) < m.r + RAIO) bater(p, Math.sign(dx || 1) * 6.5, ds * 2, 6, 0.7)
  }
  if (p.s > BOLAS.s1 - 3 && p.s < BOLAS.s0 + 3) for (const b of bolas(mundo, t)) {
    const dx = p.x - b.x, ds = p.s - b.s, dy = lim(b.y, p.y + 0.3, p.y + ALTO) - b.y
    if (Math.hypot(dx, ds, dy) < BOLAS.r + RAIO) bater(p, dx * 4, -10, 6, 0.8)
  }

  for (let i = p.volta + 1; i < VOLTAS.length; i++) if (p.s > VOLTAS[i][0] - 1 && p.chao) p.volta = i
  if (!p.f && aberto && p.s >= CHEGADA && p.y > 0) { p.f = Math.max(1, Math.round(t * 1000)); p.ev.push('chegou') }
  if (p.f && p.s < CHEGADA + 1) { p.s = CHEGADA + 1; p.vs = Math.max(0, p.vs) }
  if (p.s > 295) { p.s = 295; p.vs = 0 }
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
  const e = { x: 0, s: m.esp, pulo: false }
  if (p.morto > 0 || p.tonto > 0) return e
  if (p.f) return { x: Math.sin(t * 2 + m.x) * 0.5, s: p.s < 286 + m.x * 0.6 ? 0.5 : 0, pulo: p.chao && m.r() < 0.03 }
  m.pensa -= dt
  if (m.pensa <= 0) { m.pensa = 0.6 + m.r(); m.x += (m.r() - 0.5) * 3; m.sorte = m.r(); }
  let alvo = lim(m.x, -4.5, 4.5)
  const parede = PAREDES.findIndex((w) => p.s < w && w - p.s < 9)
  if (parede >= 0) {
    if (m.porta[parede] === undefined || (m.bateu !== p.nb && p.nb)) {
      const l = [0, 1, 2, 3].filter((j) => j !== m.porta[parede]), aberta = l.filter((j) => mundo.quebradas.has(parede * PORTAS + j))
      m.porta[parede] = (aberta.length && m.r() < 0.75 ? aberta : l)[Math.floor(m.r() * (aberta.length && m.r() < 0.75 ? aberta.length : l.length))] ?? l[0]
      m.bateu = p.nb
    }
    alvo = (m.porta[parede] + 0.5) * (LARGURA / PORTAS) - LARGURA / 2
    if (Math.abs(alvo - p.x) > 1.2 && PAREDES[parede] - p.s < 3) e.s = 0.1
  } else m.bateu = p.nb
  // próximo disco ou plataforma que se mexe
  const prox = CHAO.find((c) => (c.k === 'disco' ? c.s - 0.6 > p.s : c.onda && c.s0 > p.s - 0.3) && (c.k === 'disco' ? c.s : c.s0) - p.s < 9)
  if (prox) alvo = prox.x + desvio(prox, t + 0.45)
  const estreito = CHAO.find((c) => c.w < 10 && !c.onda && c.s0 > p.s && c.s0 - p.s < 9)
  if (estreito && !prox) alvo = lim(alvo, -estreito.w / 5, estreito.w / 5)
  if (p.piso?.w < 10 && !p.piso.onda && !prox) alvo = p.piso.tronco ? -Math.sin(t * p.piso.esteira.w) * 0.8 : lim(m.x, -1.6, 1.6)
  if (prox?.k === 'disco' && !p.chao && prox.s - p.s < 0.5) e.s = 0.3
  if (p.s > BOLAS.s1 - 2 && p.s < BOLAS.s0) for (const b of bolas(mundo, t)) if (b.s > p.s && b.s - p.s < 9 && Math.abs(b.x - p.x) < 2.4 && m.sorte > m.erro) alvo = p.x + (p.x > b.x ? 4 : -4) * (Math.abs(p.x) > 5 ? -1 : 1)
  e.x = lim((alvo - p.x) * 0.7, -1, 1)
  if (!p.chao) return e
  // martelo passando: às vezes espera
  for (const h of MARTELOS) if (h.s - p.s > 1.6 && h.s - p.s < 3.4 && m.sorte > m.erro) { const c = martelo(h, t + (h.s - p.s) / VEL); if (Math.abs(c.x) < 2.4) e.s = 0 }
  for (const g of GIRADORES) {
    const T = 0.22
    for (let b = 0; b < g.n * 2; b++) {
      const a = giro(g, t + T) + (b * Math.PI) / g.n, dx = p.x + p.vx * T - g.x, ds = p.s + p.vs * T - g.s, ao = dx * Math.cos(a) + ds * Math.sin(a)
      if (ao > 0.5 && ao < g.l + 0.6 && Math.abs(dx * Math.sin(a) - ds * Math.cos(a)) < 1.3 && m.sorte > m.erro * 1.4) e.pulo = true
    }
    if (Math.abs(g.s - p.s) < 3 && Math.abs(p.x) < 1.6) e.x = p.x > 0 ? 1 : -1
  }
  // beirada: pula se tem onde cair, senão espera
  if (!temChao(p.x, p.s + 0.9, t) && p.s < 250) {
    const cai = temChao(p.x + p.vx * 0.5, p.s + 4.6, t + 0.55) || temChao(p.x + p.vx * 0.4, p.s + 3.4, t + 0.45)
    if (cai || m.r() < 0.01) { e.pulo = true; e.s = 1 } else e.s = p.s % 1 > 0.5 ? 0 : -0.1
  }
  return e
}
