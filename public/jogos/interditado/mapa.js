// O restaurante, em casas de 1x1. 0 = chão, 1 = parede (tapa a visão), 2 = móvel (só atrapalha o caminho), 3 = porta trancada (tapa a visão).
export const W = 37, H = 25
export const SALAS = [
  { nome: 'Câmara fria', onde: $t('na câmara fria'), r: [1, 1, 7, 6], piso: '#d5e7ee' },
  { nome: 'Despensa', onde: $t('na despensa'), r: [9, 1, 8, 6], piso: '#ecdcc0' },
  { nome: 'Escritório', onde: $t('no escritório'), r: [18, 1, 7, 6], piso: '#d9d6ea' },
  { nome: 'Beco', onde: $t('no beco'), r: [26, 1, 10, 6], piso: '#c9cdc8' },
  { nome: 'Lavagem', onde: $t('na lavagem'), r: [1, 8, 7, 8], piso: '#cfe6dc' },
  { nome: 'Cozinha', onde: $t('na cozinha'), r: [9, 8, 16, 8], piso: '#f1f1ea' },
  { nome: 'Banheiro', onde: $t('no banheiro'), r: [26, 8, 10, 6], piso: '#d3e3f0' },
  { nome: 'Salão', onde: $t('no salão'), r: [1, 17, 24, 7], piso: '#f0cfae' },
  { nome: 'Vestiário', onde: $t('no vestiário'), r: [26, 15, 10, 9], piso: '#efd6d2' },
]
export const PORTAS = [[8, 3, 1, 2], [17, 3, 1, 2], [25, 3, 1, 2], [4, 7, 2, 1], [12, 7, 2, 1], [20, 7, 2, 1], [30, 7, 2, 1], [8, 11, 1, 2], [25, 10, 1, 2], [30, 14, 2, 1], [4, 16, 2, 1], [14, 16, 2, 1], [21, 16, 2, 1], [25, 19, 1, 2]]
export const MOVEIS = [
  ['prateleira', 1, 1, 5, 1], ['caixa', 3, 3, 2, 1],
  ['prateleira', 10, 1, 6, 1], ['caixa', 10, 4, 2, 1], ['caixa', 14, 4, 1, 1],
  ['bancada', 20, 3, 3, 1],
  ['lixeira', 28, 1, 2, 1], ['lixeira', 32, 1, 2, 1],
  ['pia', 1, 9, 1, 5], ['bancada', 4, 11, 1, 2],
  ['fogao', 12, 10, 4, 1], ['bancada', 18, 10, 4, 1], ['bancada', 12, 13, 4, 1], ['fogao', 18, 13, 4, 1],
  ['bancada', 33, 8, 1, 3], ['pia', 27, 13, 3, 1],
  ['mesa', 3, 19, 1, 1], ['mesa', 7, 19, 1, 1], ['mesa', 19, 19, 1, 1], ['mesa', 22, 19, 1, 1], ['mesa', 3, 22, 1, 1], ['mesa', 7, 22, 1, 1], ['mesa', 19, 22, 1, 1], ['mesa', 22, 22, 1, 1],
  ['sineta', 14, 20, 1, 1],
  ['prateleira', 35, 17, 1, 5], ['bancada', 29, 19, 4, 1],
  ['lixeira', 7, 8, 1, 1], ['lixeira', 24, 23, 1, 1],
  ['planta', 1, 17, 1, 1], ['planta', 24, 17, 1, 1], ['planta', 35, 23, 1, 1],
]
const g = new Uint8Array(W * H).fill(1)
const pinta = ([x, y, w, h], v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j * W + i] = v }
SALAS.forEach((s) => pinta(s.r, 0))
PORTAS.forEach((p) => pinta(p, 0))
MOVEIS.forEach(([, ...r]) => pinta(r, 2))
export const cel = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 1 : g[(y | 0) * W + (x | 0)])
export const salaEm = (x, y) => SALAS.find(({ r: [a, b, w, h] }) => x >= a && x < a + w && y >= b && y < b + h)

export const SINETA = { x: 14.5, y: 20.5 }
// faz: o que aparece no cartão da pessoa. perto: a dica quando ela já chegou no lugar.
export const TIPOS = {
  rato: { nome: $t('Rato'), faz: $t('Pegue o rato'), perto: $t('Corre atrás e encosta nele!') },
  lixo: { nome: $t('Lixo'), faz: $t('Tire o lixo'), perto: $t('Passa por cima pra pegar') },
  gordura: { bt: $t('Limpar'), nome: $t('Gordura'), faz: $t('Limpe a gordura'), perto: $t('Cuidado que escorrega') },
  podre: { bt: $t('Separar'), nome: $t('Comida estragada'), faz: $t('Separe a comida estragada'), perto: '' },
  pia: { bt: $t('Desentupir'), nome: $t('Pia entupida'), faz: $t('Desentupa a pia'), perto: '' },
  frio: { bt: $t('Consertar'), nome: $t('Geladeira quente'), faz: $t('Conserte a geladeira'), perto: '' },
  louca: { bt: $t('Empilhar'), nome: $t('Louça espalhada'), faz: $t('Empilhe a louça'), perto: '' },
  fogo: { nome: $t('Fogo'), faz: $t('Apague o fogo!'), perto: $t('Precisa de duas pessoas!') },
  luz: { bt: $t('Religar'), nome: $t('Luz'), faz: $t('Religue a luz!'), perto: '' },
}
export const MAO = ['gordura', 'podre', 'pia', 'frio', 'louca', 'luz'] // estes abrem um minijogo; os outros se resolvem andando
export const QUADRO = { x: 18.5, y: 1.5 }
export const LIXEIRAS = [[29, 2.5], [33, 2.5], [6.5, 8.5], [23.5, 23.4]].map(([x, y]) => ({ x, y }))

const RAIO = 0.3
const livre = (x, y) => !cel(x - RAIO, y - RAIO) && !cel(x + RAIO, y - RAIO) && !cel(x - RAIO, y + RAIO) && !cel(x + RAIO, y + RAIO)
export function andar(p, dx, dy) {
  if (livre(p.x + dx, p.y)) p.x += dx
  else if (!dy) for (const k of [1, -1]) if (livre(p.x + dx, p.y + k * 0.35)) { p.y += k * Math.abs(dx); break } // desliza na quina da porta
  if (livre(p.x, p.y + dy)) p.y += dy
  else if (!dx) for (const k of [1, -1]) if (livre(p.x + k * 0.35, p.y + dy)) { p.x += k * Math.abs(dy); break }
}
// anda pelo raio até bater na parede; devolve a distância
export function raio(x, y, cx, cy, max) {
  let i = x | 0, j = y | 0
  const sx = cx > 0 ? 1 : -1, sy = cy > 0 ? 1 : -1, ax = Math.abs(1 / cx), ay = Math.abs(1 / cy)
  let tx = (cx > 0 ? i + 1 - x : x - i) * ax, ty = (cy > 0 ? j + 1 - y : y - j) * ay
  for (;;) {
    const t = Math.min(tx, ty)
    if (!(t < max)) return max
    if (tx < ty) { i += sx; tx += ax } else { j += sy; ty += ay }
    if (cel(i, j) & 1) return t
  }
}
export function enxerga(a, b, alcance) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy)
  return d < 0.01 || (d <= alcance && raio(a.x, a.y, dx / d, dy / d, d) >= d)
}
const campos = new Map()
function campo(k) { // distância de cada casa até um ponto, calculada uma vez
  if (campos.has(k)) return campos.get(k)
  const d = new Int16Array(W * H).fill(-1), fila = [k]
  d[k] = 0
  for (let q = 0; q < fila.length; q++) for (const n of [1, -1, W, -W]) { const c = fila[q] + n; if (g[c] === 0 && d[c] < 0) { d[c] = d[fila[q]] + 1; fila.push(c) } }
  campos.set(k, d)
  return d
}
export const longe = (p, a) => campo((a.y | 0) * W + (a.x | 0))[(p.y | 0) * W + (p.x | 0)]
export const lixeiraPerto = (p) => LIXEIRAS.reduce((m, l) => (longe(p, l) < longe(p, m) ? l : m))
export function rumo(p, a) { // próxima casa no caminho de p até a
  const d = campo((a.y | 0) * W + (a.x | 0)), c = (p.y | 0) * W + (p.x | 0)
  let m = c
  for (const n of [1, -1, W, -W]) if (d[c + n] >= 0 && d[c + n] < d[m]) m = c + n
  return m === c ? a : { x: (m % W) + 0.5, y: ((m / W) | 0) + 0.5 }
}

// o mesmo caminho, cortando as curvas: mira na casa mais adiante que dá pra alcançar em linha reta
export function atalho(p, a) {
  const d = campo((a.y | 0) * W + (a.x | 0)), reto = (x, y) => { const dx = x - p.x, dy = y - p.y, n = Math.ceil(Math.hypot(dx, dy) / 0.2); for (let i = 1; i <= n; i++) if (!livre(p.x + (dx * i) / n, p.y + (dy * i) / n)) return false; return true }
  let c = (p.y | 0) * W + (p.x | 0), melhor = null
  for (let i = 0; i < 7; i++) {
    let m = c
    for (const n of [1, -1, W, -W]) if (d[c + n] >= 0 && d[c + n] < d[m]) m = c + n
    if (m === c) return melhor && reto(a.x, a.y) ? a : melhor || rumo(p, a)
    c = m
    const x = (c % W) + 0.5, y = ((c / W) | 0) + 0.5
    if (reto(x, y)) melhor = { x, y }; else if (melhor) break
  }
  return melhor || rumo(p, a)
}

/* ---------- o que muda de uma partida pra outra ---------- */
const sorte = (l) => l[(Math.random() * l.length) | 0]
const mistura = (l) => l.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1])
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const CASAS = []; for (let k = 0; k < g.length; k++) if (!g[k]) CASAS.push({ x: (k % W) + 0.5, y: ((k / W) | 0) + 0.5 })
const naPorta = (p, folga = 1.6) => PORTAS.some(([x, y, w, h]) => dist(p, { x: Math.max(x + 0.5, Math.min(x + w - 0.5, p.x)), y: Math.max(y + 0.5, Math.min(y + h - 0.5, p.y)) }) < folga)
const COLADAS = [[0, -1], [0, 1], [-1, 0], [1, 0]]
const encosta = (p, tipos) => COLADAS.some(([i, j]) => MOVEIS.some(([t, x, y, w, h]) => tipos.includes(t) && p.x + i > x && p.x + i < x + w && p.y + j > y && p.y + j < y + h))
// onde cada bagunça faz sentido: em que salas (pela ordem de SALAS) e encostada em quê
const ONDE = {
  rato: [[0, 1, 2, 3, 4, 5, 6, 7, 8]],
  lixo: [[1, 2, 3, 4, 5, 6, 7, 8], (p) => COLADAS.some(([i, j]) => cel(p.x + i, p.y + j))],
  gordura: [[4, 5, 6, 7], (p) => salaEm(p.x, p.y) !== SALAS[5] || encosta(p, ['fogao', 'bancada'])],
  podre: [[0, 1, 5, 8], (p) => encosta(p, ['prateleira', 'caixa', 'bancada'])],
  pia: [[4, 6], (p) => encosta(p, ['pia'])],
  frio: [[0, 1, 5, 8], (p) => cel(p.x, p.y - 1) === 1],
  louca: [[2, 4, 5, 7], (p) => encosta(p, ['mesa', 'bancada', 'pia'])],
}
// todos os lugares que servem. A ordem é sempre a mesma, então pela rede só vai o número de cada um
export const LUGARES = Object.entries(ONDE).flatMap(([tipo, [salas, serve = () => true]]) => CASAS.map((p) => ({ tipo, ...p, sala: SALAS.indexOf(salaEm(p.x, p.y)) })).filter((p) =>
  salas.includes(p.sala) && serve(p) && !naPorta(p) && dist(p, SINETA) > 2.6 && dist(p, QUADRO) > 1.2 && LIXEIRAS.every((l) => dist(p, l) > 1.3)))
export const FOGOES = CASAS.filter((p) => COLADAS.slice(0, 2).some(([, j]) => MOVEIS.some(([t, x, y, w, h]) => t === 'fogao' && p.x > x && p.x < x + w && p.y + j > y && p.y + j < y + h)))
const QUANTOS = { rato: 6, lixo: 6, gordura: 5, podre: 4, pia: 2, frio: 3, louca: 4 }
const CABE = SALAS.map(({ r }) => (r[2] * r[3] > 100 ? 7 : 4))
// 30 lugares pra uma partida, espalhados pelas salas e fora dos da partida anterior
export function sortearLugares(antes = []) {
  const l = [], naSala = SALAS.map(() => 0)
  const por = (serve) => {
    const c = LUGARES.map((p, i) => i).filter((i) => !l.includes(i) && !antes.includes(i) && longe(LUGARES[i], SINETA) >= 0 && l.every((j) => dist(LUGARES[i], LUGARES[j]) >= 1.4) && serve(LUGARES[i]))
    if (!c.length) return false
    const s = sorte([...new Set(c.map((i) => LUGARES[i].sala))]), i = sorte(c.filter((i) => LUGARES[i].sala === s)) // sorteia a sala antes, senão a maior leva tudo
    l.push(i); naSala[s]++
    return true
  }
  for (const tipo of mistura(Object.keys(QUANTOS))) for (let n = 0; n < QUANTOS[tipo]; n++) {
    const repete = (p) => l.filter((i) => LUGARES[i].tipo === tipo && LUGARES[i].sala === p.sala).length
    por((p) => p.tipo === tipo && naSala[p.sala] < CABE[p.sala] && !repete(p)) || por((p) => p.tipo === tipo && naSala[p.sala] < CABE[p.sala] && repete(p) < 2) || por((p) => p.tipo === tipo)
  }
  naSala.forEach((n, s) => { for (; n < 2; n++) por((p) => p.sala === s) })
  while (l.length < 30 && por(() => true));
  return l
}
// alguns lugares soltos de um tipo numa sala, longe do que já está lá
export function avulsos(n, tipo, sala, longeDe) {
  const l = []
  for (const p of mistura(LUGARES.filter((p) => p.tipo === tipo && p.sala === sala))) if (l.length < n && [...l, ...longeDe].every((q) => dist(p, q) >= 1.2)) l.push(p)
  return l
}
export const emVolta = (p, n, longeDe) => { const l = []; for (const c of mistura(CASAS.filter((c) => dist(c, p) < 2.4 && enxerga(p, c, 3) && !naPorta(c, 0.8)))) if (l.length < n && [...l, ...longeDe].every((q) => dist(c, q) >= 1.2)) l.push(c); return l }

// Portas trancadas. Só entram os pares que deixam o restaurante inteiro ligado e sem volta comprida demais
let trancadas = ''
export function trancar(l = []) {
  if (l.join() === trancadas) return
  trancadas = l.join(); PORTAS.forEach((p, i) => pinta(p, l.includes(i) ? 3 : 0)); campos.clear()
}
const VOLTA = 30
const passaPor = () => { const d = campo((SINETA.y | 0) * W + (SINETA.x | 0)); let m = 0; for (const p of CASAS) if (!cel(p.x, p.y)) { const n = d[(p.y | 0) * W + (p.x | 0)]; if (n < 0) return Infinity; m = Math.max(m, n) } return m }
let pares = null
export function sortearTrancas() {
  if (!pares) {
    pares = []; const era = trancadas ? trancadas.split(',').map(Number) : []
    const lados = ([x, y, w, h]) => (w > h ? [{ x: x + 0.5, y: y - 0.5 }, { x: x + 0.5, y: y + 1.5 }] : [{ x: x - 0.5, y: y + 0.5 }, { x: x + 1.5, y: y + 0.5 }])
    for (let i = 0; i < PORTAS.length; i++) for (let j = i + 1; j < PORTAS.length; j++) { trancar([i, j]); if (passaPor() < 45 && [i, j].every((k) => longe(...lados(PORTAS[k])) <= VOLTA)) pares.push([i, j]) }
    trancar(era)
  }
  return pares.length ? sorte(pares) : []
}
