// Os minijogos. Cada um é um desenho de 480x300 com começo, movimento e fim; abrir() cuida do resto.
// Cada um tem três versões (s.v3) e nunca sai a mesma duas vezes seguidas, pra ninguém fazer de olho fechado.
import { bola, caixa } from './desenho.js'
const T = '#142b27', L = '#fbf7ec', TOMATE = '#e5432d', MULTA = '#ffd23f', VERDE = '#3f9b57', W = 480, H = 300
const ale = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => Math.max(a, Math.min(b, v))
const risco = (g, c, l, ...p) => { g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke() }
const saiu = {}, varia = (k) => { let v; do v = (Math.random() * 3) | 0; while (v === saiu[k]); return (saiu[k] = v) }
const mistura = (l) => l.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1])
const COMIDA = {
  tomate(g, r) { bola(g, 0, 2, 27, T); bola(g, 0, 2, 23, r ? '#7d6b35' : TOMATE); g.fillStyle = r ? '#5f7d3a' : VERDE; for (let i = 0; i < 5; i++) { g.save(); g.translate(0, -17); g.rotate(i * 1.25); g.fillRect(-3, -1, 6, 13); g.restore() } },
  queijo(g, r) { g.lineJoin = 'round'; g.strokeStyle = T; g.lineWidth = 8; g.fillStyle = r ? '#a9a04e' : MULTA; g.beginPath(); g.moveTo(-27, 18); g.lineTo(-27, 0); g.lineTo(22, -20); g.lineTo(27, 18); g.closePath(); g.stroke(); g.fill(); bola(g, -8, 8, 5, r ? '#5f7d3a' : '#e0a92a'); bola(g, 12, 0, 6, r ? '#5f7d3a' : '#e0a92a') },
  peixe(g, r) { g.fillStyle = g.strokeStyle = T; g.lineWidth = 8; g.lineJoin = 'round'; const f = () => { g.beginPath(); g.moveTo(14, 0); g.lineTo(32, -14); g.lineTo(32, 14); g.closePath(); g.ellipse(-4, 0, 25, 15, 0, 0, 7) }; f(); g.stroke(); f(); g.fillStyle = r ? '#8c9a5b' : '#6fb1d6'; g.fill(); bola(g, -17, -4, 3.5, T); if (r) risco(g, T, 2.5, [-21, -8], [-13, 0]) },
  pao(g, r) { caixa(g, -28, -16, 56, 34, 15, r ? '#9b8a58' : '#d9924a', 8); for (const x of [-13, 0, 13]) risco(g, r ? '#6b7a3c' : '#f2c385', 4, [x - 3, -8], [x + 3, 6]) },
  ovo(g, r) { bola(g, 0, 0, 23, T, 28); bola(g, 0, 0, 19, r ? '#b9b98a' : '#fff', 24); if (r) risco(g, T, 2.5, [-14, -2], [-5, 5], [1, -4], [8, 4], [15, -3]) },
}
export const JOGOS = {
  gordura: {
    dica: $t('Esfregue até brilhar'),
    ini(s) {
      s.suja = document.createElement('canvas'); s.suja.width = W; s.suja.height = H; const g = s.suja.getContext('2d')
      s.pontos = []
      let manchas = Array.from({ length: 6 }, (_, i) => [100 + (i % 3) * 140 + ale(-25, 25), 95 + (i > 2) * 115 + ale(-15, 15), ale(42, 60)])
      const v = (s.v3 = varia('gordura'))
      if (v === 1) { // respingos: umas grandes e umas pequenas, em qualquer canto
        manchas = []; for (let k = 0; k < 400 && manchas.length < 8; k++) { const r = manchas.length < 3 ? ale(60, 72) : ale(26, 36), m = [ale(95, 385), ale(85, 215), r]; if (manchas.every(([x, y, q]) => Math.hypot(m[0] - x, m[1] - y) > (r + q) * .85)) manchas.push(m) }
      } else if (v === 2) { // rastro: uma trilha torta de um lado ao outro
        const a = ale(0, 7), k = ale(.55, .95), alto = ale(40, 65); manchas = Array.from({ length: 8 }, (_, i) => [85 + i * 44, 150 + Math.sin(a + i * k) * alto, ale(36, 44)])
      }
      for (const [k, c] of [[4, '#8f6a1f'], [0, '#c9973a']]) for (const [x, y, r] of manchas) { bola(g, x, y + k, r, c, r * .75); bola(g, x + r * .7, y + r * .4 + k, r * .35, c); bola(g, x - r * .75, y - r * .25 + k, r * .3, c) }
      for (const [x, y, r] of manchas) { bola(g, x - r * .2, y - r * .2, r * .35, '#e9c469', r * .14); for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (Math.hypot(i, j * 1.3) < 2.4) s.pontos.push({ x: x + i * r * .4, y: y + j * r * .32 }) }
      s.total = s.pontos.length; s.alvo = s.total * .97; s.limpo = 0; s.g = g; s.e = { x: Math.random() < .5 ? 420 : 60, y: 250 }
    },
    move(s, x, y) {
      const d = Math.hypot(x - s.e.x, y - s.e.y), n = Math.ceil(d / 14)
      s.g.globalCompositeOperation = 'destination-out'
      for (let i = 1; i <= n; i++) { const a = s.e.x + ((x - s.e.x) * i) / n, b = s.e.y + ((y - s.e.y) * i) / n; bola(s.g, a, b, 40, '#000', 32); s.pontos = s.pontos.filter((p) => Math.hypot(p.x - a, (p.y - b) * 1.2) > 36) }
      if (s.total - s.pontos.length > s.limpo) { s.limpo = s.total - s.pontos.length; s.po(x, y, 2, ['#fff', '#dff1f8'], 60); if (Math.random() < .3) s.som(500 + s.limpo * 3, .04, .02) }
      s.e = { x, y }; s.feito = s.limpo / s.alvo
    },
    baixo(s, x, y) { this.move(s, x, y) },
    desenha(g, s, t) {
      g.fillStyle = '#93a39e'; g.fillRect(0, 0, W, H); caixa(g, 24, 22, W - 48, H - 44, 26, '#dfe6e2', 6); caixa(g, 38, 36, W - 76, H - 72, 18, '#eef3f0')
      g.globalAlpha = .7; for (let i = 0; i < 4; i++) risco(g, '#fff', 7, [90 + i * 95, 60], [60 + i * 95, 110]); g.globalAlpha = 1
      g.drawImage(s.suja, 0, 0)
      g.save(); g.translate(s.e.x, s.e.y); g.rotate(Math.sin(t * 9) * .08); caixa(g, -40, -26, 80, 52, 13, MULTA, 9); caixa(g, -40, -26, 80, 17, 10, VERDE); for (const [x, y] of [[-20, 5], [6, 12], [24, 1], [-5, -1]]) bola(g, x, y, 4, '#e0a92a'); g.restore()
    },
  },
  podre: {
    dica: $t('Toque só no que estragou'),
    ini(s) {
      const v = (s.v3 = varia('podre')); s.lado = v === 1 || (v === 2 && Math.random() < .5) ? -1 : 1; s.trava = v === 2; s.rel = 0 // indo, voltando, ou aos trancos
      s.prox = 104; s.n = 0; s.seq = []; s.l = mistura([1, 0, Math.random() < .5 ? 1 : 0]).map((r, i) => ({ x: s.lado > 0 ? 280 - i * 104 : 200 + i * 104, t: Object.keys(COMIDA)[(Math.random() * 5) | 0], r, y: 0, vy: 0 }))
    },
    passo(s, dt) {
      s.rel += dt; const v = (105 + s.n * 14) * (s.trava ? (s.rel % 1.5 < .85 ? 1.75 : 0) : 1); s.rola = ((s.rola || 0) + v * s.lado * dt + 40) % 40
      if ((s.prox -= v * dt) <= 0) { if (!s.seq.length) s.seq = [1, 0, 1, 0, 0].map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]); s.prox = 104; s.l.push({ x: s.lado > 0 ? -40 : W + 40, t: Object.keys(COMIDA)[(Math.random() * 5) | 0], r: s.seq.pop(), y: 0, vy: 0 }) }
      for (const i of s.l) { if (i.voa) { i.vy += 1100 * dt; i.y += i.vy * dt; i.x += i.vx * dt; i.a = (i.a || 0) + dt * 9 } else i.x += v * s.lado * dt; if (i.treme > 0) i.treme -= dt }
      s.l = s.l.filter((i) => i.x < W + 60 && i.x > -60 && i.y < 260)
    },
    baixo(s, x, y) {
      const i = s.l.filter((i) => !i.voa).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]
      if (!i || Math.abs(i.x - x) > 50 || Math.abs(y - 150) > 75) return
      if (i.r) { i.voa = 1; i.vy = -460; i.vx = ale(-60, 60); s.n++; s.feito = s.n / 5; s.po(i.x, 140, 12, ['#94a84a', '#5f7d3a'], 160); s.som(500 + s.n * 90, .1, .05) }
      else { i.treme = .35; s.n = Math.max(0, s.n - 1); s.feito = s.n / 5; s.erro($t('Esse tava bom!')) }
    },
    desenha(g, s, t) {
      g.fillStyle = '#ecdcc0'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(122,70,38,.1)'; for (let i = 0; i < 6; i++) g.fillRect(0, i * 50, W, 25)
      caixa(g, -20, 176, W + 40, 66, 12, '#26352f'); caixa(g, -20, 166, W + 40, 44, 8, '#4a5b56'); g.fillStyle = '#5f726c'; for (let i = -1; i < 13; i++) g.fillRect(i * 40 + s.rola, 166, 14, 44)
      for (let i = 0; i < 9; i++) { bola(g, 30 + i * 54, 226, 10, '#8f9d99'); bola(g, 30 + i * 54, 226, 4, T) }
      for (const i of s.l) {
        g.save(); g.translate(i.x + (i.treme > 0 ? Math.sin(t * 70) * 5 : 0), 146 + i.y); g.rotate(i.a || 0); if (!i.voa) bola(g, 0, 32, 30, 'rgba(20,43,39,.3)', 8); g.scale(1.25, 1.25); COMIDA[i.t](g, i.r)
        if (i.r) { bola(g, -8, 6, 6, '#5f7d3a'); bola(g, 9, -5, 5, '#5f7d3a'); bola(g, -8, 6, 2.5, '#b8cc7a'); for (let k = 0; k < 2; k++) { const a = t * 6 + k * 3 + i.x * .02; bola(g, Math.cos(a) * 30, -32 + Math.sin(a * 1.4) * 8, 3, T) } g.globalAlpha = .6; for (const x of [-10, 10]) risco(g, '#94a84a', 3.5, [x, -34], [x + 5 * Math.sin(t * 5), -42], [x - 4 * Math.sin(t * 5), -50]) }
        g.restore()
      }
    },
  },
  pia: {
    dica: $t('Aperte quando passar no verde'), tecla: true,
    ini(s) { s.v3 = varia('pia'); s.max = s.v3 === 2 ? 4 : 3; s.n = 0; s.p = 0; s.agua = 1; s.emb = 0; s.fase = ale(0, 7); this.novas(s) }, // verde parado, verde que escorrega, ou dois verdes menores
    novas(s) { s.base = s.v3 === 2 ? [ale(.12, .4), ale(.6, .88)] : [ale(.2, .8)]; s.zonas = [...s.base] },
    passo(s, dt) { s.p += dt * (1.5 + s.n * .55); s.emb = Math.max(0, s.emb - dt * 3.2); s.fase += dt; if (s.v3 === 1) s.zonas = s.base.map((z) => lim(.5 + (z - .5) * .5 + Math.sin(s.fase * 1.5) * .22, .12, .88)); const a = 1 - s.n / s.max; s.agua += (a - s.agua) * dt * 5 },
    pos: (s) => .5 - Math.cos(s.p) * .5, larg: (s) => (s.v3 === 2 ? .085 - s.n * .01 : .13 - s.n * .025),
    baixo(s) {
      if (s.emb > .35) return
      s.emb = 1
      if (s.zonas.some((z) => Math.abs(this.pos(s) - z) < this.larg(s))) { s.n++; s.feito = s.n / s.max; s.po(240, 165, 22, ['#8cc3dc', '#dff1f8'], 240); s.som(300 + s.n * 130, .15, .07); this.novas(s) } else s.erro($t('Quase!'))
    },
    desenha(g, s, t) {
      g.fillStyle = '#cfe6dc'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) g.fillRect(i * 60, 0, 4, 190); for (let i = 0; i < 4; i++) g.fillRect(0, i * 60, W, 4)
      caixa(g, 90, 92, 300, 122, 34, '#dfe6e2', 8); g.save(); g.beginPath(); g.roundRect(106, 104, 268, 98, 26); g.fillStyle = '#93a39e'; g.fill(); g.clip()
      const y = 200 - s.agua * 82; g.fillStyle = '#6aa7a0'; g.beginPath(); g.moveTo(100, 210); for (let x = 100; x <= 380; x += 14) g.lineTo(x, y + Math.sin(x * .05 + t * 4) * 4); g.lineTo(380, 210); g.fill(); for (let i = 0; i < 5; i++) bola(g, 140 + i * 50, y + 14 + Math.sin(t * 2 + i) * 5, 6, 'rgba(255,255,255,.35)'); bola(g, 240, 200, 26, T, 7); g.restore()
      const e = Math.sin(s.emb * Math.PI) * 32, b = 150 + e; risco(g, T, 21, [240, b - 120], [240, b]); risco(g, '#c98b55', 12, [240, b - 120], [240, b]); g.fillStyle = T; g.beginPath(); g.ellipse(240, b + 26, 47, 42 - e * .4, 0, Math.PI, 0); g.fill(); g.fillStyle = TOMATE; g.beginPath(); g.ellipse(240, b + 22, 39, 34 - e * .4, 0, Math.PI, 0); g.fill()
      caixa(g, 50, 242, 380, 34, 17, L, 7); const X = (p) => 67 + p * 346, z = this.larg(s) * 346; for (const q of s.zonas) caixa(g, X(q) - z, 245, z * 2, 28, 12, VERDE); const p = X(this.pos(s)); caixa(g, p - 7, 233, 14, 52, 7, TOMATE, 6)
    },
  },
  frio: {
    dica: $t('Segure pra subir, solte pra descer. Fique no azul'), tecla: true,
    ini(s) { s.v3 = varia('frio'); s.v = 0; s.y = Math.random() < .5 ? .15 : .9; s.f = 0; s.z = .5; s.segura = false; s.a = ale(0, 7); s.b = ale(0, 7); s.troca = 0; s.alvo = .5 },
    passo(s, dt, t) { s.v += (s.segura ? 2.1 : -1.9) * dt; s.v *= 1 - 1.2 * dt; s.y += s.v * dt; if (s.y < 0) { s.y = 0; s.v = 0 } if (s.y > 1) { s.y = 1; s.v = 0 } if (s.v3 === 0) s.z = .52 + Math.sin(t * .9 + s.a) * .24 // sobe e desce
      else if (s.v3 === 1) { if ((s.troca -= dt) <= 0) { s.troca = ale(1.5, 2.2); s.alvo = mistura([.24, .5, .76].filter((v) => v !== s.alvo))[0] } s.z += (s.alvo - s.z) * dt * 3.5 } // muda de andar
      else s.z = .5 + Math.sin(t * 1.25 + s.a) * .15 + Math.sin(t * .55 + s.b) * .15 // sem ritmo certo
       s.dentro = Math.abs(s.y - s.z) < .16; s.f = lim(s.f + (s.dentro ? dt / 2.3 : -dt / 5), 0, 1); s.feito = s.f; if (s.dentro && Math.random() < dt * 14) s.po(ale(250, 410), ale(60, 230), 1, ['#fff', '#a9dcf5'], 40) },
    baixo(s) { s.segura = true }, cima(s) { s.segura = false },
    desenha(g, s, t) {
      const q = 1 - s.f; g.fillStyle = `rgb(${213 + q * 26},${231 - q * 20},${238 - q * 52})`; g.fillRect(0, 0, W, H)
      caixa(g, 232, 26, 196, 248, 20, '#fff', 9); caixa(g, 248, 42, 164, 216, 10, `rgb(${190 + q * 50},${226 - q * 20},${244 - q * 74})`)
      for (const y of [112, 184]) { g.fillStyle = '#fff'; g.fillRect(248, y, 164, 7) }
      const c = [['tomate', 285, 88], ['queijo', 345, 90], ['peixe', 300, 162], ['ovo', 365, 156], ['pao', 292, 234], ['tomate', 360, 232]]
      for (const [n, x, y] of c) { g.save(); g.translate(x + (s.f < .5 ? Math.sin(t * 20 + x) * q * 2 : 0), y); g.scale(.8, .8); COMIDA[n](g, 0); g.restore(); if (s.f > .35) { g.globalAlpha = (s.f - .35) * .8; bola(g, x, y - 12, 22, '#fff', 10); g.globalAlpha = 1 } }
      caixa(g, 86, 26, 60, 248, 30, L, 9); const Y = (v) => 246 - v * 192; caixa(g, 92, Y(s.z + .16), 48, .32 * 192, 16, s.dentro ? '#4ab0e0' : '#9fd3ec')
      const y = Y(s.y); caixa(g, 72, y - 12, 88, 24, 12, s.dentro ? VERDE : TOMATE, 7); bola(g, 116, y, 5, '#fff')
      g.fillStyle = T; g.font = '700 17px Onest'; g.textAlign = 'center'; g.fillText($t('quente'), 116, 293); g.fillText($t('frio'), 116, 18)
    },
  },
  louca: {
    dica: $t('Solte o prato em cima da pilha'), tecla: true,
    ini(s) { s.v3 = varia('louca'); s.lado = Math.random() < .5 ? 1 : -1; s.n = 0; s.t = ale(0, 7); s.pilha = [s.v3 === 2 ? 240 : ale(185, 295)]; s.max = s.v3 === 2 ? 4 : 5; s.mao = ale(205, 275); s.rel = ale(0, 7); s.cai = null; if (s.v3 === 2) s.dica = $t('O carrinho anda: solte o prato um pouco antes') }, // a mão vai e volta, a mão passa num sentido só, ou quem anda é a pilha
    passo(s, dt) {
      s.t += dt * (2 + s.n * .4); s.rel += dt * (1.35 + s.n * .12)
      if (!s.cai) return
      s.cai.v += 1500 * dt; s.cai.y += s.cai.v * dt; const topo = 232 - s.pilha.length * 19
      if (!s.cai.erro && s.cai.y >= topo) {
        const d = s.cai.x - this.anda(s) - s.pilha.at(-1)
        if (Math.abs(d) < 52) { s.pilha.push(s.cai.x - this.anda(s)); s.n++; s.feito = s.n / s.max; s.som(420 + s.n * 80, .08, .06); if (Math.abs(d) < 9) { s.po(s.cai.x, topo, 14, [MULTA, '#fff'], 180); s.diz($t('Perfeito!')) } s.cai = null; s.bate = 1 }
        else s.cai.erro = 1
      }
      if (s.cai?.y > 262) { s.po(s.cai.x, 262, 16, ['#fff', '#dfe3da'], 200); s.erro($t('Quebrou!')); s.cai = null }
    },
    anda: (s) => (s.v3 === 2 ? Math.sin(s.rel) * 85 : 0),
    x: (s) => (s.v3 === 2 ? s.mao : s.v3 === 1 ? 240 + s.lado * (((s.t * 120) % 440) - 220) : 240 + Math.sin(s.t) * 165),
    baixo(s) { if (!s.cai && s.n < s.max) s.cai = { x: this.x(s), y: 58, v: 0 } },
    desenha(g, s, t) {
      const prato = (x, y) => { bola(g, x, y, 62, T, 16); bola(g, x, y - 1, 57, '#fff', 12); bola(g, x, y, 36, '#dfe3da', 6); g.strokeStyle = TOMATE; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y - 1, 50, 9.5, 0, 0, 7); g.stroke() }
      g.fillStyle = '#d8513c'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 12; i++) g.fillRect(i * 80, 0, 40, H)
      caixa(g, -10, 250, W + 20, 70, 0, '#7a4327'); caixa(g, -10, 242, W + 20, 20, 0, '#b06a3e')
      const o = this.anda(s); if (s.v3 === 2) { caixa(g, 240 + o - 78, 246, 156, 16, 8, '#93a39e', 7); for (const k of [-52, 52]) { bola(g, 240 + o + k, 270, 11, T); bola(g, 240 + o + k, 270, 4, '#93a39e') } }
      s.bate = Math.max(0, (s.bate || 0) - .04); s.pilha.forEach((x, i) => prato(x + o + Math.sin(t * 22) * s.bate * i, 236 - i * 19))
      if (!s.cai && s.n < s.max) { const x = this.x(s); g.setLineDash([5, 9]); risco(g, 'rgba(255,255,255,.5)', 3, [x, 80], [x, 222 - s.pilha.length * 19]); g.setLineDash([]); prato(x, 58); risco(g, T, 17, [x, -10], [x, 34]); risco(g, '#fff', 9, [x, -10], [x, 34]); caixa(g, x - 26, 28, 52, 20, 10, '#f3c9a5', 7) }
      if (s.cai) { g.save(); g.translate(s.cai.x, s.cai.y); if (s.cai.erro) g.rotate(s.cai.y * .012); prato(0, 0); g.restore() }
    },
  },
  luz: {
    dica: $t('Suba todas as chaves. Algumas caem de novo!'),
    ini(s) { // chaves teimosas, na ordem dos números, ou igual às setas
      s.v3 = varia('luz'); s.c = Array(6).fill(0); s.quer = Array(6).fill(1); s.teimosas = 0; s.volta = []
      if (s.v3 === 0) s.teimosas = 3
      if (s.v3 === 1) { s.ordem = mistura([1, 2, 3, 4, 5, 6]); s.dica = $t('Suba na ordem dos números') }
      if (s.v3 === 2) { s.quer = mistura([1, 1, 1, 0, 0, Math.random() < .5 ? 1 : 0]); const errada = mistura([1, 1, 1, 1, 1, 0]); s.c = s.quer.map((q, i) => (errada[i] ? 1 - q : q)); s.dica = $t('Deixe cada chave do lado que a seta manda') }
      s.p = [...s.c]; this.conta(s)
    },
    certa: (s, i) => s.c[i] === s.quer[i],
    conta(s) { s.feito = s.c.filter((_, i) => this.certa(s, i)).length / 6 },
    passo(s, dt) { s.volta = s.volta.filter((v) => { if ((v.t -= dt) > 0) return true; if (s.c[v.i] && s.c.some((c) => !c)) { s.c[v.i] = 0; s.po(70 + v.i * 68, 170, 10, [MULTA, '#fff'], 180); s.som(140, .15, .07); this.conta(s) } }); s.c.forEach((c, i) => (s.p[i] += (c - s.p[i]) * dt * 18)) },
    baixo(s, x, y) {
      const i = Math.round((x - 70) / 68); if (i < 0 || i > 5 || y < 70 || (s.v3 !== 2 && s.c[i])) return
      const n = s.c.reduce((a, b) => a + b)
      if (s.v3 === 1 && s.ordem[i] !== n + 1) { if (n) s.c[s.ordem.indexOf(n)] = 0; this.conta(s); return s.erro($t`Agora é a ${Math.max(1, n)}!`) }
      s.c[i] = 1 - s.c[i]; s.som(350 + i * 60, .07, .06); this.conta(s)
      if (s.teimosas && Math.random() < .6) { s.teimosas--; s.volta.push({ i, t: ale(.5, .9) }) }
    },
    desenha(g, s) {
      const q = s.feito; g.fillStyle = `rgb(${20 + q * 197},${43 + q * 171},${39 + q * 195})`; g.fillRect(0, 0, W, H)
      caixa(g, 20, 66, 440, 214, 18, '#93a39e', 9); caixa(g, 32, 78, 416, 190, 10, '#c9d2ce')
      for (let i = 0; i < 6; i++) { const x = 70 + i * 68; bola(g, x, 42, 13, T); bola(g, x, 42, 9, this.certa(s, i) ? MULTA : '#5f6d69'); if (this.certa(s, i)) { g.globalAlpha = .3; bola(g, x, 42, 22, MULTA); g.globalAlpha = 1 } caixa(g, x - 25, 98, 50, 150, 14, T); const y = 188 - s.p[i] * 78; caixa(g, x - 19, y, 38, 54, 9, s.c[i] ? VERDE : TOMATE); g.fillStyle = 'rgba(255,255,255,.35)'; if (s.v3 === 1) { g.fillStyle = '#fff'; g.font = '30px "Bagel Fat One"'; g.textAlign = 'center'; g.fillText(s.ordem[i], x, y + 37); g.textAlign = 'left' } else for (let k = 0; k < 3; k++) g.fillRect(x - 11, y + 16 + k * 9, 22, 4)
        if (s.v3 === 2) { const k = s.quer[i] ? -1 : 1; risco(g, this.certa(s, i) ? 'rgba(255,255,255,.35)' : MULTA, 6, [x - 9, 173 - k * 5 + (s.c[i] ? 38 : -38)], [x, 173 + k * 5 + (s.c[i] ? 38 : -38)], [x + 9, 173 - k * 5 + (s.c[i] ? 38 : -38)]) } }
    },
  },
}
export function abrir(tipo, c, { pronto, som, aviso, progresso }) {
  const j = JOGOS[tipo], g = c.getContext('2d'), po = [], frases = []
  let fim = 0, vivo = true, antes = performance.now(), treme = 0
  const s = { feito: 0, som, po(x, y, n, cores, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, r = ale(.3, 1) * v; po.push({ x, y, vx: Math.cos(a) * r, vy: Math.sin(a) * r - v * .4, t: 0, d: ale(.35, .8), c: cores[i % cores.length], r: ale(3, 8) }) } }, diz(t) { frases.push({ t, i: 0 }) }, erro(t) { som(130, .2, .06); treme = .25; this.diz(t) } }
  j.ini(s); aviso(s.dica || j.dica)
  const ponto = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H] }
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); if (!fim) j.baixo(s, ...ponto(e)) }
  c.onpointermove = (e) => { if (!fim) j.move?.(s, ...ponto(e)) }
  c.onpointerup = c.onpointercancel = () => j.cima?.(s)
  const quadro = (agora) => {
    if (!vivo) return
    requestAnimationFrame(quadro)
    const dt = lim((agora - antes) / 1000, 0, .04), t = agora / 1000; antes = agora
    if (!fim) { j.passo?.(s, dt, t); if (s.feito >= 1) { fim = agora; s.po(240, 150, 50, [MULTA, VERDE, '#fff', TOMATE], 420); s.diz($t('Boa!')); som(660, .12, .06); som(880, .2, .06, .1) } }
    progresso(Math.min(1, s.feito))
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d); if (w && c.width !== w) { c.width = w; c.height = Math.round((w * H) / W) }
    g.setTransform(c.width / W, 0, 0, c.width / W, 0, 0); treme = Math.max(0, treme - dt); if (treme) g.translate(Math.sin(t * 80) * treme * 28, 0)
    g.textAlign = 'left'; j.desenha(g, s, t)
    for (let i = po.length; i--;) { const p = po[i]; p.t += dt; if (p.t > p.d) { po.splice(i, 1); continue } p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; bola(g, p.x, p.y, p.r * (1 - p.t / p.d), p.c) }
    for (let i = frases.length; i--;) { const f = frases[i]; f.i += dt; if (f.i > .8) { frases.splice(i, 1); continue } const e = Math.min(1, f.i * 9); g.save(); g.translate(240, 120 - f.i * 34); g.scale(e, e); g.font = '46px "Bagel Fat One"'; g.textAlign = 'center'; g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = T; g.strokeText(f.t, 0, 0); g.fillStyle = '#fff'; g.fillText(f.t, 0, 0); g.restore() }
    if (fim && agora - fim > 520) { vivo = false; pronto() }
  }
  requestAnimationFrame(quadro)
  return { estado: s, tecla: (sim) => { if (!j.tecla || fim) return false; sim ? j.baixo(s, 240, 150) : j.cima?.(s); return true }, fechar() { vivo = false; c.onpointerdown = c.onpointermove = c.onpointerup = c.onpointercancel = null } }
}
