// A historinha que explica o jogo: seis quadros animados, com os mesmos desenhos da partida.
// Abre sozinha na primeira vez e depois fica no botão "Como joga". Fecha se a partida começar.
import { cozinheiro, problema, bola, caixa } from './desenho.js'
const T = '#142b27', L = '#fbf7ec', MULTA = '#ffd23f', TOMATE = '#e5432d', VERDE = '#5cc27a'
const C = ['#7fe0c3', '#ff8fb1', '#8ed0ff', '#ff9a3d', '#b59cff']
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, noDedo = matchMedia('(hover:none)').matches
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v) }
const pula = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : 1 + Math.sin(v * Math.PI) * .25 * (1 - v) - (1 - v) ** 3) // cresce e passa um tico
const em = (g, x, y, k, f) => { g.save(); g.translate(x, y); g.scale(k, k); f(g); g.restore() }
const gente = (g, x, y, cor, o, k = 1.55) => em(g, x, y, k, () => cozinheiro(g, cor, o))
const coisa = (g, tipo, x, y, t, k = 1.4, o) => em(g, x, y, k, () => problema[tipo](g, t, o))
function letra(g, t, x, y, k, c = '#fff', borda = T) { g.font = `${k}px "Bagel Fat One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (borda) { g.lineWidth = k * .24; g.strokeStyle = borda; g.strokeText(t, x, y) } g.fillStyle = c; g.fillText(t, x, y) }
function sala(g, l, a, parede, rodape, piso, piso2) {
  g.fillStyle = parede; g.fillRect(-l, -a, l * 2, a * 2)
  g.fillStyle = piso; g.fillRect(-l, -.45, l * 2, a + .45)
  g.fillStyle = piso2; for (let j = 0; j < a + 1; j++) for (let i = -Math.ceil(l) - 1; i < l + 1; i++) if ((i + j) & 1) g.fillRect(i, -.45 + j, 1, 1)
  g.fillStyle = rodape; g.fillRect(-l, -.75, l * 2, .3); g.fillStyle = 'rgba(20,43,39,.16)'; g.fillRect(-l, -.45, l * 2, .16)
}
function fogao(g, x, y) { caixa(g, x - 1.1, y - .55, 2.2, 1.25, .14, '#26352f', .1); caixa(g, x - 1.1, y - .7, 2.2, .7, .14, '#4a5b56'); for (const d of [-.55, .55]) bola(g, x + d, y - .36, .34, '#1c2b27', .2); caixa(g, x - .8, y + .2, 1.6, .16, .05, '#4a5b56') }
function barra(g, v) { caixa(g, -2.3, -2.3, 4.6, .5, .25, T, .14); if (v > .02) caixa(g, -2.22, -2.22, 4.44 * lim(v, .08), .34, .17, VERDE) }
function multas(g, n, novo = 1) { for (let i = 0; i < 4; i++) em(g, -1.2 + i * .8, -2, i === n - 1 ? 1 + (1 - novo) * 1.6 : 1, () => caixa(g, -.24, -.32, .48, .64, .07, i < n ? MULTA : 'rgba(20,43,39,.35)', .1)) }

const QUADROS = [
  [$t('A cozinha está um caos'), $t('Tem rato, gordura e fogo no fogão. A equipe da Dona Cida precisa arrumar tudo.'), (g, t, l, a) => {
    sala(g, l, a, '#f4d9a0', '#d8513c', '#f1f1ea', '#cfdcd2')
    caixa(g, -2.1, -2.35, 4.2, .95, .18, TOMATE, .12); letra(g, $t('Dona Cida'), 0, -1.86, .62, L, null)
    fogao(g, -2.4, -.35); coisa(g, 'fogo', -2.9, -.62, t, 1.1)
    coisa(g, 'gordura', .2, 1.75, t, 1.3); coisa(g, 'lixo', 2.9, .15, t); coisa(g, 'louca', -3.1, 1.6, t, 1.3)
    const u = (t * .26) % 2, ida = u < 1, x = (ida ? u * 2 - 1 : 3 - u * 2) * 3.1, d = ida ? 1 : -1
    em(g, x, .95, 1, () => { g.scale(1.5 * d, 1.5); problema.rato(g, t, { anda: 1 }) })
    gente(g, x - d * 1.75, .75, C[0], { lado: d, anda: calmo ? 0 : t * 13, faz: 0 })
    gente(g, 1.7, .1, C[1], { lado: 1, feliz: false, pisca: Math.sin(t * 2) > .96 ? .1 : 1 })
    if (Math.sin(t * 3) > -.4) letra(g, '!', 1.7, -1.35, .7, MULTA)
  }],
  [$t('E tem gente disfarçada'), $t('A vigilância sanitária colocou alguém dela na equipe. De fora, todo mundo parece cozinheiro.'), (g, t, l, a) => {
    sala(g, l, a, '#8f86c4', '#5d549a', '#d9d6ea', '#cbc6e2')
    const c = calmo ? 1.9 : t % 4.2, vira = c > 1.2 && c < 3.4, x = .95
    g.fillStyle = `rgba(255,243,176,${vira ? .5 : .16})`; g.beginPath(); g.moveTo(x - .3, -a); g.lineTo(x + .3, -a); g.lineTo(x + 1.15, 1.35); g.lineTo(x - 1.15, 1.35); g.fill(); bola(g, x, 1.35, 1.15, g.fillStyle, .3)
    ;[-2.85, -.95, .95, 2.85].forEach((q, i) => gente(g, q, .6, C[i], { fiscal: i === 2 && vira, lado: vira ? (q < x ? 1 : -1) : i % 2 ? -1 : 1, pisca: Math.sin(t * 1.7 + i * 2) > .97 ? .1 : 1 }, 1.9))
    for (const m of [1.2, 3.4]) { const k = (c - m) / .45; if (k > 0 && k < 1) for (let i = 0; i < 9; i++) bola(g, x + Math.cos(i * .7) * (.4 + k), .3 + Math.sin(i * .7) * (.6 + k * .7), .42 * (1 - k), '#fff') }
    if (!vira) [-2.85, -.95, .95, 2.85].forEach((q, i) => letra(g, '?', q, -1.45 + Math.sin(t * 3 + i) * .08, .75, L))
  }],
  [$t('Se você é da cozinha'), $t('Arrume o que encontrar. Quando a barra verde encher, o restaurante se salva.'), (g, t, l, a) => {
    sala(g, l, a, '#79bfa5', '#4b8a6e', '#cfe6dc', '#bcdacd')
    const n = calmo ? 2 : Math.floor(t / 1.5) % 5, u = calmo ? .5 : (t / 1.5) % 1, xs = [-2.7, -.9, .9, 2.7], tipos = ['louca', 'podre', 'gordura', 'lixo']
    xs.forEach((x, i) => {
      if (i > n || (i === n && u < .8)) coisa(g, tipos[i], x, 1.45, t, 1.35)
      const passou = n + u - i - .8
      if (passou > 0 && passou < .7) { letra(g, '+1', x, .7 - passou * 1.6, .7, '#8ff0ab'); for (let k = 0; k < 8; k++) bola(g, x + Math.cos(k * .8) * passou * 1.6, 1.4 + Math.sin(k * .8) * passou * 1.1, .13 * (1 - passou / .7), [VERDE, MULTA, '#fff'][k % 3]) }
    })
    const alvo = xs[Math.min(3, n)], de = n ? xs[Math.min(3, n - 1)] : -4, x = de + (alvo - de) * suave(u / .3), chegou = u > .3
    gente(g, x, .35, C[0], n > 3 ? { feliz: true } : { lado: 1, anda: chegou || calmo ? 0 : t * 14, faz: chegou ? t : 0 }, 1.75)
    if (n > 3) for (let i = 0; i < 16; i++) bola(g, -3.6 + i * .48, -1.4 + ((t * 1.6 + i * .37) % 3), .08, [MULTA, '#fff', C[1], VERDE][i % 4])
    barra(g, (Math.min(4, n) + (n < 4 && u > .8 ? 1 : 0)) / 4)
  }],
  [$t('Se você é da vigilância'), $t('Fotografe a bagunça sem ninguém ver. Cada foto vira multa, e multas demais fecham o restaurante.'), (g, t, l, a) => {
    sala(g, l, a, '#e8b04a', '#b57d2c', '#ecdcc0', '#e0cda9')
    const c = calmo ? 3.4 : t % 4.8, foto = c > 2.7
    const x = 1.6 + suave((c - .7) / 1.3) * (l + 1 - 1.6)
    if (foto) coisa(g, 'multa', -.3, 1.2, t, 1.5 * pula((c - 2.7) / .35)); else coisa(g, 'podre', -.3, 1.2, t, 1.5)
    gente(g, -1.9, .55, C[1], { fiscal: true, lado: c < 1.7 ? (Math.sin(t * 5) > 0 ? 1 : -1) : 1, faz: c > 1.8 && !foto ? t : 0, feliz: foto }, 1.9)
    if (c < 4.2) gente(g, x, .35, C[2], { lado: c < .7 ? -1 : 1, anda: c > .7 && !calmo ? t * 13 : 0 }, 1.75)
    if (c > 1.8 && !foto) { g.strokeStyle = MULTA; g.lineWidth = .13; g.lineCap = 'round'; g.beginPath(); g.arc(-.3, 1.2, .95, -Math.PI / 2, -Math.PI / 2 + ((c - 1.8) / .9) * Math.PI * 2); g.stroke() }
    multas(g, foto ? 3 : 2, foto ? suave((c - 2.7) / .35) : 1)
    const f = (c - 2.7) / .3; if (f > 0 && f < 1 && !calmo) { g.fillStyle = `rgba(255,255,255,${.75 * (1 - f)})`; g.fillRect(-l, -a, l * 2, a * 2) }
  }],
  [$t('Achou uma multa no chão?'), $t('Chame todo mundo e votem em quem demitir. Se errarem, a pessoa vira rato e ainda sai mais uma multa.'), (g, t, l, a) => {
    sala(g, l, a, '#d8513c', '#a93121', '#f0cfae', '#e6c19b')
    const c = calmo ? 1.8 : t % 5.4, sai = c > 3, k = (c - 3) / .5
    const p = [-2.75, -.95, .95, 2.75]
    p.forEach((x, i) => {
      if (i === 2 && sai) return em(g, x + suave((c - 3.8) / 1.4) * (l + 1), .75, 1.7, () => problema.rato(g, t, { chapeu: C[i], anda: c > 3.8 ? 1 : 0 }))
      gente(g, x, .2, C[i], { lado: i < 2 ? 1 : -1, pisca: Math.sin(t * 1.9 + i * 2) > .97 ? .1 : 1 }, 1.75)
    })
    if (k > 0 && k < 1) for (let i = 0; i < 9; i++) bola(g, p[2] + Math.cos(i * .7) * (.3 + k), .3 + Math.sin(i * .7) * (.5 + k * .7), .45 * (1 - k), '#fff')
    caixa(g, -3.3, 1.3, 6.6, 1, .3, '#7a4327', .12); caixa(g, -3.3, 1.12, 6.6, .75, .3, '#b06a3e'); coisa(g, 'multa', 0, 1.42, t, .85)
    ;[0, 1, 3].forEach((i, n) => { const v = pula((c - .5 - n * .6) / .3); if (v && !sai) em(g, p[i], -1.5, v, () => { caixa(g, -.48, -.42, .96, .8, .26, L, .1); bola(g, 0, -.02, .23, C[2]) }) })
    if (sai && c < 5) letra(g, $t('Squic!'), p[2] + suave((c - 3.8) / 1.4) * (l + 1), -.35, .55, '#ffb3c4')
  }],
  [$t('Você só vê o que está perto'), noDedo ? $t('Os símbolos na borda do círculo mostram pra onde ir. Pra andar, arraste o dedo em qualquer lugar da tela.') : $t('Os símbolos na borda do círculo mostram pra onde ir. Pra andar, use as setas, WASD ou segure o clique.'), (g, t, l, a) => {
    g.fillStyle = '#0d1a18'; g.fillRect(-l, -a, l * 2, a * 2)
    const R = 2.05, u = calmo ? 0 : t * .8, x = Math.sin(u) * 1.5, d = Math.cos(u) > 0 ? 1 : -1
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); g.translate(-x, 0)
    sala(g, l + 2, a, '#f4efe0', '#b9b19c', '#f1f1ea', '#cfdcd2'); fogao(g, -1.6, -.4); coisa(g, 'gordura', 3.1, .9, t, 1.2); coisa(g, 'lixo', -3.2, 1, t, 1.2)
    gente(g, x, .45, C[0], { lado: d, anda: calmo ? 0 : t * 12 }, 1.5); g.restore()
    g.strokeStyle = 'rgba(251,247,236,.25)'; g.lineWidth = .06; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke()
    ;[['louca', -.45], ['pia', 2.6], ['rato', -2.45]].forEach(([q, b], i) => { const y = R + .12, k = 1 + (i ? 0 : Math.sin(t * 5) * .1); em(g, Math.cos(b) * y, Math.sin(b) * y, k, () => { bola(g, 0, 0, .5, T); bola(g, 0, 0, .43, i ? L : MULTA); g.scale(.6, .6); problema[q](g, 0) }) })
  }],
]

export function criarHistoria({ nota = () => {}, aoFechar = () => {} } = {}) {
  const cx = document.getElementById('historia'), cv = cx.querySelector('canvas'), g = cv.getContext('2d')
  const [volta, segue] = cx.querySelectorAll('.passos button'), pontos = cx.querySelector('.pontos'), h = cx.querySelector('h2'), p = cx.querySelector('p')
  let n = -1, desde = 0
  pontos.replaceChildren(...QUADROS.map(() => document.createElement('i')))
  function ir(k) {
    if (k >= QUADROS.length) return fechar()
    n = Math.max(0, k); desde = performance.now()
    h.textContent = QUADROS[n][0]; p.textContent = QUADROS[n][1]
    cx.querySelector('.fecha').hidden = n === QUADROS.length - 1
    volta.style.visibility = n ? '' : 'hidden'; segue.textContent = n === QUADROS.length - 1 ? $t('Entendi') : $t('Próximo')
    ;[...pontos.children].forEach((i, j) => (i.className = j <= n ? 'sim' : '')); pontos.setAttribute('aria-label', $t`Quadro ${n + 1} de ${QUADROS.length}`)
    nota([262, 294, 330, 349, 392, 523][n], .25)
    if (calmo) requestAnimationFrame(quadro)
  }
  function quadro() {
    if (n < 0) return
    const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(b.width * d), a = Math.round(b.height * d)
    if (cv.width !== w || cv.height !== a) { cv.width = w; cv.height = a }
    const px = Math.min(w / 8, a / 5)
    g.setTransform(px, 0, 0, px, w / 2, a / 2); if (px) QUADROS[n][2](g, calmo ? 1 : (performance.now() - desde) / 1000, w / 2 / px, a / 2 / px)
    requestAnimationFrame(quadro)
  }
  function abrir() { if (n >= 0) return; cx.hidden = false; ir(0); if (!calmo) requestAnimationFrame(quadro); segue.focus({ preventScroll: true }) }
  function fechar(viu = true) {
    if (n < 0) return
    n = -1; cx.hidden = true
    if (viu) { try { localStorage.setItem('interditado-historia', '1') } catch {} }
    aoFechar()
  }
  volta.onclick = () => ir(n - 1); segue.onclick = () => ir(n + 1); cv.onclick = () => ir(n + 1); cx.querySelector('.fecha').onclick = () => fechar()
  // com a história aberta, o teclado é dela
  addEventListener('keydown', (e) => {
    if (n < 0) return
    e.stopImmediatePropagation()
    if (e.code === 'Escape') fechar()
    else if (e.code === 'ArrowRight') ir(n + 1)
    else if (e.code === 'ArrowLeft') ir(n - 1)
  }, true)
  let nova = true; try { nova = !localStorage.getItem('interditado-historia') } catch {}
  return { abrir, fechar, nova, get aberta() { return n >= 0 } }
}
