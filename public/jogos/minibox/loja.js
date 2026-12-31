// O que existe no Minibox: produtos, móveis, melhorias, fregueses e o caminho entre as coisas.
// Medidas em metros. x cresce pra direita, z cresce pra rua; as paredes ficam em x = 0 e z = 0.
export const LARG = 15, FUNDO = 10.6, RUA = 13

// maq: feito na hora, numa máquina que precisa ser ligada e esvaziada no ponto
export const PRODUTOS = [
  { id: 'farinha', nome: $t('Farinha'), preco: 6 },
  { id: 'refri', nome: $t('Guaraná'), preco: 5 },
  { id: 'pupunha', nome: $t('Pupunha'), preco: 8 },
  { id: 'acai', nome: $t('Açaí'), preco: 14, maq: 8, rende: 6 },
  { id: 'chopp', nome: $t('Chopp'), preco: 4 },
  { id: 'pao', nome: $t('Pão careca'), preco: 7, maq: 11, rende: 8 },
  { id: 'camarao', nome: $t('Camarão'), preco: 16 },
  { id: 'sabao', nome: $t('Sabão'), preco: 9 },
]
export const PONTO = 5, PASSOU = 16      // segundos no ponto certo, e quando estraga

// r: [x0, z0, x1, z1] ocupado no chão; ac: onde dá pra ficar pra mexer; gira: pra onde o móvel olha; alt: altura
export const MOVEIS = [
  { e: 0, r: [2.2, 0, 4.8, 0.95], alt: 2.3, ac: [[3.5, 1.6], [2.8, 1.7], [4.2, 1.7]] },
  { e: 7, r: [5.3, 0, 7.9, 0.95], alt: 2.3, ac: [[6.6, 1.6], [5.9, 1.7], [7.3, 1.7]] },
  { e: 1, r: [8.4, 0, 10.4, 1], alt: 2.5, ac: [[9.4, 1.65], [8.8, 1.75], [10, 1.75]] },
  { e: 4, r: [10.8, 0, 12.8, 1.1], alt: 1.2, ac: [[11.8, 1.75], [11.2, 1.85], [12.4, 1.85]] },
  { e: 2, r: [0, 2.4, 1.2, 4.6], alt: 1.2, gira: 1, ac: [[1.85, 3.5], [1.9, 2.9], [1.9, 4.1]] },
  { e: 6, r: [0, 5.2, 1.2, 7.2], alt: 1.2, gira: 1, ac: [[1.85, 6.2], [1.9, 5.7], [1.9, 6.7]] },
  { e: 3, r: [3.9, 4.1, 6.7, 5.3], alt: 1.9, ac: [[5.3, 5.95], [4.5, 6], [6.1, 6], [5.3, 3.45]] },
  { e: 5, r: [8, 4.1, 10.8, 5.3], alt: 1.9, ac: [[9.4, 5.95], [8.6, 6], [10.2, 6], [9.4, 3.45]] },
]
export const movel = (e) => MOVEIS.find((m) => m.e === e)
export const DEPOSITO = { r: [13.2, 0, 15, 1.7], alt: 2.4, ac: [[13.9, 2.35]] }
// quem atende fica atrás do balcão, olhando pra rua; a fila anda pro lado do dir
export const CAIXAS = [
  { r: [11.2, 7.3, 13.6, 8.2], alt: 1.4, ac: [[12.4, 6.7]], paga: [12.4, 8.85], dir: -1 },
  { r: [2.6, 7.6, 5, 8.5], alt: 1.4, ac: [[3.8, 7]], paga: [3.8, 9.15], dir: 1 },
]
export const QUADRO = { r: [0, 8.5, 0.25, 9.3], alt: 2.4, ac: [[0.95, 8.9]] }
export const GATO = { r: [0.15, 0.15, 1.7, 1.3], alt: 1.2, ac: [[1.75, 1.75]] }
export const VENTO = [14.2, 4.6]

// melhorias: preco por nível; prod: abre um produto; fama: atrai mais gente; dia: a partir de quando aparece
export const MELHORIAS = {
  acai: { nome: $t('Batedeira de açaí'), desc: $t('Bate na hora. Tire no ponto e rende mais.'), preco: [130], prod: 3, dia: 1 },
  chopp: { nome: $t('Freezer de chopp'), desc: $t('Chopp de cupuaçu no saquinho, pra criançada.'), preco: [170], prod: 4, dia: 1 },
  pao: { nome: $t('Forno de pão'), desc: $t('Pão careca quentinho. Só não esquece no forno.'), preco: [320], prod: 5, dia: 2 },
  sabao: { nome: $t('Prateleira de limpeza'), desc: $t('Sabão vende devagar, mas vende sempre.'), preco: [280], prod: 7, dia: 2 },
  camarao: { nome: $t('Banca de camarão'), desc: $t('O mais caro da loja. O gato aprova.'), preco: [490], prod: 6, dia: 3 },
  pressa: { nome: $t('Chinelo novo'), desc: $t('Todo mundo anda mais rápido.'), preco: [150, 460], dia: 1 },
  prat: { nome: $t('Prateleira mais funda'), desc: $t('Cabem mais 3 de cada produto.'), preco: [210, 570], dia: 2 },
  vento: { nome: $t('Ventilador'), desc: $t('Com menos calor, o freguês espera mais.'), preco: [230], dia: 2 },
  radio: { nome: $t('Radinho'), desc: $t('A fila dança em vez de reclamar.'), preco: [250], dia: 2 },
  band: { nome: $t('Bandeirinhas'), desc: $t('Loja enfeitada chama mais gente.'), preco: [110], fama: 1, dia: 1 },
  turbo: { nome: $t('Motor novo'), desc: $t('Batedeira e forno terminam antes.'), preco: [420], dia: 3 },
  ajud: { nome: $t('Ajudante'), desc: $t('Repõe prateleira sozinho, no ritmo dele.'), preco: [530], dia: 3 },
  cx2: { nome: $t('Segundo caixa'), desc: $t('Vem com atendente, mas devagar. Você pode assumir.'), preco: [650], dia: 4 },
  pint: { nome: $t('Pintura nova'), desc: $t('Outra cor na parede e mais gente na porta.'), preco: [170, 340, 490], fama: 1, dia: 2 },
  rede: { nome: $t('Rede na calçada'), desc: $t('O freguês chega descansado.'), preco: [300], fama: 1, dia: 3 },
  placa: { nome: $t('Letreiro aceso'), desc: $t('Dá pra ver da outra margem do rio.'), preco: [460], fama: 2, dia: 4 },
}

// fregueses que têm nome e cara: aparecem de vez em quando e ficam no álbum
export const FREGUESES = [
  { nome: $t('Dona Nazaré'), desc: $t('Nunca sai sem farinha.'), cor: 1, ch: 15, quer: [0, 0, 0], v: 1.3 },
  { nome: $t('Seu Raimundo'), desc: $t('Compra pro barco inteiro.'), cor: 4, ch: 8, quer: [0, 1, 0, 1, 2], v: 1.2, pac: 1.3 },
  { nome: $t('Turista do Equador'), desc: $t('Quer saber em qual hemisfério está.'), cor: 3, ch: 14, quer: [2, 1], v: 2, dia: 2 },
  { nome: $t('A blogueira'), desc: $t('Filma tudo. Saiu feliz, enche a loja.'), cor: 5, ch: 2, quer: [1, 2], v: 1, dia: 2, fx: 'fama' },
  { nome: $t('O fiscal'), desc: $t('Olha o chão antes do preço. Chão limpo dá prêmio.'), cor: 7, ch: 7, quer: [1], v: 1, dia: 3, fx: 'fiscal' },
  { nome: $t('Mestre do açaí'), desc: $t('Só compra se tiver açaí.'), cor: 5, ch: 16, quer: [3, 3, 3], v: 1.4, dia: 2 },
  { nome: $t('O menino do chopp'), desc: $t('Junta moeda a semana inteira.'), cor: 6, ch: 13, quer: [4, 4, 4, 4], v: 1.2, pac: 0.7, dia: 2, mini: 1 },
  { nome: $t('A bruxa do igarapé'), desc: $t('Paga o que acha justo.'), cor: 5, ch: 12, quer: [2, 0], v: 1, dia: 4, fx: 'sorte' },
  { nome: $t('Tia da merenda'), desc: $t('Pão pra escola toda.'), cor: 1, ch: 10, quer: [5, 5, 5, 5, 1], v: 1.3, pac: 1.2, dia: 3 },
  { nome: $t('O rei do bairro'), desc: $t('Leva um de cada e deixa o troco.'), cor: 0, ch: 4, quer: 'tudo', v: 2.5, dia: 5 },
]
export const NOMES = ['Dona Cota', 'Seu Zeca', 'Nalva', 'Tonho', 'Ciça', 'Seu Bené', 'Dona Lica', 'Jaca', 'Marlúcia', 'Tião', 'Rosinha', 'Seu Doca']
export const CORES = ['#ffce2e', '#ff8fb1', '#7fe0c3', '#ffffff', '#ff9a3d', '#b59cff', '#8ed0ff', '#3b4a6b']
export const EVENTOS = {
  toro: { nome: $t('Caiu um toró!'), desc: $t('Chão molhado: limpe antes que alguém escorregue.'), amanha: $t('Amanhã: céu fechado, cheiro de toró.') },
  luz: { nome: $t('Faltou luz!'), desc: $t('Religue no quadro, na parede da esquerda.'), amanha: $t('Amanhã: a luz do bairro anda piscando.') },
  escola: { nome: $t('A escola soltou!'), desc: $t('Vem criança correndo.'), amanha: $t('Amanhã: a escola solta mais cedo.') },
}

/* ---------- por onde dá pra andar ---------- */
const C = 0.5, X0 = -5, NX = 50, NZ = 27, FOLGA = 0.36
export function criarMapa(tem) {
  const livre = new Uint8Array(NX * NZ), blocos = [DEPOSITO.r, GATO.r, CAIXAS[0].r, [VENTO[0] - 0.3, VENTO[1] - 0.3, VENTO[0] + 0.3, VENTO[1] + 0.3], [13.9, 9.2, 15, 9.9], [0.2, 9.7, 0.9, 10.3], [9.4, 7.2, 9.8, 7.6]]
  for (const m of MOVEIS) if (tem.has(m.e)) blocos.push(m.r)
  if (tem.cx2) blocos.push(CAIXAS[1].r)
  const pode = (x, z) => {
    if (z < 0.4 || z > RUA - 0.2) return false
    if (z < FUNDO + 0.2 ? x < 0.45 || x > LARG - 0.4 : x < X0 + 0.3 || x > X0 + NX * C - 0.6) return false
    return !blocos.some((b) => x > b[0] - FOLGA && x < b[2] + FOLGA && z > b[1] - FOLGA && z < b[3] + FOLGA)
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) livre[j * NX + i] = pode(X0 + i * C, j * C) ? 1 : 0
  const reto = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.15); for (let i = 1; i < n; i++) if (!pode(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true }
  const perto = (x, z) => {
    let m = -1, md = 1e9; const ci = Math.round((x - X0) / C), cj = Math.round(z / C)
    for (let R = 0; R < 8 && m < 0; R++) for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) if (i >= 0 && j >= 0 && i < NX && j < NZ && livre[j * NX + i]) { const d = Math.hypot(X0 + i * C - x, j * C - z); if (d < md) { md = d; m = j * NX + i } }
    return m
  }
  // caminho(de, ate): pontos até lá, já sem as quinas que sobram
  function caminho(x, z, tx, tz) {
    const fim = pode(tx, tz) ? [tx, tz] : null
    if (fim && reto([x, z], fim)) return [fim]
    const s = perto(x, z), g = perto(tx, tz); if (s < 0 || g < 0) return []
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
  return { pode, caminho }
}
// anda pelos pontos; devolve true quando chega
export function andar(o, passo) {
  while (o.cam && o.cam.length && passo > 0) {
    const [x, z] = o.cam[0], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz)
    if (d > 0.01) o.a = Math.atan2(dx, -dz)
    if (d <= passo) { o.x = x; o.z = z; passo -= d; o.cam.shift() } else { o.x += dx / d * passo; o.z += dz / d * passo; passo = 0 }
  }
  return !o.cam || !o.cam.length
}
