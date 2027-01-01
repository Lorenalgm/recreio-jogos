// O que existe no Minibox: produtos, móveis, enfeites, melhorias, fregueses e a planta da loja.
// Medidas em metros. x cresce pra direita, z cresce pra rua; as paredes ficam em x = 0 e z = 0.
export const TAMANHOS = [[10, 8], [12, 9], [14, 10], [16, 11.5]], CALCADA = 2.4      // largura e fundo da loja a cada aumento

// maq: feito na hora, numa máquina que precisa ser ligada e esvaziada no ponto
export const PRODUTOS = [
  { id: 'acucar', nome: $t('Açúcar'), preco: 5 },
  { id: 'leite', nome: $t('Leite'), preco: 6 },
  { id: 'ovo', nome: $t('Ovos'), preco: 8 },
  { id: 'acai', nome: $t('Açaí'), preco: 18, maq: 8, rende: 6 },
  { id: 'picole', nome: $t('Picolé'), preco: 5 },
  { id: 'pao', nome: $t('Pão'), preco: 8, maq: 11, rende: 8 },
  { id: 'banana', nome: $t('Banana'), preco: 9 },
  { id: 'sabao', nome: $t('Sabão'), preco: 10 },
  { id: 'cafe', nome: $t('Café'), preco: 11 },
  { id: 'refri', nome: $t('Refrigerante'), preco: 9 },
  // o outro produto do forno: demora mais, sai menos e vale bem mais. Não tem móvel próprio
  { id: 'bolo', nome: $t('Bolo'), preco: 22, maq: 20, rende: 4 },
  { id: 'agua', nome: $t('Água'), preco: 14 },
  // gelo não é de pegar sozinho: alguém da loja tira com o balde
  { id: 'gelo', nome: $t('Gelo'), preco: 7, balde: 1 },
]
export const FORNO = 5, BOLO = 10, AGUA = 11, GELO = 12
// onde o carro do freguês encosta, pra quem leva o garrafão
export const carroDe = (mapa) => [mapa.L - 2, mapa.D + CALCADA - 0.4]
export const PONTO = 5, PASSOU = 16      // segundos no ponto certo, e quando estraga

// Tudo que ocupa lugar no chão. w e d: largura e fundo; alt: altura; e: produto; charme: atrai gente e deixa a fila mais calma;
// plano: dá pra pisar em cima; uma: só cabe uma na loja; func: precisa ter como chegar perto
export const COISAS = {
  e0: { nome: $t('Prateleira de açúcar'), w: 2.5, d: 1, alt: 2.3, e: 0 },
  e1: { nome: $t('Geladeira de leite'), w: 2, d: 1, alt: 2.5, e: 1 },
  e2: { nome: $t('Banca de ovos'), w: 2, d: 1, alt: 1.3, e: 2 },
  dep: { nome: $t('Estoque'), w: 2, d: 1.5, alt: 2, func: 1 },
  cx0: { nome: $t('Caixa'), w: 2.5, d: 1, alt: 1.5, cx: 0 },
  gato: { nome: $t('Cama do gato'), w: 1, d: 1, alt: 0.8, func: 1 },
  e8: { nome: $t('Prateleira de café'), desc: $t('Cheiro bom e preço melhor ainda.'), w: 2.5, d: 1, alt: 2.3, e: 8, preco: 130, dia: 1 },
  e4: { nome: $t('Freezer de picolé'), desc: $t('A criançada entra só por isso.'), w: 2, d: 1, alt: 1.3, e: 4, preco: 110, dia: 1 },
  e12: { nome: $t('Freezer de gelo'), desc: $t('Gelo se tira com o balde, na hora.'), w: 2, d: 1, alt: 1.3, e: 12, preco: 100, dia: 1 },
  e11: { nome: $t('Suporte de garrafão'), desc: $t('Tem freguês que pede ajuda até o carro.'), w: 2.5, d: 1, alt: 1.8, e: 11, preco: 160, dia: 2 },
  e5: { nome: $t('Forno de pão'), desc: $t('Pão quentinho. Só não esquece no forno.'), w: 2.5, d: 1, alt: 2.2, e: 5, preco: 180, dia: 2 },
  e7: { nome: $t('Prateleira de limpeza'), desc: $t('Sabão vende devagar, mas vende sempre.'), w: 2.5, d: 1, alt: 2.3, e: 7, preco: 230, dia: 2 },
  e9: { nome: $t('Geladeira de refrigerante'), desc: $t('Em dia de calor não para nada.'), w: 2, d: 1, alt: 2.5, e: 9, preco: 300, dia: 3 },
  e6: { nome: $t('Banca de frutas'), desc: $t('Banana fresca toda manhã.'), w: 2, d: 1, alt: 1.3, e: 6, preco: 380, dia: 4 },
  e3: { nome: $t('Balcão de açaí'), desc: $t('Raro por aqui. O mais caro da loja.'), w: 2.5, d: 1, alt: 2.4, e: 3, preco: 780, dia: 6 },
  cx1: { nome: $t('Segundo caixa'), desc: $t('Vem com atendente, mas devagar. Você pode assumir.'), w: 2.5, d: 1, alt: 1.5, cx: 1, preco: 620, dia: 4 },
  vento: { nome: $t('Ventilador'), desc: $t('Com menos calor, o freguês espera mais.'), w: 1, d: 1, alt: 2.1, preco: 220, dia: 2, uma: 1, charme: 1 },
  radio: { nome: $t('Radinho'), desc: $t('A fila dança em vez de reclamar.'), w: 1, d: 1, alt: 1.5, preco: 240, dia: 2, uma: 1, charme: 1 },
  vaso: { nome: $t('Vaso de planta'), w: 1, d: 1, alt: 1.2, preco: 30, charme: 1 },
  tapete: { nome: $t('Tapete'), w: 2, d: 1.5, alt: 0.05, preco: 45, charme: 2, plano: 1 },
  cestas: { nome: $t('Pilha de cestinhas'), w: 1, d: 1, alt: 0.9, preco: 55, charme: 2 },
  banco: { nome: $t('Banco de madeira'), w: 2, d: 1, alt: 1.1, preco: 70, charme: 3 },
  lumi: { nome: $t('Luminária'), w: 1, d: 1, alt: 2.1, preco: 80, charme: 3, dia: 2 },
  flores: { nome: $t('Banca de flores'), w: 1.5, d: 1, alt: 1.4, preco: 120, charme: 4, dia: 2 },
  bala: { nome: $t('Máquina de bala'), w: 1, d: 1, alt: 1.6, preco: 150, charme: 5, dia: 2 },
  urso: { nome: $t('Urso de pelúcia'), w: 1, d: 1, alt: 1.5, preco: 190, charme: 6, dia: 3 },
  mesa: { nome: $t('Mesinha com guarda-sol'), w: 2, d: 2, alt: 2.4, preco: 240, charme: 7, dia: 3 },
  peixe: { nome: $t('Aquário'), w: 2, d: 1, alt: 1.7, preco: 320, charme: 9, dia: 4 },
  ouro: { nome: $t('Gude de ouro'), w: 1, d: 1, alt: 2, preco: 900, charme: 20, dia: 5 },
}
export const ENFEITES = Object.keys(COISAS).filter((k) => COISAS[k].charme && !COISAS[k].uma)
// a loja do primeiro dia: [tipo, x, z, quartos de volta]. x e z são o meio da coisa
export const INICIO = [['gato', 0.5, 0.5, 0], ['e0', 2.75, 0.5, 0], ['e1', 5.5, 0.5, 0], ['dep', 8.5, 0.75, 0], ['e2', 0.5, 4, 1], ['cx0', 7.25, 5, 0], ['vaso', 9.5, 7.5, 0]].map(([k, x, z, r], i) => [i + 1, k, x, z, r])
export const PAREDES = [['#ffd97a', '#f7a3bd'], ['#8fdccb', '#ffd97a'], ['#ffb3c4', '#7cc9b4'], ['#a9d8f7', '#ffffff'], ['#d9c2f5', '#ffd97a'], ['#fff1d6', '#e98a6a']]
export const PISOS = [['#fff3dc', '#a9d8ee'], ['#fff3dc', '#ffc9a3'], ['#fff6ec', '#f7b9cc'], ['#f3dcb8', '#e2bd8c'], ['#fdf6ff', '#c9b6f0'], ['#f4fbe8', '#a9d99a']]
export const TINTA_PRECO = 60, PISO_PRECO = 90

// melhorias que não ocupam lugar. preco por nível
export const MELHORIAS = {
  atend: { nome: $t('Atendente de caixa'), desc: $t('Atende devagar. Assuma o caixa pra ganhar combo.'), preco: [90], dia: 1 },
  espaco: { nome: $t('Aumentar a loja'), desc: $t('Mais chão pra caber mais coisa.'), preco: [280, 700, 1400], dia: 1 },
  pressa: { nome: $t('Chinelo novo'), desc: $t('Todo mundo anda mais rápido.'), preco: [150, 460], dia: 1 },
  prat: { nome: $t('Prateleira mais funda'), desc: $t('Cabem mais 3 de cada produto.'), preco: [210, 570], dia: 2 },
  turbo: { nome: $t('Motor novo'), desc: $t('As máquinas terminam antes.'), preco: [420], dia: 3 },
  ajud: { nome: $t('Ajudante'), desc: $t('Repõe prateleira sozinho, no ritmo dele.'), preco: [530], dia: 3 },
  band: { nome: $t('Bandeirinhas'), desc: $t('Loja enfeitada chama mais gente.'), preco: [110], charme: 4, dia: 1 },
  placa: { nome: $t('Letreiro aceso'), desc: $t('Dá pra ver lá da esquina.'), preco: [460], charme: 10, dia: 4 },
}

// fregueses que têm nome e cara: aparecem de vez em quando e ficam no álbum
export const FREGUESES = [
  { nome: $t('Dona Cida'), desc: $t('Faz bolo todo santo dia.'), cor: 1, ch: 15, quer: [0, 1, 2], v: 1.3 },
  { nome: $t('Seu Jorge'), desc: $t('Compra pro mês inteiro.'), cor: 4, ch: 8, quer: [0, 0, 1, 1, 2], v: 1.2, pac: 1.3 },
  { nome: $t('Bia da bicicleta'), desc: $t('Só passou pra pegar uma coisinha.'), cor: 2, ch: 1, quer: [1], v: 2.5, pac: 0.6 },
  { nome: $t('A blogueira'), desc: $t('Filma tudo. Saiu feliz, enche a loja.'), cor: 5, ch: 2, quer: [1, 2], v: 1, dia: 2, fx: 'fama' },
  { nome: $t('O fiscal'), desc: $t('Olha o chão antes do preço. Chão limpo dá prêmio.'), cor: 7, ch: 7, quer: [1], v: 1, dia: 3, fx: 'fiscal' },
  { nome: $t('Vovó do café'), desc: $t('Dois pacotes, um pra visita.'), cor: 3, ch: 10, quer: [8, 8], v: 1.4, dia: 2 },
  { nome: $t('O menino do picolé'), desc: $t('Junta moeda a semana inteira.'), cor: 6, ch: 13, quer: [4, 4, 4, 4], v: 1.2, pac: 0.7, dia: 2, mini: 1 },
  { nome: $t('O mágico'), desc: $t('Paga com o que sair do chapéu.'), cor: 5, ch: 12, quer: [2, 0], v: 1, dia: 4, fx: 'sorte' },
  { nome: $t('Tia da merenda'), desc: $t('Pão pra escola toda.'), cor: 1, ch: 16, quer: [5, 5, 5, 5, 1], v: 1.3, pac: 1.2, dia: 3 },
  { nome: $t('O rei do bairro'), desc: $t('Leva um de cada e deixa o troco.'), cor: 0, ch: 4, quer: 'tudo', v: 2.5, dia: 5 },
]
export const NOMES = ['Cláudia', 'Beto', 'Lia', 'Rafa', 'Duda', 'Nando', 'Carol', 'Igor', 'Malu', 'Téo', 'Nina', 'Caio']
export const CORES = ['#ffce2e', '#ff8fb1', '#7fe0c3', '#ffffff', '#ff9a3d', '#b59cff', '#8ed0ff', '#3b4a6b']
export const EVENTOS = {
  chuva: { nome: $t('Começou a chover!'), desc: $t('Quem entra molhado deixa poça na porta.'), amanha: $t('Amanhã: previsão de chuva.') },
  luz: { nome: $t('Faltou luz!'), desc: $t('Religue no quadro, na parede da esquerda.'), amanha: $t('Amanhã: a luz do bairro anda piscando.') },
  escola: { nome: $t('A escola soltou!'), desc: $t('Vem criança correndo.'), amanha: $t('Amanhã: a escola solta mais cedo.') },
}

/* ---------- a planta: onde está cada coisa e por onde dá pra andar ---------- */
const C = 0.5, X0 = -7, NX = 60, NZ = 30, FOLGA = 0.36
export const lados = (k, r) => r % 2 ? [COISAS[k].d, COISAS[k].w] : [COISAS[k].w, COISAS[k].d]
export const chaoDe = (k, x, z, r) => { const [w, d] = lados(k, r); return [x - w / 2, z - d / 2, x + w / 2, z + d / 2] }
export const local = (it, lx, lz) => { const a = it.r * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return [it.x + lx * c + lz * s, it.z - lx * s + lz * c] }
// encaixa o meio da coisa na grade de meio metro, dentro da loja
export function encaixar(k, x, z, r, tam) { const [L, D] = TAMANHOS[tam], [w, d] = lados(k, r), q = (v, t, m) => Math.max(t / 2, Math.min(m - t / 2, Math.round((v - t / 2) * 2) / 2 + t / 2)); return [q(x, w, L), q(z, d, D)] }
export function criarPlanta(mov, tam = 0) {
  const [L, D] = TAMANHOS[tam], RUA = D + CALCADA, porta = [L / 2, D + 1.2], itens = mov.map(([id, k, x, z, r]) => ({ id, k, x, z, r, alt: COISAS[k].alt, def: COISAS[k], q: chaoDe(k, x, z, r) })), blocos = itens.filter((i) => !i.def.plano).map((i) => i.q)
  const pode = (x, z) => {
    if (z < 0.4 || z > RUA - 0.2) return false
    if (z < D + 0.2 ? x < 0.45 || x > L - 0.4 : x < X0 + 0.3 || x > X0 + NX * C - 0.6) return false
    return !blocos.some((b) => x > b[0] - FOLGA && x < b[2] + FOLGA && z > b[1] - FOLGA && z < b[3] + FOLGA)
  }
  const livre = new Uint8Array(NX * NZ), liga = new Uint8Array(NX * NZ)
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) livre[j * NX + i] = pode(X0 + i * C, j * C) ? 1 : 0
  const cel = (x, z) => Math.round(z / C) * NX + Math.round((x - X0) / C)
  { const f = [cel(...porta)]; liga[f[0]] = 1; while (f.length) { const n = f.pop(), i = n % NX; for (const m of [n - NX, n + NX, i ? n - 1 : -1, i < NX - 1 ? n + 1 : -1]) if (m >= 0 && m < NX * NZ && livre[m] && !liga[m]) { liga[m] = 1; f.push(m) } } }
  const reto = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.15); for (let i = 1; i < n; i++) if (!pode(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true }
  const perto = (x, z, l = livre) => {
    let m = -1, md = 1e9; const ci = Math.round((x - X0) / C), cj = Math.round(z / C)
    for (let R = 0; R < 9 && m < 0; R++) for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) if (i >= 0 && j >= 0 && i < NX && j < NZ && l[j * NX + i]) { const d = Math.hypot(X0 + i * C - x, j * C - z); if (d < md) { md = d; m = j * NX + i } }
    return m
  }
  // chega: dá pra ir da porta até aqui
  const chega = (x, z) => { if (!pode(x, z)) return false; const m = perto(x, z, liga); return m >= 0 && Math.hypot(X0 + (m % NX) * C - x, ((m / NX) | 0) * C - z) < 0.75 }
  // caminho(de, ate): pontos até lá, já sem as quinas que sobram
  function caminho(x, z, tx, tz) {
    const fim = pode(tx, tz) ? [tx, tz] : null
    if (fim && reto([x, z], fim)) return [fim]
    const s = perto(x, z, liga), g = perto(tx, tz, liga); if (s < 0 || g < 0) return []
    const custo = new Float32Array(NX * NZ).fill(1e9), veio = new Int32Array(NX * NZ).fill(-1), fila = [[0, s]], gi = g % NX, gj = (g / NX) | 0
    custo[s] = 0
    while (fila.length) {
      let k = 0; for (let i = 1; i < fila.length; i++) if (fila[i][0] < fila[k][0]) k = i
      const n = fila[k][1]; fila[k] = fila[fila.length - 1]; fila.pop(); if (n === g) break
      const i = n % NX, j = (n / NX) | 0
      for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
        const a = i + di, b = j + dj; if ((!di && !dj) || a < 0 || b < 0 || a >= NX || b >= NZ || !livre[b * NX + a]) continue
        if (di && dj && (!livre[j * NX + a] || !livre[b * NX + i])) continue
        const c = custo[n] + (di && dj ? 1.414 : 1), m = b * NX + a
        if (c < custo[m] - 1e-4) { custo[m] = c; veio[m] = n; fila.push([c + Math.hypot(a - gi, b - gj), m]) }
      }
    }
    if (g !== s && veio[g] < 0) return []
    const p = []; for (let n = g; n >= 0; n = veio[n]) p.push([X0 + (n % NX) * C, ((n / NX) | 0) * C]); p.reverse(); if (fim) p.push(fim)
    const r = []; let a = [x, z]
    for (let i = 0; i < p.length;) { let k = i; for (let q = p.length - 1; q > i; q--) if (reto(a, p[q])) { k = q; break } r.push(p[k]); a = p[k]; i = k + 1 }
    return r
  }
  const quadro = { q: [0, D - 1.6, 0.25, D - 0.8], alt: 2.4, ac: [[0.95, D - 1.2]] }
  // de onde dá pra mexer em cada coisa: primeiro pela frente, depois pelos outros lados
  for (const it of itens) {
    const [w, d] = [it.def.w, it.def.d], f = d / 2 + 0.62, l = w / 2 + 0.62, s = Math.min(0.65, w / 2 - 0.1), ok = (l) => l.map(([a, b]) => local(it, a, b)).filter((p) => chega(...p))
    if (it.def.cx !== undefined) { it.ac = ok([[0, -f]]); it.paga = ok([[-0.4, f]])[0] } else { it.ac = ok([[0, f], [-s, f], [s, f]]); if (!it.ac.length) it.ac = ok([[0, -f], [-s, -f], [s, -f], [l, 0], [-l, 0]]) }
  }
  const de = (k) => itens.find((i) => i.k === k)
  // a fila segue o caminho do caixa até a porta
  const filas = [0, 1].map((n) => { const it = de('cx' + n); if (!it?.paga) return null; const pts = [it.paga, ...caminho(...it.paga, ...porta), [porta[0] - 6, porta[1]]], l = [it.paga]; let sobra = 0; for (let i = 1; i < pts.length && l.length < 9; i++) { const [a, b] = [pts[i - 1], pts[i]], D2 = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let u = 0.92 - sobra; u <= D2 && l.length < 9; u += 0.92) { l.push([a[0] + (b[0] - a[0]) * u / D2, a[1] + (b[1] - a[1]) * u / D2]); sobra = -1 } if (sobra === -1) { const p = l.at(-1); sobra = Math.hypot(b[0] - p[0], b[1] - p[1]) } else sobra += D2 } return l })
  // o que impede de deixar assim. null: tudo certo
  function problema() {
    for (let i = 0; i < itens.length; i++) { const a = itens[i].q; if (a[0] < -0.01 || a[1] < -0.01 || a[2] > L + 0.01 || a[3] > D + 0.01) return $t('Ficou pra fora da loja'); for (let j = i + 1; j < itens.length; j++) { const b = itens[j].q; if (!!itens[i].def.plano === !!itens[j].def.plano && a[0] < b[2] - 0.01 && b[0] < a[2] - 0.01 && a[1] < b[3] - 0.01 && b[1] < a[3] - 0.01) return $t('Já tem coisa aí') } }
    for (const it of itens) { if (it.def.cx !== undefined ? !it.ac.length || !it.paga : (it.def.e !== undefined || it.def.func) && !it.ac.length) return it.def.cx !== undefined ? $t('O caixa precisa de espaço na frente e atrás') : $t`Não dá pra chegar: ${it.def.nome}` }
    return chega(...quadro.ac[0]) ? null : $t('Deixe livre o quadro de luz')
  }
  return { L, D, RUA, porta, itens, pode, chega, caminho, de, quadro, filas, problema }
}
export const charmeDe = (mov, tem) => mov.reduce((s, m) => s + (COISAS[m[1]].charme || 0), 0) + Object.keys(MELHORIAS).reduce((s, k) => s + (MELHORIAS[k].charme || 0) * (tem[k] || 0), 0)
// anda pelos pontos; devolve true quando chega
export function andar(o, passo) {
  while (o.cam && o.cam.length && passo > 0) {
    const [x, z] = o.cam[0], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz)
    if (d > 0.01) o.a = Math.atan2(dx, -dz)
    if (d <= passo) { o.x = x; o.z = z; passo -= d; o.cam.shift() } else { o.x += dx / d * passo; o.z += dz / d * passo; passo = 0 }
  }
  return !o.cam || !o.cam.length
}
