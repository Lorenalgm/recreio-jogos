// A floresta de papel e feltro. O fundo e os blocos são pintados uma vez por mapa e por tamanho de tela; depois só carimbados.
const sorte = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647
const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) })
const PI = Math.PI
// cada mapa tem seu lugar: céu, o que aparece ao fundo e as cores do chão
export const TEMAS = {
  campo: { ceu: '#bfe7ea', grama: ['#8cc152', '#6a9f3d', '#5d8f36'], terra: ['#7a4a2f', '#6a3d26', '#8d5a3a'] },
  outono: { ceu: '#ffe0ac', grama: ['#f0b544', '#cf8430', '#b0662a'], terra: ['#6d3f38', '#5b322e', '#83514a'] },
  caverna: { ceu: '#7d68a0', grama: ['#63cdb0', '#3a9a85', '#2f8573'], terra: ['#473459', '#3a294b', '#5b4570'] },
  lago: { ceu: '#ffd2b8', grama: ['#b3cc6c', '#83a04c', '#6b873e'], terra: ['#6a4846', '#583a3a', '#805a56'] },
  montanha: { ceu: '#86c8ee', grama: ['#c4de74', '#8fb350', '#789b44'], terra: ['#65738c', '#55627a', '#7c8aa3'] },
  cidade: { ceu: '#ffc7a1', grama: ['#e0694a', '#b94a38', '#963a30'], terra: ['#a8614e', '#935140', '#bd7560'], tijolo: true },
  mata: { ceu: '#cdeec0', grama: ['#5fb86a', '#35894f', '#2a7145'], terra: ['#5a4030', '#4a3326', '#6f523d'] },
  inverno: { ceu: '#c3d6f2', grama: ['#ffffff', '#dce9f8', '#b9cfe8'], terra: ['#56607f', '#48516d', '#6b7696'], neve: true },
}
export function pintaFundo(w, h, tema, noite, id = '') {
  const c = tela(w, h), g = c.getContext('2d'), r = sorte(tema.length * 991 + 5 + [...id].reduce((a, l) => a * 7 + l.charCodeAt(0), 0) % 9973), R = Math.min(w, h)
  g.fillStyle = TEMAS[tema].ceu; g.fillRect(0, 0, w, h)
  const papel = (cor, f) => { g.save(); g.shadowColor = 'rgba(25,25,45,.26)'; g.shadowBlur = R * .022; g.shadowOffsetY = -R * .004; g.fillStyle = cor; g.beginPath(); f(); g.fill(); g.restore() }
  const bola = (x, y, q) => { g.moveTo(x + q, y); g.arc(x, y, q, 0, 7) }
  const sol = (x, y, q, cor) => { g.fillStyle = cor; for (const [k, a] of [[2.1, .25], [1.5, .4], [1, 1]]) { g.globalAlpha = a; g.beginPath(); g.arc(x, y, q * k, 0, 7); g.fill() } g.globalAlpha = 1 }
  const nuvem = (x, y, q, cor = '#fff') => papel(cor, () => { for (const [a, b, k] of [[-1.3, .12, .55], [-.55, -.2, .8], [.35, -.35, 1], [1.2, .05, .68]]) bola(x + a * q, y + b * q, q * k); g.rect(x - q * 1.3, y, q * 2.5, q * .67) })
  const ondas = (cor, base, alt, n) => papel(cor, () => { const f = r() * 6; g.moveTo(-20, h + 20); for (let x = -20; x <= w + 20; x += w / 60) g.lineTo(x, base + Math.sin(x / w * n + f) * alt + Math.sin(x / w * n * 2.3 + f * 2) * alt * .35); g.lineTo(w + 20, h + 20) })
  ;({
    campo() {
      sol(w * .2, h * .2, R * .075, '#fff3c4')
      nuvem(w * .44, h * .17, R * .062); nuvem(w * .83, h * .24, R * .085); nuvem(w * .04, h * .38, R * .05)
      ondas('#b9dfb0', h * .56, h * .05, 7); ondas('#93cb86', h * .66, h * .06, 5)
      for (let i = 0; i < 9; i++) { const x = w * (.05 + i * .115 + r() * .05), y = h * (.66 + r() * .05), q = R * (.03 + r() * .03); papel(i % 2 ? '#6fb06b' : '#82bd74', () => { bola(x, y - q * 1.7, q); bola(x - q * .7, y - q * 1.1, q * .75); bola(x + q * .7, y - q * 1.1, q * .75); g.rect(x - q * .14, y - q, q * .28, q * 1.9) }) }
      ondas('#6cb060', h * .8, h * .035, 6)
      papel('#fff6e2', () => { for (let x = -R * .03; x < w; x += R * .052) { const y = h * .8 + Math.sin(x / w * 5) * h * .012; g.moveTo(x, y + R * .1); g.lineTo(x, y); g.lineTo(x + R * .013, y - R * .016); g.lineTo(x + R * .026, y); g.lineTo(x + R * .026, y + R * .1) } g.rect(0, h * .825, w, R * .012); g.rect(0, h * .86, w, R * .012) })
      ondas('#57994f', h * .9, h * .012, 9)
    },
    outono() {
      sol(w * .73, h * .3, R * .12, '#fff3d2')
      ;[['#f8cd86', .6, .19, 16], ['#eba95a', .72, .25, 12], ['#96525a', .86, .32, 9]].forEach(([cor, base, tam, n], k) => {
        papel(cor, () => { for (let i = -1; i <= n; i++) { const x = w * (i + .5 + (r() - .5) * .6) / n, a = h * tam * (.75 + r() * .5), y = h * base, q = a * .3; bola(x, y - a * .8, q); bola(x - q * .85, y - a * .58, q * .8); bola(x + q * .85, y - a * .6, q * .82); bola(x, y - a * .5, q * .7); g.moveTo(x - a * .05, y - a * .5); g.lineTo(x + a * .05, y - a * .5); g.lineTo(x + a * .09, y + h * .05); g.lineTo(x - a * .09, y + h * .05); g.closePath() } g.rect(0, h * base, w, h) })
        if (k < 2) { g.fillStyle = '#ffe9c0'; g.globalAlpha = .22; g.fillRect(0, h * base, w, h); g.globalAlpha = 1 }
      })
    },
    caverna() {
      g.fillStyle = '#ffe9b0'; for (const [a, l] of [[.16, .3], [.22, .2], [.5, .1]]) { g.globalAlpha = a; g.beginPath(); g.moveTo(w * (.5 - l * .45), 0); g.lineTo(w * (.5 + l * .45), 0); g.lineTo(w * (.5 + l * 1.15), h); g.lineTo(w * (.5 - l * 1.15), h); g.fill() } g.globalAlpha = 1
      ;[['#67548a', .2, .2, 11], ['#50406f', .12, .15, 8], ['#3b2d57', .05, .1, 6]].forEach(([cor, teto, chao, n], k) => {
        papel(cor, () => {
          g.moveTo(-20, -20); g.lineTo(-20, h * teto); for (let i = 0; i <= n; i++) { const x = w * i / n, meio = Math.abs(i / n - .5) * 2, d = h * (teto * .5 + (.1 + r() * .22) * (.25 + meio)); g.lineTo(x + w / n * .32, h * teto * (.35 + meio * .9)); g.quadraticCurveTo(x + w / n * .46, d * .9, x + w / n * .5, d); g.quadraticCurveTo(x + w / n * .54, d * .9, x + w / n * .7, h * teto * (.35 + meio * .9)) } g.lineTo(w + 20, -20)
          const b = h * (1 - chao); g.moveTo(-20, h + 20); g.lineTo(-20, b); for (let i = 0; i <= n; i++) { const x = w * i / n + w / n * .2, d = h * (.05 + r() * .19); g.lineTo(x, b); g.quadraticCurveTo(x + w / n * .22, b - d * .3, x + w / n * .27, b - d); g.quadraticCurveTo(x + w / n * .33, b - d * .3, x + w / n * .55, b) } g.lineTo(w + 20, h + 20)
        })
        for (let i = 0; i < 5 + k; i++) { const x = w * r(), y = h * (1 - chao + .01), q = R * (.014 + k * .007) * (1 + r() * .6), cr = ['#7df0cf', '#ffb0d0', '#9fd4ff'][(i + k) % 3]
          g.fillStyle = cr; g.globalAlpha = .16; g.beginPath(); g.arc(x, y - q * 2, q * 3.4, 0, 7); g.fill(); g.globalAlpha = 1
          if (i % 3) { g.fillStyle = '#f2e8ff'; g.fillRect(x - q * .22, y - q * 2, q * .44, q * 2.2); g.fillStyle = cr; g.beginPath(); g.ellipse(x, y - q * 1.9, q * 1.15, q * 1.05, 0, PI, 0); g.fill() }
          else for (const [a, l] of [[-.45, 2.1], [0, 3.1], [.5, 2.4]]) { g.save(); g.translate(x, y + q * .2); g.rotate(a); g.fillStyle = cr; g.beginPath(); g.moveTo(-q * .4, 0); g.lineTo(-q * .4, -q * l); g.lineTo(0, -q * (l + .6)); g.lineTo(q * .4, -q * l); g.lineTo(q * .4, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-q * .4, -q * l, q * .3, q * l); g.restore() } }
      })
    },
    lago() {
      const linha = h * .6; sol(w * .5, linha - R * .03, R * .15, '#fff3d0')
      nuvem(w * .17, h * .2, R * .06, '#ffeadd'); nuvem(w * .8, h * .15, R * .08, '#ffeadd')
      for (const [cor, alt, n] of [['#e0a3a4', .17, 5], ['#a9748f', .1, 8]]) papel(cor, () => { const q = r() * 6; g.moveTo(-20, linha); for (let x = -20; x <= w + 20; x += w / 60) { const k = Math.abs(x / w - .5) * 2; g.lineTo(x, linha - h * alt * (.25 + k * .8) * (.75 + .25 * Math.sin(x / w * n * 2 + q))) } g.lineTo(w + 20, linha) })
      g.fillStyle = '#6f9fb3'; g.fillRect(0, linha, w, h); g.fillStyle = '#ffe7c2'
      for (let i = 0; i < 12; i++) { const y = linha + h * (.012 + i * .03), l = w * (.17 - i * .007) * (.6 + r() * .6); g.globalAlpha = .75 - i * .045; g.beginPath(); g.roundRect(w * .5 - l / 2 + (r() - .5) * w * .03, y, l, h * .008, 9); g.fill() } g.globalAlpha = 1
      ondas('#5d8ba3', h * .78, h * .006, 20); ondas('#4b7690', h * .9, h * .007, 16)
      g.strokeStyle = '#55603f'; g.lineCap = 'round'; for (let i = 0; i < 44; i++) { const k = r(), x = (i % 2 ? w * (.66 + k * .34) : w * (k * .34)), a = h * (.07 + r() * .09), y = h * .8; g.lineWidth = R * .004; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - a * .6, x + R * .012, y - a); g.stroke(); if (i % 3 === 0) { g.lineWidth = R * .013; g.strokeStyle = '#7a4a34'; g.beginPath(); g.moveTo(x + R * .011, y - a * .96); g.lineTo(x + R * .013, y - a * 1.16); g.stroke(); g.strokeStyle = '#55603f' } }
    },
    montanha() {
      sol(w * .5, h * .17, R * .06, '#fff7d8')
      const picos = (cor, neve, base, alt, n) => { const P = []; for (let i = -1; i <= n; i++) P.push([w * (i + .5 + (r() - .5) * .5) / n, h * (base - alt * (.6 + r() * .6)), w / n * (.75 + r() * .3)])
        for (const [x, y, l] of P) { papel(cor, () => { g.moveTo(x - l, h * base + h * .1); g.lineTo(x, y); g.lineTo(x + l, h * base + h * .1) }); const k = .3, H2 = (h * base + h * .1 - y) * k; g.fillStyle = neve; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * k, y + H2); g.lineTo(x + l * k * .45, y + H2 * .72); g.lineTo(x + l * .02, y + H2 * 1.12); g.lineTo(x - l * k * .5, y + H2 * .74); g.lineTo(x - l * k, y + H2); g.fill() } g.fillStyle = cor; g.fillRect(0, h * base + h * .09, w, h) }
      picos('#a9cdea', '#f4fbff', .6, .3, 5); nuvem(w * .14, h * .3, R * .07); nuvem(w * .87, h * .2, R * .09)
      picos('#7fa9d2', '#eaf5ff', .72, .24, 7); nuvem(w * .62, h * .42, R * .055)
      for (const [cor, b, q] of [['#d6e9f8', .76, .085], ['#e8f3fc', .85, .1], ['#ffffff', .95, .12]]) papel(cor, () => { for (let x = -R * .1; x < w + R * .1; x += R * q * 1.25) bola(x, h * b + (r() - .5) * R * .04, R * q * (.75 + r() * .45)); g.rect(0, h * b, w, h) })
    },
    cidade() {
      sol(w * .24, h * .34, R * .1, '#fff0c9'); nuvem(w * .7, h * .16, R * .07, '#ffe3cf'); nuvem(w * .08, h * .14, R * .05, '#ffe3cf')
      ;[['#e99c86', .5, .2, 12], ['#b9667a', .66, .22, 9], ['#7a4466', .84, .26, 7]].forEach(([cor, base, alt, n], k) => {
        const casas = Array.from({ length: n + 2 }, (_, i) => ({ x: w * (i - .5 + r() * .25) / n, l: w / n * (.72 + r() * .3), y: h * (base - alt * r() * .75), tipo: Math.floor(r() * 3) }))
        papel(cor, () => { for (const { x, l, y, tipo } of casas) { g.rect(x, y, l, h); if (tipo === 0) { g.moveTo(x - l * .06, y + 1); g.lineTo(x + l / 2, y - l * .42); g.lineTo(x + l * 1.06, y + 1) } else if (tipo === 1) { g.rect(x - l * .05, y - l * .07, l * 1.1, l * .1); g.rect(x + l * .66, y - l * .3, l * .15, l * .3) } else { g.moveTo(x + l * .9, y); g.arc(x + l / 2, y, l * .4, 0, PI, true) } } g.rect(0, h * (base + .1), w, h) })
        g.fillStyle = k === 2 ? '#ffd98a' : '#fff0cf'; for (const { x, l, y } of casas) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) if (r() > .45) { g.globalAlpha = .35 + k * .2; g.beginPath(); g.roundRect(x + l * (.16 + i * .26), y + l * (.16 + j * .32), l * .13, l * .19, l * .03); g.fill() } g.globalAlpha = 1
      })
    },
    mata() {
      g.fillStyle = '#fdf7cf'; for (const [a, x] of [[.3, .2], [.4, .48], [.25, .75]]) { g.globalAlpha = a; g.beginPath(); g.moveTo(w * x, 0); g.lineTo(w * (x + .1), 0); g.lineTo(w * (x - .04), h); g.lineTo(w * (x - .22), h); g.fill() } g.globalAlpha = 1
      ;[['#a5d8a0', .74, 8, .025], ['#6fb884', .8, 6, .035], ['#3f8d68', .86, 5, .05]].forEach(([cor, base, n, l]) => {
        papel(cor, () => { for (let i = 0; i <= n; i++) { const x = w * (i + r() * .6) / n, q = R * l; g.moveTo(x - q, -20); g.lineTo(x + q, -20); g.quadraticCurveTo(x + q * .7, h * base * .7, x + q * 2.4, h * base + 9); g.lineTo(x - q * 2.4, h * base + 9); g.quadraticCurveTo(x - q * .7, h * base * .7, x - q, -20) } g.rect(0, h * base, w, h) })
        papel(cor, () => { for (let x = -R * .05; x < w + R * .1; x += R * .1) bola(x, R * (r() - .3) * .1, R * (.07 + r() * .07)) })
      })
      g.fillStyle = '#3c7f86'; g.fillRect(0, h * .87, w, h); g.fillStyle = '#8fd0c4'; for (let i = 0; i < 16; i++) { g.globalAlpha = .25 + r() * .3; g.beginPath(); g.roundRect(r() * w, h * (.885 + r() * .1), w * (.03 + r() * .07), h * .006, 9); g.fill() } g.globalAlpha = 1
      for (let i = 0; i < 9; i++) { const x = w * (i + r()) / 9, y = h * (.89 + r() * .08), q = R * (.035 + r() * .03); g.fillStyle = '#2d6b52'; g.beginPath(); g.ellipse(x, y + q * .1, q, q * .32, 0, 0, 7); g.fill(); g.fillStyle = '#63b56d'; g.beginPath(); g.ellipse(x, y, q * .93, q * .25, 0, 0, 7); g.fill(); if (i % 3 === 0) { g.fillStyle = '#ffb0cf'; for (const a of [-.7, 0, .7]) { g.beginPath(); g.ellipse(x + a * q * .25, y - q * .22, q * .11, q * .26, a, 0, 7); g.fill() } } }
    },
    inverno() {
      sol(w * .78, h * .22, R * .07, '#fffbe8'); nuvem(w * .25, h * .18, R * .075); nuvem(w * .55, h * .1, R * .05)
      ondas('#dfeafa', h * .55, h * .06, 5)
      ;[['#9db9d8', .66, .2, 15], ['#6f92b8', .78, .26, 10], ['#48698f', .93, .32, 7]].forEach(([cor, base, alt, n]) => {
        const P = Array.from({ length: n + 2 }, (_, i) => [w * (i - .5 + (r() - .5) * .6) / n, h * alt * (.6 + r() * .55)])
        papel(cor, () => { for (const [x, a] of P) for (const [k, l] of [[1, .2], [.76, .26], [.5, .32]]) { g.moveTo(x, h * base - a * k); g.lineTo(x + a * l, h * base - a * (k - .44)); g.lineTo(x - a * l, h * base - a * (k - .44)) } })
        g.fillStyle = '#f5faff'; for (const [x, a] of P) for (const [k, l] of [[1, .2], [.76, .26], [.5, .32]]) { const y = h * base - a * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + a * l * .42, y + a * .185); g.lineTo(x + a * l * .12, y + a * .14); g.lineTo(x - a * l * .1, y + a * .2); g.lineTo(x - a * l * .42, y + a * .185); g.fill() }
        ondas(cor === '#48698f' ? '#ffffff' : '#edf4fd', h * (base - .01), h * .012, 7)
      })
    },
  })[tema]()
  if (noite) {
    g.fillStyle = 'rgba(14,20,66,.66)'; g.fillRect(0, 0, w, h)
    if (tema !== 'caverna') { g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { g.globalAlpha = .3 + r() * .6; g.beginPath(); g.arc(r() * w, r() * h * .5, R * .0018 * (1 + r()), 0, 7); g.fill() } g.globalAlpha = 1; sol(w * .86, h * .2, R * .05, '#f4efd8') }
  }
  return c
}

// blocos do mapa. s = pixels por corpo, M = quantos corpos sobram de cada lado da tela, alto = altura pintada
export function pintaMapa(m, s, M, alto, noite) {
  const T = TEMAS[m.tema], c = tela((40 + M * 2) * s, (alto + 4) * s), g = c.getContext('2d'), r = sorte(m.id.length * 77 + 3)
  const X = (x) => (x + M) * s, Y = (y) => (alto - y) * s
  const caixa = (b) => { let { x, w, y, h } = b; if (b.terra) { if (x <= 0) { x -= M + 1; w += M + 1 } if (b.x + b.w >= 40) w += M + 1; if (y <= 0) { y -= 5; h += 5 } } return [X(x), Y(y + h), w * s, h * s] }
  const sombra = (f) => { g.save(); g.shadowColor = 'rgba(30,18,10,.38)'; g.shadowBlur = s * .45; g.shadowOffsetY = s * .1; f(); g.restore() }
  for (const b of m.R) {
    const [x, y, w, h] = caixa(b), casca = b.t === 'casca'
    if (b.t === 'galho') {
      sombra(() => { g.fillStyle = '#7b4a29'; g.beginPath(); g.roundRect(x, y, w, h, h * .5); g.fill() })
      g.fillStyle = '#9a6238'; g.fillRect(x + h * .4, y + h * .18, w - h * .8, h * .18)
      for (let i = 0; i < 9; i++) { const u = x + w * (.06 + .88 * r()), q = s * (.16 + r() * .16); g.fillStyle = T.grama[i % 3]; g.beginPath(); g.ellipse(u, y + h * (.75 + r() * .7), q, q * .62, r() * 3, 0, 7); g.fill() }
      continue
    }
    if (b.t === 'mola') {                                            // cogumelo: chapéu na altura em que se pisa, pé até o chão ou até sumir
      const cx = x + w / 2, cor = T === TEMAS.inverno ? '#e2556a' : '#f0603f', fundo = m.R.some(o => o.terra && o.x < b.x + 1 && o.x + o.w > b.x + 1 && o.y + o.h <= b.y + .6) ? .5 : 12
      sombra(() => { g.fillStyle = '#f2dfc0'; g.beginPath(); g.moveTo(cx - w * .13, y + h * .5); g.quadraticCurveTo(cx - w * .1, y + h + fundo * s * .5, cx - w * .2, y + h + fundo * s); g.lineTo(cx + w * .2, y + h + fundo * s); g.quadraticCurveTo(cx + w * .1, y + h + fundo * s * .5, cx + w * .13, y + h * .5); g.fill() })
      sombra(() => { g.fillStyle = cor; g.beginPath(); g.moveTo(x - s * .1, y + h); g.bezierCurveTo(x - s * .1, y - h * .28, x + w + s * .1, y - h * .28, x + w + s * .1, y + h); g.quadraticCurveTo(cx, y + h * 1.35, x - s * .1, y + h); g.fill() })
      g.fillStyle = '#fff3dc'; for (const [a, c2, q] of [[-.3, .55, .15], [.02, .3, .19], [.33, .6, .13]]) { g.beginPath(); g.ellipse(cx + a * w, y + c2 * h, s * q * 1.2, s * q * .8, 0, 0, 7); g.fill() }
      continue
    }
    if (b.t === 'gelo') {
      sombra(() => { g.fillStyle = '#bfe8f5'; g.beginPath(); g.roundRect(x, y, w, h, s * .12); g.fill() })
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = '#fff'; g.globalAlpha = .75; g.lineWidth = s * .12; for (let i = 0; i < h / s + 2; i += 1.3) { g.beginPath(); g.moveTo(x - 2, y + (i + .9) * s); g.lineTo(x + w * (.3 + r() * .5), y + (i + .9) * s - w * .45); g.stroke() } g.restore()
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - s * .08, y - s * .1, w + s * .16, s * .32, s * .16); g.fill(); continue
    }
    if (b.t === 'hera' && w < s) { heras(g, x + w, y, h, s, r, [-1], m.espelho ? 1 : 0); if (m.espelho) heras(g, x, y, h, s, r, [1]); continue }
    if (b.t === 'hera' && m.tema === 'mata') { g.lineCap = 'round'; for (const [cor, l, d] of [['#2a5f3c', .3, 0], ['#4d9a56', .14, -.05]]) { g.strokeStyle = cor; g.lineWidth = s * l; g.beginPath(); g.moveTo(x + w * .5 + d * s, y + s * .3); g.bezierCurveTo(x + w * .9 + d * s, y * .7, x + d * s, y * .35, x + w * .6 + d * s, -s); g.stroke() } }   // cipó preso na copa
    // madeira ou terra
    sombra(() => { g.fillStyle = b.terra ? T.terra[0] : '#8f5b36'; g.beginPath(); g.roundRect(x, y, w, h, b.terra ? s * .1 : s * .18); g.fill() })
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
    if (b.terra && T.tijolo) {
      for (let v = y, n = 0; v < y + h; v += s * .5, n++) for (let u = x - (n % 2) * s * .5; u < x + w; u += s) { g.fillStyle = T.terra[1 + Math.floor(r() * 2)]; if (r() > .35) { g.beginPath(); g.roundRect(u + s * .05, v + s * .05, s * .9, s * .4, s * .06); g.fill() } }
      if (w < 9 * s) for (let u = x + s * 1.1; u < x + w - s; u += s * 1.9) for (let v = y + s * 1.3; v < y + h; v += s * 2.2) { g.fillStyle = '#5b2f2c'; g.beginPath(); g.roundRect(u - s * .08, v - s * .08, s * 1.06, s * 1.36, s * .1); g.fill(); g.fillStyle = r() > .5 ? '#ffd98a' : '#7fa3b5'; g.beginPath(); g.roundRect(u, v, s * .9, s * 1.2, s * .06); g.fill(); g.fillStyle = '#5b2f2c'; g.fillRect(u + s * .41, v, s * .08, s * 1.2); g.fillRect(u, v + s * .55, s * .9, s * .08) }
    } else if (b.terra) {
      for (let i = 0; i < w * h / (s * s) * .5; i++) { g.fillStyle = r() > .5 ? T.terra[1] : T.terra[2]; const q = s * (.06 + r() * .16); g.beginPath(); g.ellipse(x + r() * w, y + s * .7 + r() * h, q * 1.5, q, r(), 0, 7); g.fill() }
      if (b.y + b.h > 3 || b.y > 0) for (const lado of [0, 1]) { g.fillStyle = '#8f5b36'; g.fillRect(lado ? x + w - s * .38 : x, y, s * .38, h); g.fillStyle = '#6b3f24'; for (let u = y; u < y + h; u += s * .55) g.fillRect(lado ? x + w - s * .38 : x + s * .1, u, s * .28, s * .1) }
    } else {
      for (let u = x; u < x + w; u += s * .42) { g.strokeStyle = r() > .5 ? '#70431f' : '#a87046'; g.lineWidth = s * (.05 + r() * .07); g.beginPath(); g.moveTo(u, y); for (let v = y; v < y + h + s; v += s) g.quadraticCurveTo(u + (r() - .5) * s * .5, v + s * .5, u + (r() - .5) * s * .14, v + s); g.stroke() }
      for (let i = 0; i < h / s / 4; i++) { const u = x + w * (.3 + r() * .4), v = y + h * (.15 + .7 * r()); for (const [q, k] of [[.42, '#70431f'], [.28, '#9a6238'], [.12, '#5a3317']]) { g.fillStyle = k; g.beginPath(); g.ellipse(u, v, s * q * .7, s * q, 0, 0, 7); g.fill() } }
      g.fillStyle = 'rgba(40,18,6,.18)'; g.fillRect(x + w * .82, y, w, h)
    }
    g.restore()
    if (b.t === 'hera') heras(g, x, y, h, s, r, [1], 0, w)
    else if (b.terra && T.tijolo) telha(g, x, y, w, s, T.grama)
    else if (b.terra) grama(g, x, y, w, s, r, T.grama, T.neve); else topo(g, x, y, w, s, r, T.grama)
  }
  if (noite) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(18,28,70,.45)'; g.fillRect(0, 0, c.width, c.height) }
  return c
}
function heras(g, x, y, h, s, r, lados, _ = 0, w = 0) {
  const folha = (u, v) => { const q = s * (.2 + r() * .15); g.fillStyle = ['#3f8f4a', '#2f7a41', '#5cab57'][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(u, v, q, q * .72, r() * 3, 0, 7); g.fill() }
  const faixas = w ? [[x, x + w * .5], [x + w * .5, x + w]] : lados.map(l => l > 0 ? [x - s * .15, x + s * .4] : [x - s * .4, x + s * .15])
  for (const [a, b] of faixas) for (let v = 0; v < h; v += s * .17) { folha(a + (b - a) * r(), y + v); folha(a + (b - a) * r(), y + v) }
}
function grama(g, x, y, w, s, r, [clara, media, escura], neve) {
  g.fillStyle = media; g.beginPath(); g.moveTo(x - s * .1, y + s * .1); for (let u = x; u < x + w; u += s * .5) g.quadraticCurveTo(u + s * .25, y + s * (.55 + r() * .3), Math.min(u + s * .5, x + w + s * .1), y + s * .3); g.lineTo(x + w + s * .1, y); g.lineTo(x - s * .1, y); g.fill()
  g.fillStyle = clara; g.beginPath(); g.roundRect(x - s * .12, y - s * .06, w + s * .24, s * .32, s * .16); g.fill()
  for (let i = 0; !neve && i < w / s * 1.1; i++) { const u = x + r() * w, q = r(); if (q > .86) { g.strokeStyle = escura; g.lineWidth = s * .05; g.beginPath(); g.moveTo(u, y); g.lineTo(u, y - s * .3); g.stroke(); g.fillStyle = q > .93 ? '#fff6e0' : '#ef5a40'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(u + Math.cos(k * 1.257) * s * .08, y - s * .34 + Math.sin(k * 1.257) * s * .08, s * .06, 0, 7); g.fill() } g.fillStyle = '#ffce2e'; g.beginPath(); g.arc(u, y - s * .34, s * .05, 0, 7); g.fill() }
    else { g.fillStyle = q > .4 ? clara : media; g.beginPath(); g.moveTo(u - s * .07, y + 1); g.lineTo(u + (r() - .5) * s * .2, y - s * (.15 + r() * .2)); g.lineTo(u + s * .07, y + 1); g.fill() } }
}
function telha(g, x, y, w, s, [clara, media, escura]) {
  g.fillStyle = escura; g.fillRect(x - s * .15, y, w + s * .3, s * .5)
  const n = Math.round((w + s * .3) / (s * .5)), l = (w + s * .3) / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? clara : media; g.beginPath(); g.roundRect(x - s * .15 + i * l, y - s * .03, l, s * .62, [s * .08, s * .08, l / 2, l / 2]); g.fill() }
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x - s * .15, y - s * .03, w + s * .3, s * .1)
}
function topo(g, x, y, w, s, r, cores) {
  g.fillStyle = '#c99561'; g.beginPath(); g.roundRect(x - s * .06, y - s * .05, w + s * .12, s * .34, s * .17); g.fill()
  for (let i = 0; i < w / s * 2; i++) { g.fillStyle = cores[i % 2]; g.beginPath(); g.ellipse(x + r() * w, y + s * .24, s * .22, s * .14, 0, 0, 7); g.fill() }
}
export function pintaToca(g, x, y, s, perto, tema) {
  g.save(); g.translate(x, y); g.scale(s, s)
  g.fillStyle = '#6b3f24'; g.beginPath(); g.moveTo(-1.15, .05); g.bezierCurveTo(-1.2, -1.9, -.7, -2.1, 0, -2.1); g.bezierCurveTo(.7, -2.1, 1.2, -1.9, 1.15, .05); g.fill()
  g.fillStyle = '#8f5b36'; g.beginPath(); g.moveTo(-.98, .05); g.bezierCurveTo(-1, -1.75, -.6, -1.93, 0, -1.93); g.bezierCurveTo(.6, -1.93, 1, -1.75, .98, .05); g.fill()
  g.fillStyle = perto ? '#ffce2e' : '#2b160c'; g.beginPath(); g.ellipse(0, -.68, .62, .76, 0, 0, 7); g.fill()
  if (perto) { g.fillStyle = '#ffe79a'; g.beginPath(); g.ellipse(0, -.55, .4, .52, 0, 0, 7); g.fill() }
  g.fillStyle = TEMAS[tema].grama[0]; for (const [a, b, q] of [[-.8, -1.75, .3], [-.35, -2.05, .34], [.2, -2.1, .32], [.72, -1.82, .3]]) { g.beginPath(); g.ellipse(a, b, q, q * .6, 0, 0, 7); g.fill() }
  g.restore()
}
