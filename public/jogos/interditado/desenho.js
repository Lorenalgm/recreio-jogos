// Tudo que aparece dentro do círculo. A unidade é uma casa do mapa.
import { SALAS, MOVEIS, W, H, cel } from './mapa.js'
const T = '#142b27', L = '#fbf7ec', TOMATE = '#e5432d', MULTA = '#ffd23f', VERDE = '#3f9b57', SOMBRA = 'rgba(20,43,39,.22)'
export function bola(g, x, y, r, c, ry = r) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill() }
export function caixa(g, x, y, w, h, r, c, traco) { g.beginPath(); g.roundRect(x, y, w, h, r); if (traco) { g.strokeStyle = T; g.lineWidth = traco; g.stroke() } g.fillStyle = c; g.fill() }
const risco = (g, c, l, ...p) => { g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke() }

const PAREDE = { 'Câmara fria': ['#a9cfde', '#8fbccf'], Despensa: ['#d99a5b', '#c4854a'], Escritório: ['#8f86c4', '#7b72b3'], Beco: ['#9a5a48', '#83493a'], Lavagem: ['#79bfa5', '#62ab90'], Cozinha: ['#f4efe0', '#ddd6c3'], Banheiro: ['#86b6e0', '#6fa2d0'], Salão: ['#d8513c', '#be402d'], Vestiário: ['#e59a94', '#d2857f'] }
// o chão, os móveis e as paredes não mudam: desenha uma vez só
export function planta(px) {
  const c = document.createElement('canvas'); c.width = W * px; c.height = H * px
  const g = c.getContext('2d'); g.scale(px, px)
  g.fillStyle = '#b9b19c'; g.fillRect(0, 0, W, H)
  for (const s of SALAS) {
    const [x, y, w, h] = s.r
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = s.piso; g.fillRect(x, y, w, h)
    if (s.nome === 'Salão' || s.nome === 'Despensa') { // tábuas
      for (let j = 0; j < h * 2; j++) { g.fillStyle = `rgba(122,70,38,${[.04, .1, .06][j % 3]})`; g.fillRect(x, y + j / 2, w, .5); g.fillStyle = 'rgba(122,70,38,.28)'; g.fillRect(x, y + j / 2, w, .025); for (let i = 0; i < w; i += 3) g.fillRect(x + i + (j * 1.3) % 3, y + j / 2, .025, .5) }
    } else if (s.nome === 'Cozinha') for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((i + j) % 2) { g.fillStyle = '#cfdcd2'; g.fillRect(x + i, y + j, 1, 1) } }
    else if (s.nome === 'Beco') for (let j = 0; j < h * 2; j++) for (let i = -1; i < w; i++) { g.fillStyle = `rgba(20,43,39,${.04 + ((i * 7 + j * 3) % 4) * .02})`; g.beginPath(); g.roundRect(x + i + (j % 2) * .5 + .03, y + j / 2 + .03, .94, .44, .1); g.fill() }
    else { g.fillStyle = 'rgba(255,255,255,.38)'; for (let i = 0; i <= w * 2; i++) g.fillRect(x + i / 2 - .02, y, .04, h); for (let j = 0; j <= h * 2; j++) g.fillRect(x, y + j / 2 - .02, w, .04) }
    g.restore()
  }
  // tapetes
  caixa(g, 12.6, 18.7, 3.8, 3.6, .3, '#b93a29'); g.strokeStyle = MULTA; g.lineWidth = .07; g.beginPath(); g.roundRect(12.8, 18.9, 3.4, 3.2, .2); g.stroke()
  caixa(g, 27.5, 9.7, 2, 1.2, .2, '#f4f7fa'); caixa(g, 27.65, 9.85, 1.7, .9, .12, '#a9cbe8')
  // paredes: topo escuro e a frente que dá pra ver, com a cor da sala
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (cel(i, j) === 1) {
    g.fillStyle = '#1f3d37'; g.fillRect(i - .01, j - .01, 1.02, 1.02)
    if (j + 1 < H && cel(i, j + 1) !== 1) {
      const s = SALAS.find(({ r }) => i >= r[0] && i < r[0] + r[2] && j + 1 >= r[1] && j + 1 < r[1] + r[3]), [a, b] = PAREDE[s?.nome] || PAREDE.Cozinha
      g.fillStyle = a; g.fillRect(i - .01, j + .28, 1.02, .74); g.fillStyle = b; g.fillRect(i - .01, j + .84, 1.02, .18)
      if (['Cozinha', 'Lavagem', 'Banheiro', 'Câmara fria'].includes(s?.nome)) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(i, j + .55, 1, .03); g.fillRect(i + .33, j + .28, .03, .56); g.fillRect(i + .8, j + .28, .03, .56) }
      g.fillStyle = '#2f5a50'; g.fillRect(i - .01, j + .24, 1.02, .06)
    }
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (cel(i, j) !== 1) { g.fillStyle = 'rgba(20,43,39,.2)'; if (cel(i, j - 1) === 1) g.fillRect(i, j, 1, .14); g.fillStyle = 'rgba(20,43,39,.12)'; if (cel(i - 1, j) === 1) g.fillRect(i, j, .1, 1) }
  // coisas na parede
  const quadro = (x, y, w, c) => { caixa(g, x, y, w, .46, .05, T); caixa(g, x + .05, y + .05, w - .1, .36, .03, c) }
  quadro(9.5, 16.33, 2.6, '#2f4a43'); g.fillStyle = L; for (let i = 0; i < 3; i++) g.fillRect(9.8, 16.45 + i * .1, 1.2 - i * .2, .04), g.fillRect(11.4, 16.45 + i * .1, .35, .04)
  quadro(17.4, 16.33, .8, MULTA); quadro(18.5, 16.33, .8, '#8ed0ff'); quadro(27, 14.33, 1.6, '#fbe3df'); quadro(27.5, 7.33, 2, '#dff1ff')
  for (const x of [10.5, 15.5, 18, 22.5]) for (let i = 0; i < 3; i++) { risco(g, '#8f9d99', .04, [x + i * .4, 7.35], [x + i * .4, 7.55]); bola(g, x + i * .4, 7.66, .13, i % 2 ? '#8f9d99' : T) }
  caixa(g, 18.12, .32, .76, .56, .06, '#5f6d69'); caixa(g, 18.18, .37, .64, .46, .04, '#c9d2ce'); for (let i = 0; i < 4; i++) { g.fillStyle = T; g.fillRect(18.26 + i * .14, .45, .07, .28) }

  for (const [t, x, y, w, h] of MOVEIS) {
    if (t === 'mesa') {
      for (const [a, b] of [[-.1, .5], [1.1, .5]]) { bola(g, x + a, y + b + .1, .2, SOMBRA); bola(g, x + a, y + b, .19, '#8a4b2c'); bola(g, x + a, y + b - .04, .17, '#a8623c') }
      bola(g, x + .5, y + .64, .5, SOMBRA); bola(g, x + .5, y + .56, .48, '#a93121'); bola(g, x + .5, y + .46, .48, '#f6f1e2')
      g.save(); g.beginPath(); g.arc(x + .5, y + .46, .48, 0, 7); g.clip(); g.fillStyle = 'rgba(229,67,45,.55)'; for (let i = 0; i < 5; i++) { g.fillRect(x + i * .25 - .06, y, .12, 1); g.fillRect(x, y + i * .25 - .1, 1, .12) } g.restore()
      bola(g, x + .5, y + .46, .24, '#fff'); bola(g, x + .5, y + .46, .15, '#e3e6dc'); continue
    }
    if (t === 'planta') { bola(g, x + .5, y + .8, .36, SOMBRA, .14); caixa(g, x + .24, y + .42, .52, .4, .08, '#c4683f'); for (const [a, b, r, c] of [[.3, .3, .22, '#2f7d4d'], [.7, .28, .22, VERDE], [.5, .12, .25, '#58b368'], [.5, .38, .2, '#2f7d4d']]) bola(g, x + a, y + b, r, c); continue }
    if (t === 'sineta') { caixa(g, x + .02, y + .3, .96, .74, .14, SOMBRA); caixa(g, x + .04, y + .3, .92, .66, .14, '#7a4327'); caixa(g, x + .04, y, .92, .72, .14, '#b06a3e'); bola(g, x + .5, y + .46, .3, T, .12); g.fillStyle = MULTA; g.beginPath(); g.arc(x + .5, y + .42, .26, Math.PI, 0); g.fill(); bola(g, x + .5, y + .13, .06, T); bola(g, x + .4, y + .28, .05, '#fff3bd'); continue }
    if (t === 'lixeira') { caixa(g, x + .06, y + .2, w - .12, h - .12, .1, SOMBRA); caixa(g, x + .06, y + .1, w - .12, .84, .1, '#2b5a47'); caixa(g, x + .02, y - .02, w - .04, .4, .1, '#4b8a6e'); caixa(g, x + w / 2 - .16, y + .1, .32, .09, .04, '#2b5a47'); for (let i = 0; i < w * 3; i++) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + .2 + i * .32, y + .48, .05, .36) } continue }
    const [topo, frente] = { prateleira: ['#b06a3e', '#7a4327'], caixa: ['#dba264', '#b57d42'], bancada: ['#dfe6e2', '#93a39e'], pia: ['#dfe6e2', '#93a39e'], fogao: ['#4a5b56', '#26352f'] }[t]
    caixa(g, x + .02, y + .2, w - .04, h - .06, .1, SOMBRA); caixa(g, x + .04, y + .1, w - .08, h - .14, .1, frente); caixa(g, x + .04, y - .08, w - .08, h - .2, .1, topo)
    const n = Math.max(w, h), v = h > w
    for (let i = 0; i < n; i++) {
      const cx = v ? x + .5 : x + i + .5, cy = (v ? y + i + .5 : y + .5) - .16
      if (t === 'fogao') { caixa(g, cx - .4, y + .74, .8, .15, .04, '#4a5b56'); bola(g, cx, cy, .3, '#1c2b27'); if (i % 2) { bola(g, cx, cy + .06, .27, '#7d8b87'); bola(g, cx, cy, .27, '#b8c4c0'); bola(g, cx, cy, .21, i % 4 === 1 ? '#e8a33d' : TOMATE); bola(g, cx - .06, cy - .05, .05, L); risco(g, T, .07, [cx + .28, cy], [cx + .46, cy]) } else { bola(g, cx, cy, .19, TOMATE); bola(g, cx, cy, .11, '#1c2b27') } }
      if (t === 'pia') { caixa(g, cx - .33, cy - .22, .66, .5, .12, '#aebbb8'); caixa(g, cx - .28, cy - .16, .56, .42, .1, '#8cc3dc'); risco(g, '#6b7a75', .07, [cx, cy - .3], [cx, cy - .08]) }
      if (t === 'prateleira') { for (const [d, c] of [[-.25, [TOMATE, '#7fa650', MULTA][i % 3]], [.2, [L, '#e8a33d', '#8ed0ff'][i % 3]]]) { const a = v ? cx : cx + d, b = v ? cy + d : cy; caixa(g, a - .15, b - .2, .3, .38, .07, c); caixa(g, a - .12, b - .25, .24, .09, .03, T) } }
      if (t === 'caixa') { risco(g, '#b57d42', .05, [cx - .4, cy], [cx + .4, cy]); bola(g, cx - .14, cy - .04, .13, TOMATE); bola(g, cx + .14, cy + .02, .13, '#7fa650'); bola(g, cx, cy - .12, .11, '#e8a33d') }
      if (t === 'bancada') { if (i % 3 === 1) { caixa(g, cx - .34, cy - .18, .68, .42, .06, '#c98b55'); bola(g, cx - .12, cy, .1, TOMATE); bola(g, cx + .08, cy + .03, .08, '#7fa650'); risco(g, '#8f9d99', .06, [cx + .2, cy - .1], [cx + .2, cy + .12]) } else if (i % 3 === 2) { bola(g, cx, cy + .02, .22, '#fff'); bola(g, cx, cy + .02, .14, '#e3e6dc') } else { caixa(g, cx - .12, cy - .22, .24, .34, .08, MULTA); caixa(g, cx - .05, cy - .3, .1, .1, .02, TOMATE) } }
    }
  }
  return c
}

// porta trancada: tábuas pregadas e um cadeado, por cima da planta
export function trancada(g, [x, y, w, h]) {
  g.fillStyle = '#1f3d37'; g.fillRect(x, y, w, h)
  if (w > h) {
    caixa(g, x + .04, y + .22, w - .08, .78, .06, T); for (let i = 0; i < 2; i++) { caixa(g, x + .1 + i * .92, y + .28, .87, .68, .04, '#a8623c'); g.fillStyle = 'rgba(20,43,39,.2)'; g.fillRect(x + .5 + i * .92, y + .28, .05, .68) }
    risco(g, '#e6e0cf', .15, [x + .25, y + .38], [x + w - .25, y + .86]); risco(g, '#e6e0cf', .15, [x + .25, y + .86], [x + w - .25, y + .38])
  } else {
    caixa(g, x + .2, y + .04, .6, h - .08, .06, T); caixa(g, x + .27, y + .1, .46, h - .2, .04, '#a8623c')
    for (const k of [.45, 1.55]) risco(g, '#e6e0cf', .15, [x + .22, y + k - .12], [x + .78, y + k + .12])
  }
  g.save(); g.translate(x + w / 2, y + h / 2 + (w > h ? .1 : 0)); g.strokeStyle = T; g.lineWidth = .2; g.beginPath(); g.arc(0, -.12, .15, Math.PI, 0); g.stroke(); g.strokeStyle = '#c9d2ce'; g.lineWidth = .09; g.stroke(); caixa(g, -.24, -.12, .48, .4, .08, MULTA, .08); bola(g, 0, .05, .06, T); g.restore()
}
// o desenho de cada imprevisto no aviso. Os outros usam o desenho do próprio problema
export const susto = {
  cafe(g) { risco(g, 'rgba(20,43,39,.45)', .06, [-.14, -.3], [-.08, -.42], [-.14, -.54]); risco(g, 'rgba(20,43,39,.45)', .06, [.1, -.3], [.16, -.42], [.1, -.54]); g.strokeStyle = T; g.lineWidth = .1; g.beginPath(); g.arc(.32, .08, .15, 0, 7); g.stroke(); caixa(g, -.34, -.18, .64, .56, .12, '#fff', .1); bola(g, -.02, -.12, .27, '#7a4327', .07) },
  patroa(g) { caixa(g, -.42, -.24, .62, .48, .08, '#5f6d69', .1); g.fillStyle = T; g.beginPath(); g.moveTo(.2, -.1); g.lineTo(.46, -.24); g.lineTo(.46, .24); g.lineTo(.2, .1); g.fill(); bola(g, -.1, 0, .16, T); bola(g, -.1, 0, .1, '#8ed0ff'); bola(g, -.32, -.14, .05, TOMATE) },
  fumaca(g) { for (const [x, y, r] of [[-.2, .14, .26], [.2, .1, .28], [0, -.14, .3]]) bola(g, x, y, r + .06, T); for (const [x, y, r] of [[-.2, .14, .26], [.2, .1, .28], [0, -.14, .3]]) bola(g, x, y, r, '#c9cdc8') },
  critico(g) { const p = (r, k) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q + .04) } g.closePath(); g.lineJoin = 'round'; g.fillStyle = k; g.strokeStyle = T; g.lineWidth = .12 }; p(.46, TOMATE); g.stroke(); g.fill() },
}
const mosca = (g, x, y, t, s = 1) => { const a = x + Math.sin(t * 5 * s) * .1, b = y + Math.cos(t * 7 * s) * .07; bola(g, a - .035, b - .03, .035, 'rgba(255,255,255,.8)'); bola(g, a + .035, b - .03, .035, 'rgba(255,255,255,.8)'); bola(g, a, b, .035, T) }
export const problema = {
  rato(g, t = 0, o = {}) {
    const p = o.anda ? Math.abs(Math.sin(t * 16)) * .06 : 0
    bola(g, 0, .2, .34, SOMBRA, .09)
    risco(g, '#e79a9a', .06, [-.26, .06], [-.42, .12 + Math.sin(t * 8) * .05], [-.55, -.02 + Math.sin(t * 8 + 1) * .07])
    g.save(); g.translate(0, -p)
    bola(g, 0, .02, .32, T, .25); bola(g, .22, -.02, .2, T); bola(g, .14, -.2, .13, T); bola(g, .3, -.18, .11, T)
    bola(g, 0, .02, .28, '#8a838e', .21); bola(g, .22, -.02, .16, '#8a838e'); bola(g, .14, -.2, .09, '#e79a9a'); bola(g, .3, -.18, .07, '#e79a9a')
    bola(g, .27, -.05, .035, T); bola(g, .39, .02, .045, '#e79a9a')
    if (o.chapeu) { caixa(g, .08, -.36, .24, .12, .03, '#fff', .05); bola(g, .12, -.4, .09, '#fff'); bola(g, .28, -.4, .09, '#fff'); bola(g, .2, -.45, .1, '#fff'); caixa(g, .09, -.31, .22, .06, .02, o.chapeu) }
    g.restore()
  },
  gordura(g, t = 0) { bola(g, 0, .06, .58, '#8f6a1f', .38); bola(g, 0, .03, .55, '#c9973a', .35); bola(g, .46, .22, .18, '#c9973a', .13); bola(g, -.46, -.16, .15, '#c9973a', .11); bola(g, -.16, -.07, .2, '#e9c469', .09); bola(g, .2, .09, .09, '#e9c469', .05); const b = (t * .7) % 1; g.globalAlpha *= 1 - b; bola(g, .18, -.04, .04 + b * .07, '#f7dd96'); g.globalAlpha = 1 },
  podre(g, t = 0) { bola(g, 0, .3, .32, SOMBRA, .1); bola(g, 0, .02, .33, T); bola(g, 0, .02, .28, '#94a84a'); bola(g, -.1, -.03, .1, '#5f7d3a'); bola(g, .11, .1, .08, '#5f7d3a'); bola(g, .08, -.12, .05, '#d8e3a6'); risco(g, T, .06, [0, -.27], [.08, -.38]); mosca(g, .32, -.28, t); mosca(g, -.32, -.34, t + 2, 1.3) },
  pia(g, t = 0) { bola(g, 0, .12, .52, '#5fa8c9', .32); bola(g, 0, .1, .48, '#8cc3dc', .28); g.globalAlpha *= .7; const b = (t * .8) % 1; g.strokeStyle = '#dff1f8'; g.lineWidth = .04; g.beginPath(); g.ellipse(0, .1, .12 + b * .32, .06 + b * .18, 0, 0, 7); g.stroke(); g.globalAlpha = 1; risco(g, T, .13, [0, -.5], [0, -.08]); risco(g, '#c98b55', .07, [0, -.5], [0, -.08]); g.fillStyle = T; g.beginPath(); g.arc(0, .06, .22, Math.PI, 0); g.fill(); g.fillStyle = TOMATE; g.beginPath(); g.arc(0, .05, .17, Math.PI, 0); g.fill() },
  frio(g, t = 0) { bola(g, 0, .42, .36, SOMBRA, .1); caixa(g, -.3, -.5, .6, .92, .08, '#fff', .08); risco(g, T, .04, [-.3, -.16], [.3, -.16]); risco(g, T, .06, [.18, -.4], [.18, -.26]); risco(g, T, .06, [.18, -.04], [.18, .16]); for (let i = 0; i < 2; i++) { const b = (t * .6 + i * .5) % 1; g.globalAlpha *= 1 - b; bola(g, -.3 + i * .5, -.5 - b * .3, .07, TOMATE); g.globalAlpha = 1 } bola(g, -.08, .2, .1, TOMATE); risco(g, TOMATE, .08, [-.08, .2], [-.08, 0]) },
  louca(g) { bola(g, 0, .26, .36, SOMBRA, .1); for (const [x, y, a] of [[-.2, .16, .25], [.2, .08, -.3], [0, -.12, .12]]) { g.save(); g.translate(x, y); g.rotate(a); bola(g, 0, 0, .3, T, .17); bola(g, 0, 0, .26, '#fff', .13); bola(g, 0, .01, .15, '#dfe3da', .07); bola(g, .07, -.01, .06, '#b5702f', .035); g.restore() } },
  lixo(g, t = 0) { bola(g, 0, .28, .36, SOMBRA, .1); bola(g, 0, .04, .34, T, .3); bola(g, 0, .03, .3, '#3d5a52', .26); bola(g, -.1, -.05, .09, '#5f8276', .06); g.fillStyle = T; g.beginPath(); g.moveTo(-.12, -.2); g.lineTo(-.18, -.4); g.lineTo(0, -.3); g.lineTo(.18, -.4); g.lineTo(.12, -.2); g.fill(); risco(g, TOMATE, .06, [-.11, -.23], [.11, -.23]); mosca(g, .34, -.2, t) },
  fogo(g, t = 0, o = {}) {
    const f = .55 + (o.v ?? 1) * .6
    g.save(); g.scale(f, f)
    for (const [x, s, k, c] of [[-.22, .75, 0, TOMATE], [.24, .8, 2, TOMATE], [0, 1.1, 4, TOMATE], [-.1, .62, 1, '#ff9a3d'], [.13, .66, 3, '#ff9a3d'], [0, .42, 5, '#ffe27a']]) { const b = Math.sin(t * 13 + k) * .08; g.fillStyle = c; g.beginPath(); g.moveTo(x - .24 * s, .2); g.bezierCurveTo(x - .36 * s, -.25 * s, x + b - .05, -.35 * s, x + b, -.85 * s); g.bezierCurveTo(x + b + .1, -.35 * s, x + .36 * s, -.2 * s, x + .24 * s, .2); g.quadraticCurveTo(x, .32, x - .24 * s, .2); g.fill() }
    g.restore()
  },
  luz(g) { g.fillStyle = T; g.beginPath(); g.moveTo(.1, -.5); g.lineTo(-.32, .12); g.lineTo(-.06, .12); g.lineTo(-.12, .52); g.lineTo(.32, -.14); g.lineTo(.04, -.14); g.fill(); g.fillStyle = MULTA; g.beginPath(); g.moveTo(.03, -.36); g.lineTo(-.22, .06); g.lineTo(0, .06); g.lineTo(-.06, .34); g.lineTo(.22, -.08); g.lineTo(-.02, -.08); g.fill() },
  multa(g, t = 0) { const s = 1 + Math.sin(t * 5) * .05; g.save(); g.scale(s, s); g.rotate(-.12); caixa(g, -.26, -.34, .62, .82, .05, SOMBRA); caixa(g, -.32, -.42, .64, .84, .05, MULTA, .07); caixa(g, -.22, -.32, .44, .15, .02, TOMATE); g.fillStyle = T; for (const [y, w] of [[-.08, .42], [.04, .3], [.16, .38]]) g.fillRect(-.21, y, w, .05); g.restore() },
}
export function cozinheiro(g, cor, { lado = 1, anda = 0, faz = 0, fiscal = false, leva = false, gira = 0, feliz = false, pisca = 1 } = {}) {
  const s = Math.sin(anda), esc = cor === '#3b4a6b', olho = T
  bola(g, 0, .4, .32, SOMBRA, .1)
  g.save(); g.rotate(gira)
  for (const [x, k] of [[-.13, -s], [.13, s]]) caixa(g, x - .09, .24 - Math.max(0, k) * .1, .18, .17, .06, T)
  g.translate(0, -Math.abs(s) * .05 + (faz ? Math.sin(faz * 18) * .025 : 0))
  const braco = (x, y) => { risco(g, T, .19, [x * .27, .06], [x * .38, y]); risco(g, cor, .11, [x * .27, .06], [x * .38, y]); bola(g, x * .38, y, .065, '#f3c9a5') }
  const alto = leva || feliz ? -.3 : faz ? .08 + Math.sin(faz * 18) * .08 : .2
  if (!leva && !feliz) { braco(-1, faz ? .16 - Math.sin(faz * 18) * .08 : .2 + s * .04) }
  caixa(g, -.3, -.3, .6, .62, .24, cor, .11)
  g.save(); g.beginPath(); g.roundRect(-.3, -.3, .6, .62, .24); g.clip()
  g.fillStyle = 'rgba(20,43,39,.13)'; g.fillRect(lado > 0 ? -.3 : .16, -.3, .14, .7)
  if (fiscal) { g.fillStyle = MULTA; g.fillRect(-.3, .02, .6, .4); g.fillStyle = '#fff'; g.fillRect(-.3, .14, .6, .06); g.fillStyle = T; g.fillRect(-.015, .02, .03, .4) }
  else { caixa(g, -.19 + lado * .03, .03, .38, .4, .07, L); caixa(g, -.1 + lado * .03, .14, .2, .1, .03, '#dcd6c4') }
  g.restore()
  // cara
  caixa(g, -.21 + lado * .05, -.21, .42, .22, .11, '#f3c9a5')
  for (const x of [-.09, .09]) { if (feliz) { g.strokeStyle = olho; g.lineWidth = .04; g.beginPath(); g.arc(x + lado * .07, -.09, .04, Math.PI, 0); g.stroke() } else bola(g, x + lado * .07, -.11, .036, olho, .045 * pisca) }
  bola(g, -.15 + lado * .06, -.045, .03, '#eb9f86'); bola(g, .16 + lado * .04, -.045, .03, '#eb9f86')
  if (fiscal) { caixa(g, -.24, -.4, .48, .2, .09, '#27504a', .07); caixa(g, lado > 0 ? -.05 : -.35, -.25, .4, .07, .03, T); bola(g, 0, -.32, .05, MULTA) }
  else {
    g.strokeStyle = T; g.lineWidth = .11; g.beginPath(); g.roundRect(-.2, -.42, .4, .2, .04); g.moveTo(-.06, -.5); g.arc(-.19, -.5, .13, 0, 7); g.moveTo(.16, -.6); g.arc(0, -.6, .16, 0, 7); g.moveTo(.32, -.5); g.arc(.19, -.5, .13, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.fill()
    g.fillStyle = 'rgba(20,43,39,.1)'; g.fillRect(-.2, -.3, .4, .08); risco(g, 'rgba(20,43,39,.2)', .03, [-.08, -.54], [-.07, -.42]); risco(g, 'rgba(20,43,39,.2)', .03, [.08, -.54], [.07, -.42])
  }
  braco(1, alto); if (leva || feliz) braco(-1, alto)
  if (leva) { g.save(); g.translate(0, -.95); g.scale(.95, .95); problema.lixo(g, anda / 9); g.restore() }
  g.restore()
}
// desenha num canvas da página, com a unidade valendo px pontos e o zero em (x, y)
export function pose(c, w, h, px, fn) {
  const d = Math.min(2, devicePixelRatio || 1); if (c.width !== w * d) { c.width = w * d; c.height = h * d; c.style.width = w + 'px'; c.style.height = h + 'px' }
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); g.scale(px, px); fn(g); return c
}
