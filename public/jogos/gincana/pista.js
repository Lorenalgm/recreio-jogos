import { FASES } from './fases.js'
export { FASES }
// A física, sem nada de desenho. Tudo que se mexe é função do tempo da prova,
// então todo mundo vê o mesmo martelo no mesmo lugar sem precisar mandar isso pela rede.
//   s = quanto já andou pra frente · x = lado (direita positivo) · y = altura
export const PORTAS = 4, LARGURA = 16, PORTAO = 15.4
export const VEL = 8.4, PULO = 9.6, RAIO = 0.45, ALTO = 1.5
export const TREME = 0.36, SUMIDO = 4.5
export function sorteio(a) {
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v))

export function criarMundo(semente, fase = 0) {
  const r = sorteio(semente), f = FASES[fase]
  // em cada parede, duas portas de mentira (atravessam) e duas de verdade (não)
  const portas = f.paredes.map(() => { const l = [true, true, false, false]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l })
  // caminho secreto: a trilha de verdade anda no máximo uma coluna por fileira, e às vezes sobra um quadrado bom
  const falsas = new Set(), q = f.chao.filter((c) => c.trilha); let col = Math.floor(r() * 4)
  for (const i of new Set(q.map((c) => c.trilha[0]))) {
    const de = col; col = lim(col + Math.floor(r() * 3) - 1, 0, 3); const extra = r() < 0.55 ? Math.floor(r() * 4) : -1
    for (const c of q) if (c.trilha[0] === i && c.trilha[1] !== col && c.trilha[1] !== extra && !(i && c.trilha[1] === de)) falsas.add(c.some)
  }
  // da segunda parede em diante, em metade das vezes só uma porta é de verdade
  portas.forEach((l, i) => { if (i && r() < 0.6) l[l.indexOf(true)] = false })
  return { semente, f, portas, falsas, quebradas: new Set(), pisados: new Map() }
}
export const desvio = (c, t, eixo = 'x') => (c.onda && (c.onda.eixo || 'x') === eixo ? c.onda.a * Math.sin(t * c.onda.w + c.onda.f) : 0)
export const inclina = (c, t) => c.balanca.a * Math.sin(t * c.balanca.w + c.balanca.f)
export const giro = (g, t) => g.w * t
export const martelo = (m, t) => { const a = m.a * Math.sin(t * m.w + m.f); return { a, x: Math.sin(a) * (m.alto - 1.4), y: m.y + m.alto - Math.cos(a) * (m.alto - 1.4) } }
export function bolas(mundo, t) {
  const l = []
  mundo.f.bolas.forEach((b, q) => {
    for (let n = Math.max(0, Math.ceil((t - b.dur) / b.cada)); n * b.cada <= t; n++) {
      const u = (t - n * b.cada) / b.dur, lado = b.x0 !== undefined
      const x = lado ? b.x0 + (b.x1 - b.x0) * u : (sorteio(mundo.semente * 31 + n + q * 999)() - 0.5) * b.larg, s = lado ? b.s : b.s0 + (b.s1 - b.s0) * u
      l.push({ x, s, u, r: b.r, y: (lado ? b.y : alturaEm(mundo.f, s)) + b.r, vx: lado ? Math.sign(b.x1 - b.x0) * 8 : 0, vs: lado ? 0 : Math.sign(b.s1 - b.s0) * 10 })
    }
  })
  return l
}
// baleia: enche a bochecha, cospe água de um lado pro outro e descansa
export function jato(j, t) { const u = (((t / j.per + j.f) % 1) + 1) % 1; return { enche: u > 0.3 && u < 0.5 ? (u - 0.3) / 0.2 : 0, sai: u < 0.5 ? 0 : Math.min(1, (u - 0.5) / 0.07, (1 - u) / 0.07) } }
export const rolo = (q, t) => q.s + q.a * Math.sin(t * q.w + q.f)
export const pino = (q, t) => q.x + (q.a ? q.a * Math.sin(t * q.w + q.s) : 0)
export const pinoY = (f, q) => q.y ?? alturaEm(f, q.s)
// muro com uma passagem que anda de um lado pro outro
export const vao = (m, t) => m.a * Math.sin(t * m.w + m.s)
export const muroY = (f, m) => alturaEm(f, m.s)
// chão quente: cada quadrado acende, queima e apaga, um de cada vez na fileira
export function brasa(b, i, j, t) { const u = (((t / b.per + ((i * 2 + j) % 3) / 3) % 1) + 1) % 1; return { aviso: u > 0.42 && u < 0.62 ? (u - 0.42) / 0.2 : 0, queima: u >= 0.62 } }
export function geiser(g, t) { const u = (((t / g.per + g.f) % 1) + 1) % 1; return { aviso: u > 0.35 && u < 0.6 ? (u - 0.35) / 0.25 : 0, sobe: u >= 0.6 ? Math.min(1, (u - 0.6) / 0.06, (1 - u) / 0.1) : 0 } }
export const AVISO = 1.1   // quanto tempo a sombra do meteoro aparece antes dele
export function meteoros(mundo, t) {
  const l = []
  mundo.f.meteoros.forEach((m, k) => { for (let n = Math.max(0, Math.ceil((t - 0.35) / m.cada)); n * m.cada <= t + AVISO; n++) { const r = sorteio(mundo.semente * 17 + n * 7 + k * 999); r(); l.push({ n, x: (r() - 0.5) * m.larg, s: m.s0 + (m.s1 - m.s0) * r(), falta: n * m.cada - t, r: m.r, y: m.y }) } })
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
export const sumiu = (mundo, c, t) => { if (c.some === undefined) return false; const q = mundo.pisados.get(c.some); if (c.trilha) return q !== undefined && mundo.falsas.has(c.some) && t > q + 0.12; return q !== undefined && t > q + TREME && t < q + SUMIDO }
export function topo(c, x, s, t, m = 0.2, mundo = null) {
  if (c.k === 'disco') return Math.hypot(x - c.x, s - c.s) < c.r + m ? c.y + desvio(c, t, 'y') : null
  if (s < c.s0 - m || s > c.s1 + m || Math.abs(x - c.x - desvio(c, t)) > c.w / 2 + m) return null
  if (mundo && sumiu(mundo, c, t)) return null
  return c.y0 + (c.y1 - c.y0) * lim((s - c.s0) / (c.s1 - c.s0), 0, 1) + desvio(c, t, 'y') + (c.balanca ? Math.tan(inclina(c, t)) * (x - c.x) : 0)
}
export const temChao = (mundo, x, s, t, m = 0) => mundo.f.chao.find((c) => (c.k === 'disco' ? Math.abs(c.s - s) < 9 : s > c.s0 - 1 && s < c.s1 + 1) && topo(c, x, s, t, m, mundo) !== null)

export const novoCorpo = (vaga = 0) => ({ x: ((vaga % 6) - 2.5) * 2.4, s: 11 - Math.floor(vaga / 6) * 2.6, y: 0, vx: 0, vs: 0, vy: 0, ang: 0, chao: true, ar: 0, tonto: 0, peixe: 0, usou: false, morto: 0, volta: 0, f: 0, ev: [] })

// quem já está tonto não apanha de novo, mas também não atravessa: vai sendo empurrado
const fora = (p, dx, ds) => { const d = Math.hypot(dx, ds) || 1; p.x += (dx / d) * 0.1; p.s += (ds / d) * 0.1 }
function bater(p, vx, vs, vy, tonto) {
  if (p.tonto > 0.15) return
  if (p.leve) { vx *= 0.62; vs *= 0.62; vy *= 0.6 }   // com pouca gravidade a pancada levaria longe demais
  p.lanca = false; p.vx = vx; p.vs = vs; p.vy = vy; p.tonto = tonto; p.peixe = 0; p.chao = false; p.ar = 1; p.ev.push('bate')
}

// coisa redonda e sólida: por cima quica, pelos lados empurra pra fora. Devolve a direção se encostou
function coluna(p, y0, x, s, r, y, alto) {
  const dx = p.x - x, ds = p.s - s, d = Math.hypot(dx, ds), R = r + RAIO
  if (d >= R || p.y >= y + alto || p.y + ALTO < y) return null
  const n = d > 0.01 ? [dx / d, ds / d] : [0, -1]
  if (y0 >= y + alto - 0.25 && p.vy < 0) { p.y = y + alto; p.vy = 6.5; p.vx += n[0] * 3; p.vs += n[1] * 3; p.usou = false; p.peixe = 0; p.ev.push('quica'); return null }
  p.x = x + n[0] * R; p.s = s + n[1] * R
  const v = p.vx * n[0] + p.vs * n[1]; if (v < 0) { p.vx -= v * n[0]; p.vs -= v * n[1] }
  return n
}
// a lateral e a barriga das plataformas também são sólidas: quem erra o pulo bate e escorrega pra baixo
function laterais(p, t, mundo) {
  const R = 0.35
  for (const c of mundo.f.chao) {
    const disco = c.k === 'disco', a = disco ? c.s - c.r : c.s0, b = disco ? c.s + c.r : c.s1
    if (c === p.piso || p.s < a - R || p.s > b + R) continue
    const cx = c.x + (disco ? 0 : desvio(c, t)), dx = p.x - cx
    if (Math.abs(dx) > (disco ? c.r : c.w / 2) + R) continue
    let q
    if (disco) { const d = Math.hypot(dx, p.s - c.s); if (d >= c.r + R) continue; q = c.y + desvio(c, t, 'y') } else q = topo(c, lim(p.x, cx - c.w / 2, cx + c.w / 2), lim(p.s, a, b), t, 0.01, mundo)
    if (q === null || p.y >= q - 0.6) continue
    const baixo = q - (c.pe ?? (disco ? 1.2 : c.some !== undefined ? 0.8 : 2)), cabeca = p.y + ALTO - baixo
    if (cabeca <= 0) continue
    if (cabeca < 0.4 && p.vy > 0) { p.y -= cabeca; p.vy = 0; continue }
    if (disco) { const ds = p.s - c.s, d = Math.hypot(dx, ds) || 1, nx = dx / d, ns = ds / d, v = p.vx * nx + p.vs * ns; p.x = cx + nx * (c.r + R); p.s = c.s + ns * (c.r + R); if (v < 0) { p.vx -= v * nx; p.vs -= v * ns } continue }
    const px = c.w / 2 + R - Math.abs(dx), pa = p.s - (a - R), pb = b + R - p.s
    if (px < pa && px < pb) { const l = Math.sign(dx || 1); p.x += l * px; if (p.vx * l < 0) p.vx = 0 }
    else if (pa < pb) { p.s = a - R; p.vs = Math.min(0, p.vs) } else { p.s = b + R; p.vs = Math.max(0, p.vs) }
    p.lanca = false
  }
}
// altura em que já não dá pra se salvar: bem abaixo do chão mais baixo por perto
const fundo = (F, s) => { let m = 99; for (const c of F.chao) { const a = c.k === 'disco' ? c.s - c.r : c.s0, b = c.k === 'disco' ? c.s + c.r : c.s1; if (s > a - 16 && s < b + 16) m = Math.min(m, c.k === 'disco' ? c.y : Math.min(c.y0, c.y1)) } return m - 7 }

// arco do ponto de volta: fica centralizado e do tamanho do chão onde ele está (o desenho e a batida usam a mesma conta)
export function arcoVolta(f, s, y) {
  const z = s + 0.6, vaos = []
  for (const c of f.chao) {
    if (c.k === 'disco') { const d = Math.abs(c.s - z); if (d < c.r && Math.abs(c.y - y) < 1) { const m = Math.sqrt(c.r * c.r - d * d); vaos.push([c.x - m, c.x + m]) } }
    else if (z >= c.s0 && z <= c.s1 && Math.abs(c.y0 + (c.y1 - c.y0) * ((z - c.s0) / (c.s1 - c.s0 || 1)) - y) < 1) vaos.push([c.x - c.w / 2, c.x + c.w / 2])
  }
  const e = vaos.length ? Math.min(...vaos.map((v) => v[0])) : -7, d = vaos.length ? Math.max(...vaos.map((v) => v[1])) : 7
  return { x: (e + d) / 2, s: z, raio: Math.max(2.6, Math.min(6.4, (d - e) / 2 - 0.6)) }
}

// um passo de física; `e` = { x, s, pulo }, a vontade de quem controla
export function passo(p, e, dt, t, mundo, aberto) {
  const F = mundo.f, VOLTAS = F.voltas, G = F.g
  p.leve = G < 20
  if (p.morto > 0) {
    p.morto -= dt
    if (p.morto <= 0) { const [s, y, x = 0] = VOLTAS[p.volta]; Object.assign(p, { lanca: false, x: x + (Math.random() - 0.5) * 5, s: s + (p.volta ? 0 : 8), y: y + 3.5, vx: 0, vs: 0, vy: 0, tonto: 0, peixe: 0, usou: false, chao: false, molha: 0 }); p.ev.push('volta') }
    return
  }
  p.tonto = Math.max(0, p.tonto - dt)
  const livre = p.tonto <= 0 && p.peixe <= 0, em = p.piso
  const l = Math.hypot(e.x, e.s), k = l > 1 ? 1 / l : 1
  if (livre) {
    const molhado = p.molha > 0   // debaixo d'água o pé não firma e se anda mais devagar
    const a = (1 - Math.exp(-(p.chao ? 12 : 4.5) * dt)) * (molhado ? 0.6 : 1)
    p.vx += (e.x * k * VEL - p.vx) * a
    if (!p.lanca) p.vs += (e.s * k * VEL * (molhado ? 0.65 : 1) + (p.chao && em?.escorrega ? 9 : 0) - p.vs) * a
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
    const queda = p.caiu = -p.vy
    p.y = h
    if (piso.pula) { p.vy = piso.pula; p.chao = false; p.ar = 1; p.usou = false; p.peixe = 0; p.ev.push('quica') }
    else if (piso.turbo) { p.vy = piso.turbo.vy; p.vs = piso.turbo.vs; p.vx *= 0.4; p.lanca = p.usou = true; p.chao = false; p.ar = 1; p.tonto = p.peixe = 0; p.ang = 0; p.ev.push('turbo') }
    else {
      p.vy = 0; p.chao = true; p.ar = 0; p.usou = p.lanca = false
      if (!antes && queda > 5) p.ev.push('pousa')
      if (p.peixe > 0) p.peixe -= dt
      if (piso.onda) p.x += desvio(piso, t) - desvio(piso, t - dt)
      if (piso.balanca) p.x -= Math.sin(inclina(piso, t)) * 9 * dt
      if (piso.leva) p.s += piso.leva * dt
      if (piso.roda) { const a = piso.roda * dt, dx = p.x - piso.x, ds = p.s - piso.s; p.x = piso.x + dx * Math.cos(a) - ds * Math.sin(a); p.s = piso.s + dx * Math.sin(a) + ds * Math.cos(a) }
      if (piso.some !== undefined && aberto) { const q = mundo.pisados.get(piso.some); if (q === undefined || (!piso.trilha && t > q + SUMIDO)) { mundo.pisados.set(piso.some, t); p.ev.push('biscoito:' + piso.some) } }
      if (piso.esteira) p.x += piso.esteira.a * Math.sin(t * piso.esteira.w) * dt
    }
  } else { p.chao = false; p.ar += dt }
  p.piso = p.chao ? piso : null
  laterais(p, t, mundo)

  // portão da largada
  if (!aberto && p.s > PORTAO - RAIO) { p.s = PORTAO - RAIO; p.vs = Math.min(0, p.vs) }
  if (p.s < 0.5 && p.s > -1.5 && p.y > -1) { p.s = 0.5; p.vs = Math.max(0, p.vs) }
  // paredes com portas
  F.paredes.forEach((w, i) => {
    if (p.y > 4.4 || Math.abs(p.x) > LARGURA / 2 + 1.2 || (s0 - w) * (p.s - w) > 0 && Math.abs(p.s - w) > RAIO) return
    const j = lim(Math.floor((p.x + LARGURA / 2) / (LARGURA / PORTAS)), 0, PORTAS - 1), id = i * PORTAS + j
    if (mundo.portas[i][j] && Math.abs(p.x) <= LARGURA / 2) {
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
    if (Math.abs(ds) > g.l + 1 || p.y < g.y - 1) continue
    coluna(p, y0, g.x, g.s, 0.75, g.y, 2.85)
    if (p.y > g.y + 1.05) continue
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
    if (Math.hypot(dx, ds, dy) < m.r + RAIO) { bater(p, Math.sign(dx || 1) * 6.5, ds * 2, 6, 0.7); fora(p, dx, ds) }
  }
  for (const q of F.rolos) {
    const c = rolo(q, t), ds = p.s - c
    if (Math.abs(p.x - q.x) > q.l + 0.2 || Math.abs(ds) > 1.5 || p.y > q.y + 3) continue
    const dy = lim(q.y + q.r, p.y + 0.25, p.y + ALTO) - q.y - q.r
    if (Math.hypot(ds, dy) < q.r + 0.32) { bater(p, (Math.random() - 0.5) * 3, Math.sign(ds || -1) * 7, 5, 0.6); fora(p, 0, ds) }
  }
  F.pinos.forEach((q, i) => {
    if (Math.abs(p.s - q.s) > 3) return
    const n = coluna(p, y0, pino(q, t), q.s, q.r, pinoY(F, q), q.alto)
    if (n) { p.lanca = false; p.vx = n[0] * q.forca; p.vs = n[1] * q.forca; if (p.tonto <= 0) { p.vy = Math.max(p.vy, G < 20 ? 2.6 : 3.5); p.chao = false; p.ar = 1; p.tonto = 0.28; p.peixe = 0 } p.ev.push('pino:' + i) }
  })
  for (const j of F.jatos) if (Math.abs(p.s - j.s) < j.r + 0.2 && p.y < j.y + 2.1 && p.y > j.y - 1.5 && Math.abs(p.x) < j.w / 2 + 2 && jato(j, t).sai > 0.6) { p.vx += (-j.lado * 9 - p.vx) * (1 - Math.exp(-14 * dt)); if (!(p.molha > 0)) { p.ev.push('molha'); if (p.chao) { p.vy = 3.2; p.chao = false; p.ar = 1 } } p.molha = 0.2 }
  p.molha = Math.max(0, (p.molha || 0) - dt)
  if (F.meteoros.some((m) => p.s > m.s0 - 3 && p.s < m.s1 + 3)) for (const m of meteoros(mundo, t)) {
    const dx = p.x - m.x, ds = p.s - m.s, d = Math.hypot(dx, ds)
    if (m.falta <= 0 && m.falta > -0.09 && d < m.r + 0.2 && p.y < m.y + 2.2) bater(p, (dx / (d || 1)) * 11, (ds / (d || 1)) * 11, 8, 0.9)
  }
  for (const m of F.muros) {
    const d = p.s - m.s, R = 0.45 + RAIO, y = muroY(F, m), dx = p.x - vao(m, t), livreX = m.vao / 2 - RAIO * 0.8
    if (Math.abs(d) >= R || p.y > y + 3.2 || Math.abs(p.x) > m.larg / 2 + 0.6 || Math.abs(dx) < livreX) continue
    if (Math.abs(s0 - m.s) >= R - 0.08) { const l = Math.sign(s0 - m.s) || -1; p.s = m.s + l * R; if (p.vs * l < 0) { if (Math.abs(p.vs) > 11) p.ev.push('pousa'); p.vs = 0 } }
    else p.x = vao(m, t) + Math.sign(dx) * livreX   // já está na passagem: o muro leva junto
  }
  for (const b of F.brasas) if (p.chao && p.s > b.s0 && p.s < b.s0 + b.linhas * b.lado) {
    const i = Math.floor((p.s - b.s0) / b.lado), j = Math.floor((p.x - b.x) / b.lado + b.colunas / 2)
    if (j >= 0 && j < b.colunas && brasa(b, i, j, t).queima) { bater(p, (Math.random() - 0.5) * 7, -2.5, 7, 0.55); p.ev.push('queima') }
  }
  for (const g of F.geiseres) if (Math.hypot(p.x - g.x, p.s - g.s) < g.r + 0.1 && p.y < g.y + 1.2 && p.y > g.y - 0.5 && geiser(g, t).sobe > 0.5 && p.vy < 10) { p.vy = 17; p.vs *= 0.4; p.chao = false; p.ar = 1; p.usou = false; p.tonto = p.peixe = 0; p.ev.push('geiser') }
  // pés dos arcos infláveis
  VOLTAS.forEach(([s, y], i) => { if (!i || Math.abs(p.s - s - 0.6) >= 1.2) return; const a = arcoVolta(F, s, y); for (const l of [-1, 1]) coluna(p, y0, a.x + l * a.raio, a.s, 0.5, y, 4) })
  if (F.bolas.some((b) => (b.x0 !== undefined ? Math.abs(p.s - b.s) < 4 : p.s > Math.min(b.s0, b.s1) - 3 && p.s < Math.max(b.s0, b.s1) + 3))) for (const b of bolas(mundo, t)) {
    const dx = p.x - b.x, ds = p.s - b.s, dy = lim(b.y, p.y + 0.3, p.y + ALTO) - b.y
    if (Math.hypot(dx, ds, dy) < b.r + RAIO) { bater(p, b.vx || dx * 4, b.vs || ds * 3, 6, 0.8); fora(p, dx, ds) }
  }
  for (const q of F.prensas) {
    const dx = p.x - q.x, ds = p.s - q.s, l = q.w / 2 + 0.25
    if (Math.abs(dx) > l || Math.abs(ds) > l || p.y > q.y + 4) continue
    const h = prensa(q, t)
    if (q.y + h.h > p.y + ALTO - 0.15) continue
    if (!h.cai && h.h > ALTO) { p.y = q.y + h.h - ALTO; p.vy = Math.min(0, p.vy); continue }   // bateu a cabeça embaixo dela
    if (h.cai) { bater(p, dx * 2, ds < 0 ? -9 : 9, 4.5, 0.75); p.ev.push('amassa') }
    else if (l - Math.abs(dx) < l - Math.abs(ds)) p.x += Math.sign(dx || 1) * Math.min(0.3, l + 0.02 - Math.abs(dx))
    else { p.s += Math.sign(ds || -1) * Math.min(0.3, l + 0.02 - Math.abs(ds)); p.vs = 0 }
  }
  for (const v of F.ventos) if (p.s > v.s0 && p.s < v.s1 && Math.abs(p.x - v.x) < v.w / 2 && p.y > v.y && !p.chao) { p.vy += (lim((v.ate - p.y) * 2.2, -2, 7) - p.vy) * (1 - Math.exp(-7 * dt)); p.usou = false; p.voa = 0.2 }
  p.voa = Math.max(0, (p.voa || 0) - dt)

  for (let i = p.volta + 1; i < VOLTAS.length; i++) if (p.s > VOLTAS[i][0] - 1 && p.chao) p.volta = i
  if (!p.f && aberto && p.s >= F.chegada && p.y > 0) { p.f = Math.max(1, Math.round(t * 1000)); p.ev.push('chegou') }
  if (p.f && p.s < F.chegada) { p.s = F.chegada; p.vs = Math.max(0, p.vs) }
  if (p.s > F.fim - 1) { p.s = F.fim - 1; p.vs = 0 }
  if (p.f) p.x = lim(p.x, -9.4, 9.4)
  if (p.y < fundo(F, p.s)) { p.morto = 0.8; p.ev.push('cai') }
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
  const prox = F.chao.find((c) => (c.k === 'disco' ? c.s - 0.6 > p.s : (c.onda || c.balanca) && c.s0 > p.s - 0.3) && s0(c) - p.s < (F.g < 20 ? 15 : 9))
  if (prox) alvo = prox.x + desvio(prox, t + ar * 0.6)
  const estreito = F.chao.find((c) => c.w < 10 && !c.onda && !c.balanca && c.some === undefined && c.leva === undefined && c.s0 > p.s && c.s0 - p.s < 9)
  if (estreito && !prox) alvo = lim(alvo, -estreito.w / 5, estreito.w / 5)
  if (p.piso?.w < 11 && !p.piso.onda && !prox && p.piso.some === undefined && !p.piso.leva) alvo = p.piso.balanca ? 0 : p.piso.tronco ? -Math.sin(t * p.piso.esteira.w) * 0.8 : lim(m.x, -1.6, 1.6)
  // esteira que ajuda, se for esperto
  const faixa = F.chao.filter((c) => c.leva && c.s1 > p.s + 1 && c.s0 < p.s + 4)
  if (faixa.length && m.erro < 0.27) { const boa = faixa.filter((c) => c.leva > 0).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (boa) alvo = boa.x }
  if (F.ventos.some((v) => p.s > v.s0 - 7 && p.s < v.s1)) alvo = lim(m.x, -2.5, 2.5)
  // biscoitos: vai pra coluna que ainda tem chão na frente
  if (F.chao.some((c) => c.some !== undefined && c.s1 > p.s && c.s0 < p.s + 5)) {
    let melhor = 1e9
    for (const c of F.chao) if (c.some !== undefined && c.s0 > p.s - 0.2 && c.s0 < p.s + 5.6 && !sumiu(mundo, c, t + 0.4)) { const d = Math.abs(c.x - p.x) + (c.s0 - p.s) * 0.3; if (d < melhor) { melhor = d; alvo = c.x } }
  }
  // caminho secreto: prefere quadrado que alguém já provou; senão chuta
  if (F.chao.some((c) => c.trilha && c.s1 > p.s && c.s0 < p.s + 4)) {
    let melhor = 1e9
    for (const c of F.chao) if (c.trilha && c.s0 > p.s - 0.6 && c.s0 < p.s + 3.9 && !sumiu(mundo, c, t + 0.3)) {
      const d = Math.abs(c.x - p.x) * 0.5 + (mundo.pisados.has(c.some) && !mundo.falsas.has(c.some) ? -9 : ((c.some * 7 + Math.floor(m.esp * 1e4) + (p.nq || 0) * 3) % 5))
      if (d < melhor) { melhor = d; alvo = c.x }
    }
    if (Math.abs(alvo - p.x) > 1.3 && melhor < 90) e.s = 0.25
  }
  for (const q of F.pinos) { const x = pino(q, t + 0.3), d = q.s - p.s; if (d > -0.5 && d < 5 && Math.abs(x - p.x) < q.r + 1 && esperto) alvo = x + (p.x >= x ? 1 : -1) * (q.r + 1.5) * (Math.abs(x + (p.x >= x ? 3 : -3)) > 6.5 ? -1 : 1) }
  if (F.meteoros.length && esperto) for (const q of meteoros(mundo, t)) if (q.falta > 0 && q.falta < 0.7 && Math.hypot(q.x - p.x, q.s - p.s - p.vs * q.falta) < q.r + 0.4) { alvo = p.x + (p.x > q.x ? 3 : -3); e.s *= 0.35 }
  if (prox?.k === 'disco' && !p.chao && prox.s - p.s < 0.5) e.s = 0.3
  if (F.bolas.length) for (const b of bolas(mundo, t)) {
    if (b.vs > 0 && p.s > b.s - 1.5 && p.s - b.s < 10 && Math.abs(b.x - p.x) < b.r + 1.1 && esperto) alvo = b.x > 0 ? Math.min(b.x - b.r - 1.3, 4) : Math.max(b.x + b.r + 1.3, -4)
    if (!b.vx && b.vs < 0 && b.s > p.s && b.s - p.s < 9 && Math.abs(b.x - p.x) < 2.4 && esperto) alvo = p.x + (p.x > b.x ? 4 : -4) * (Math.abs(p.x) > 5 ? -1 : 1)
    if (b.vx && b.s > p.s + 1.4 && b.s - p.s < 3.6 && Math.abs(b.x + b.vx * 0.35 - p.x) < 2.6 && esperto) e.s = 0
  }
  for (const q of F.muros) { const d = q.s - p.s; if (d > -0.9 && d < 7) { alvo = vao(q, t + Math.max(0, d) / Math.max(VEL * 0.8, p.vs)); if (d < 2.6 && Math.abs(alvo - p.x) > q.vao / 2 - 0.4) e.s = d < 1.3 ? 0 : 0.35; break } }
  const curva = F.chao.find((c) => c.escorrega && c.w < 7 && p.s + 2.5 >= c.s0 && p.s + 2.5 < c.s1); if (curva) alvo = curva.x * 0.8
  const fina = F.chao.find((c) => c.fina && c.w < 3 && p.s > c.s0 - 4 && p.s < c.s1 - 0.4)
  if (fina) { alvo = fina.x; if (Math.abs(alvo - p.x) > 0.55 && p.s > fina.s0 - 1.3) e.s = p.s > fina.s0 - 0.5 ? -0.3 : 0; else e.s *= 0.85 }
  for (const g of F.geiseres) if (p.y < g.y + 1.5 && p.y > g.y - 1 && g.s - p.s < 5 && g.s - p.s > -3 && p.chao) { const x = [-4, 0, 4][Math.floor(m.esp * 1e3) % 3]; alvo = x; const d = g.s - p.s; e.s = Math.abs(d) < 0.5 ? 0 : lim(d, -0.6, 0.6); break }
  for (const b of F.brasas) if (p.s > b.s0 - 1.4 && p.s < b.s0 + b.linhas * b.lado && esperto) {
    const i = Math.floor((p.s + 0.7 - b.s0) / b.lado), cj = (x) => lim(Math.floor((x - b.x) / b.lado + b.colunas / 2), 0, b.colunas - 1), aqui = Math.floor((p.s - b.s0) / b.lado), quente = (i, j) => [0.1, 0.35].some((q) => brasa(b, i, j, t + q).queima)
    const foge = brasa(b, aqui, cj(p.x), t + 0.35).queima
    if (i > aqui && !foge && quente(i, cj(p.x))) { e.s = 0; const o = [0, 1, 2].filter((j) => !quente(i, j)).sort((a, c) => Math.abs(a - cj(p.x)) - Math.abs(c - cj(p.x)))[0]; if (o !== undefined) alvo = b.x + (o - 1) * b.lado } else alvo = b.x + (cj(p.x) - 1) * b.lado
  }
  e.x = lim((alvo - p.x) * (fina || curva ? 1.6 : 0.7), -1, 1)
  if (!p.chao) return e
  for (const h of F.martelos) if (h.s - p.s > 1.6 && h.s - p.s < 3.4 && esperto) { const c = martelo(h, t + (h.s - p.s) / VEL); if (Math.abs(c.x) < 2.4) e.s = 0 }
  for (const q of F.prensas) if (q.s - p.s > 2.4 && q.s - p.s < 4 && Math.abs(q.x - p.x) < 2.7 && esperto) { const a = prensa(q, t + 0.35), b = prensa(q, t + 0.75); if (a.h < 2 || b.h < 2) e.s = 0 }
  for (const j of F.jatos) if (j.s - p.s > 1.5 && j.s - p.s < 2.7 && esperto && (jato(j, t + 0.25).sai > 0 || jato(j, t + 0.5).sai > 0)) e.s = 0
  for (const q of F.rolos) { const d = rolo(q, t) - p.s, v = VEL * m.esp - q.a * q.w * Math.cos(t * q.w + q.f); if (d > 0 && d < v * (0.36 + m.erro * 0.25) && d > 0.9 && m.sorte > m.erro * 0.8) e.pulo = true }
  for (const g of F.giradores) {
    const T = 0.22
    for (let b = 0; b < g.n * 2; b++) {
      const a = giro(g, t + T) + (b * Math.PI) / g.n, dx = p.x + p.vx * T - g.x, ds = p.s + p.vs * T - g.s, ao = dx * Math.cos(a) + ds * Math.sin(a)
      if (ao > 0.5 && ao < g.l + 0.6 && Math.abs(dx * Math.sin(a) - ds * Math.cos(a)) < 1.3 && m.sorte > m.erro * 1.4) e.pulo = true
    }
    if (Math.abs(g.s - p.s) < 3 && Math.abs(p.x - g.x) < 1.6) e.x = p.x > g.x ? 1 : -1
  }
  // beirada: pula se tem onde cair, senão espera
  if (fina && p.s > fina.s0 - 3) return e
  if (!temChao(mundo, p.x, p.s + (p.piso?.pedra ? 0.6 : 0.9), t)) {
    const vento = F.ventos.some((v) => p.s + 1 > v.s0 && p.s < v.s1), longe = VEL * m.esp * ar
    const cai = vento || [1, 0.85, 0.7].some((k) => { const x = p.x + p.vx * ar * 0.5, s = p.s + longe * k, c = temChao(mundo, x, s, t + ar * k); if (!c) return false; if (c.onda?.eixo !== 'y' || c.k === 'disco') return true; const q = (c.s0 - p.s) / (VEL * m.esp); return topo(c, x, s, t + q) < p.y + PULO * q - F.g * q * q / 2 + 0.3 && topo(c, x, s, t + 0.6) < p.y + 1.9 })
    if (cai || m.r() < 0.01) { e.pulo = true; e.s = 1 } else e.s = -0.05
  }
  return e
}
