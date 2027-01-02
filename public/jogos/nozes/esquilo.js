// O esquilo: um Gude de orelhas e rabão. Usa o corpo e os detalhes do bonecos.js, então cor nova lá aparece aqui.
const TINTA = '#15233f', GIZ = '#fff', { PI } = Math
const elipse = (g, x, y, a, b) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), 0, 0, 7) }
const mistura = (cor, com, q) => { const n = (h) => [1, 3, 5].map(i => parseInt((h.length < 5 ? h.replace(/\w/g, '$&$&') : h).slice(i, i + 2), 16)), a = n(cor), b = n(com); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * q))})` }
const CORPO = (() => { const B = BONECOS[0], c = new Path2D(); c.moveTo(0, B.topo); for (const q of B.lado) c.bezierCurveTo(...q); const e = new Path2D(c); e.addPath(c, new DOMMatrix([-1, 0, 0, 1, 0, 0])); return e })()

// o que fica entre um quadro e outro: rabo com atraso, amassado do corpo
export const pose = () => ({ rabo: 70, vr: 0, abre: 1, sx: 1, vs: 0, giro: 0, anda: 0, chute: 0 })

// situação do esquilo -> ângulo do rabo (0 = pra trás, 90 = pra cima), abertura
function alvo(e) {
  if (e.plana) return [112, 1.75 - e.ar * 1.3]
  if (e.par) return e.tem ? [28, 1.05] : [-66, .7]          // grudou: rabo erguido. Escorregando: rabo caído
  if (!e.chao) return e.vy > 0 ? [-38, .9] : [62, 1.05]
  if (Math.abs(e.vx) > 1) return [14, 1]
  return [72, 1.1]
}
export function anima(p, e, fez, dt) {
  let [a, ab] = alvo(e)
  if (e.noz) a -= 16
  if (fez.includes('chute')) { p.chute = 1; p.vs += 5 }
  if (fez.includes('pulo')) p.vs += 6
  if (fez.includes('chao')) p.vs -= 7
  p.chute = Math.max(0, p.chute - dt * 6)
  p.vr += ((a - p.rabo) * 190 - p.vr * 15) * dt; p.rabo += p.vr * dt
  p.abre += (ab - p.abre) * Math.min(1, dt * 14)
  p.vs += ((1 - p.sx) * 420 - p.vs * 20) * dt; p.sx = Math.max(.72, Math.min(1.3, p.sx + p.vs * dt))
  const g = e.par ? (e.tem ? .14 : -.16) * e.par : e.plana ? e.vx * .03 : e.chao ? e.vx * .016 : e.vx * .022
  p.giro += (g - p.giro) * Math.min(1, dt * 16)
  p.anda += (e.par && e.tem ? 3.4 : Math.abs(e.vx)) * dt
}

// x, y = o pé, em pixels; k = pixels por unidade do Gude (ele tem 67 de altura)
export function esquilo(g, e, p, x, y, k, { cor = 4, t = 0, noz = e.noz, sombra = true, cauda = 1 } = {}) {
  const B = BONECOS[cor] || BONECOS[4], c = B.cor, escuro = cor === 7, fundo = mistura(c, '#5a2a12', escuro ? .1 : .34), claro = mistura(c, GIZ, .62), linha = mistura(c, '#2a140b', escuro ? .6 : .72)
  const d = e.par || e.lado || 1, correndo = e.chao && Math.abs(e.vx) > 1, f = p.anda * 3.1
  g.save(); g.translate(x, y); g.scale(k, k)
  if (e.chao && sombra) { g.fillStyle = 'rgba(40,20,10,.25)'; elipse(g, 0, 1, 23, 5); g.fill() }
  const salto = correndo ? Math.abs(Math.sin(f)) * 5 : 0, resp = e.chao && !correndo ? Math.sin(t * 2.6) * .018 : 0
  g.translate(0, -salto); g.rotate(p.giro); const sy = p.sx + resp; g.scale(1 / Math.sqrt(sy), sy)

  // rabo
  g.save(); g.translate(-13 * d, -19); g.scale(-d, 1); g.rotate(-(p.rabo + Math.sin(t * 2.1) * (e.chao ? 4 : 1)) * PI / 180)
  const L = 62 * cauda, A = 19 * p.abre * (.8 + .2 * cauda)
  const pluma = (m) => { g.beginPath(); g.moveTo(-4, 0); g.bezierCurveTo(L * .2, -A * 1.1 * m, L * .62, -A * 1.55 * m, L * .96, -A * .75 * m); g.bezierCurveTo(L * 1.16, -A * .15, L * 1.02, A * .72 * m, L * .72, A * .8 * m); g.bezierCurveTo(L * .45, A * .86 * m, L * .2, A * .5 * m, -4, 6) }
  pluma(1); g.strokeStyle = linha; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke(); g.fillStyle = fundo; g.fill()
  g.save(); pluma(1); g.clip(); g.strokeStyle = claro; g.globalAlpha = .55; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(10, 0); g.bezierCurveTo(L * .35, -A * .55, L * .7, -A * .6, L * .88, -A * .1); g.stroke()
  g.restore(); g.restore()

  // orelhas: curtas e redondas, com um tufo na ponta. Atrás da cabeça, balançam com a queda
  g.strokeStyle = linha; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke(CORPO)
  const puxa = e.chao ? 0 : Math.max(-.22, Math.min(.22, e.vy * .018))
  for (const passada of [0, 1]) for (const s of [-1, 1]) {
    g.save(); g.translate(s * 13.5, -61); g.rotate(s * (.2 - puxa) + p.giro * .6)
    g.beginPath(); g.moveTo(-7.5, 4); g.bezierCurveTo(-9, -9, -5.5, -16, 0, -16); g.bezierCurveTo(5.5, -16, 9, -9, 7.5, 4); g.closePath()
    if (!passada) g.stroke()
    else {
      g.fillStyle = c; g.fill(); g.fillStyle = mistura(c, '#e2556a', .45); elipse(g, 0, -4.5, 3.9, 7.5); g.fill()
      g.strokeStyle = fundo; g.lineWidth = 2.6; g.lineCap = 'round'; for (const [k, l] of [[-.5, 5], [0, 7.5], [.5, 5]]) { g.beginPath(); g.moveTo(k * 5, -14.5); g.lineTo(k * 11, -14.5 - l); g.stroke() }
    }
    g.restore()
  }
  // pernas
  for (const s of [-1, 1]) {
    const q = f + (s > 0 ? PI : 0), px = s * 10 + (correndo ? Math.sin(q) * 9 : e.par ? d * 9 : e.chao ? 0 : -d * 3), py = correndo ? -Math.max(0, Math.cos(q)) * 7 : e.par ? (e.tem ? -6 + Math.sin(q) * 7 : -2 - s * 3) : e.chao ? 0 : 3
    g.strokeStyle = c; g.lineWidth = 9; g.lineCap = 'butt'; g.beginPath(); g.moveTo(s * 10, -18); g.lineTo(px, py - 4); g.stroke()
    g.fillStyle = fundo; g.beginPath(); g.roundRect(px - 9 + d * 2, py - 6, 18, 7, 4); g.fill()
  }
  g.fillStyle = c; g.fill(CORPO)
  g.save(); g.clip(CORPO)
  g.fillStyle = claro; elipse(g, d * 3, -19, 14, 15); g.fill()
  g.lineWidth = 9; g.strokeStyle = escuro ? 'rgba(255,255,255,.08)' : 'rgba(60,25,10,.1)'; g.translate(-3, -3.5); g.stroke(CORPO); g.restore()
  g.fillStyle = `rgba(255,255,255,${escuro ? .13 : .4})`; g.save(); g.translate(-13.5, -57.5); g.rotate(-.7); elipse(g, 0, 0, 5.5, 2.4); g.fill(); g.restore()

  // cara
  const ox = d * (e.par ? 9 : correndo ? 6.5 : 4), oy = B.rosto, O = B.olho, pisca = (t + cor) % 4 < .12 ? .6 : 5.6
  g.fillStyle = 'rgba(255,120,120,.5)'; for (const s of [-1, 1]) { elipse(g, ox * .8 + s * (O + 5), oy + 8.5, 3.8, 2.4); g.fill() }
  g.fillStyle = escuro ? GIZ : TINTA
  for (const s of [-1, 1]) { elipse(g, ox + s * O, oy, 3.9, pisca); g.fill() }
  if (pisca > 1 && !escuro) { g.fillStyle = GIZ; for (const s of [-1, 1]) { elipse(g, ox + s * O - 1.1, oy - 2.4, 1.2, 1.5); g.fill() } }
  g.fillStyle = fundo; elipse(g, ox, oy + 4.5, 2.6, 1.8); g.fill()
  g.fillStyle = GIZ; g.beginPath(); g.roundRect(ox - 2.6, oy + 8.5, 5.2, 4.6, 1.2); g.fill()
  g.strokeStyle = escuro ? GIZ : TINTA; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.arc(ox - 3, oy + 6.6, 3, .2, PI - .2); g.stroke(); g.beginPath(); g.arc(ox + 3, oy + 6.6, 3, .2, PI - .2); g.stroke()

  if (noz) desenhaNoz(g, d * 5, -15, 11)
  // braços
  const mao = (s, mx, my) => { g.strokeStyle = mistura(c, '#5a2a12', .1); g.lineWidth = 8; g.beginPath(); g.moveTo(s * 20, -34); g.quadraticCurveTo((s * 22 + mx) / 2 + s * 3, (-34 + my) / 2, mx, my); g.stroke(); if (e.par) { g.strokeStyle = TINTA; g.lineWidth = 1.6; for (const i of [-3, 0, 3]) { g.beginPath(); g.moveTo(mx + d * 2, my + i); g.lineTo(mx + d * 6, my + i - 1); g.stroke() } } }
  if (e.par) { const w = e.tem ? Math.sin(f) * 5 : Math.sin(t * 40) * 2; mao(d, d * 24, (e.tem ? -44 : -54) + w); if (!noz) mao(-d, d * 21, (e.tem ? -28 : -48) - w) }
  else if (noz) for (const s of [-1, 1]) mao(s, d * 5 + s * 11, -15)
  else if (e.plana) for (const s of [-1, 1]) mao(s, s * 36, -46 + Math.sin(t * 20 + s) * 1.5)
  else if (!e.chao) for (const s of [-1, 1]) mao(s, s * 31, e.vy > 0 ? -50 : -40)
  else for (const s of [-1, 1]) mao(s, s * 26 + (correndo ? Math.sin(f + (s > 0 ? 0 : PI)) * 6 : 0), -20)
  g.restore()
}

export function desenhaNoz(g, x, y, r) {
  g.save(); g.translate(x, y); g.scale(r / 10, r / 10)
  g.fillStyle = '#c9822f'; g.beginPath(); g.moveTo(-9, -3); g.bezierCurveTo(-9, 6, -3, 9, 0, 12); g.bezierCurveTo(3, 9, 9, 6, 9, -3); g.fill()
  g.fillStyle = 'rgba(255,240,200,.5)'; elipse(g, -4, 1, 1.8, 4); g.fill()
  g.fillStyle = '#6e4020'; g.beginPath(); g.roundRect(-10.5, -9, 21, 8, [7, 7, 3, 3]); g.fill(); g.fillRect(-1.4, -13, 2.8, 5)
  g.strokeStyle = '#8d5831'; g.lineWidth = 1.2; for (const i of [-6, -2, 2, 6]) { g.beginPath(); g.moveTo(i - 1.5, -7.5); g.lineTo(i + 1.5, -2.5); g.stroke() }
  g.restore()
}
