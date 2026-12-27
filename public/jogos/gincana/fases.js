// As fases. Cada uma é só uma lista de peças: dá pra criar outra sem mexer na física nem no desenho.
//   s = distância da largada · x = lado (direita positivo) · y = altura
// chão:  caixa(s0, s1, largura, y, { x, y1 (rampa), onda, esteira, escorrega, tronco, some, cor })
//        disco(s, x, raio, y, { pula: força, roda: velocidade })
//        e também balanca (barco que inclina), turbo (lança longe) e trilha (parte do chão é de mentira)
// Regra da casa: cada obstáculo mora numa fase só, e tem sempre um ponto de volta entre um e o próximo.
//   voltas: [s, y, x]
const caixa = (s0, s1, w, y0, o = {}) => ({ k: 'caixa', s0, s1, x: 0, w, y0, y1: o.y1 ?? y0, ...o })
const disco = (s, x, r, y, o = {}) => ({ k: 'disco', s, x, r, y, ...o })
// biscoitos: pisou, treme e cai; volta depois de uns segundos
const biscoitos = (s, y, linhas, colunas, passo, lado, id0 = 0) => { const l = []; for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) l.push(caixa(s + i * passo, s + i * passo + lado, lado, y, { x: (j - (colunas - 1) / 2) * passo, some: id0 + i * colunas + j, cor: ['amarelo', 'rosa', 'azul'][(i + j) % 3] })); return l }

// caminho secreto: em cada fileira só alguns quadrados aguentam; quem descobre deixa aceso pros outros
const trilha = (s, y, linhas, colunas, lado) => { const l = []; for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) l.push(caixa(s + i * lado + 0.1, s + (i + 1) * lado - 0.1, lado - 0.2, y, { x: (j - (colunas - 1) / 2) * lado, some: i * colunas + j, trilha: [i, j], cor: 'lilas' })); return l }

export const FASES = [
  {
    nome: $t('Piscina'), tema: 'piscina', g: 25, chegada: 258, fim: 275,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'rosa', beira: 1 }),
      caixa(16, 46, 16, 0, { cor: 'amarelo' }),
      caixa(48.6, 76, 16, 0, { cor: 'azul' }),
      caixa(78.4, 104, 9, 0, { cor: 'lilas' }),
      caixa(104, 110, 13, 0, { cor: 'rosa' }),
      disco(114.6, -2.5, 2.5, 0.2, { pula: 14.2 }), disco(120.6, 2.2, 2.4, 0.6, { pula: 14.2 }), disco(126.8, -1.6, 2.4, 1, { pula: 14.2 }), disco(132.6, 1.2, 2.7, 1.4, { pula: 14.2 }),
      caixa(135.2, 143, 14, 1.6, { cor: 'laranja' }),
      caixa(145.2, 155, 8, 1.8, { cor: 'verde', balanca: { a: 0.27, w: 1.35, f: 0 } }),
      caixa(157.4, 167.2, 8, 1.8, { cor: 'amarelo', balanca: { a: 0.27, w: 1.6, f: 2 } }),
      caixa(169.4, 176, 14, 2, { cor: 'rosa' }),
      caixa(176, 206, 14, 2, { y1: 10, cor: 'azul' }),
      caixa(206, 214, 13, 10, { cor: 'verde' }),
      caixa(214, 228, 4, 10, { cor: 'laranja', esteira: { a: 3.4, w: 0.9 }, tronco: 1 }),
      caixa(228, 232, 13, 10, { cor: 'amarelo' }),
      caixa(232, 254, 9, 10, { y1: 2, cor: 'azul', escorrega: 1, beira: 1 }),
      caixa(254, 275, 20, 2, { cor: 'verde', beira: 1 }),
    ],
    voltas: [[0, 0], [50, 0], [73, 0], [107, 0], [138.5, 1.6], [172, 2], [209, 10], [229.5, 10]],
    dicas: [[17, $t('Pule as barras')], [51, $t('Metade das portas é de mentira')], [79, $t('Passe quando a baleia parar')], [111, $t('Quica até o outro lado')], [144, $t('O barco balança: fique no meio')], [177, $t('Desvie das bolas')], [214, $t('O tronco puxa pro lado')], [234, $t('Desce!')]],
    giradores: [{ s: 26, x: 0, y: 0, l: 6.6, w: 1.7, n: 1 }, { s: 38, x: -4.1, y: 0, l: 3.4, w: -2.3, n: 1 }, { s: 38, x: 4.1, y: 0, l: 3.4, w: 2.3, n: 1 }],
    paredes: [58, 67],
    jatos: [83.5, 88.8, 94.1, 99.4].map((s, i) => ({ s, y: 0, lado: i % 2 ? 1 : -1, r: 1.25, w: 9, per: 2.6, f: i * 0.37 })),
    bolas: [{ s0: 206, s1: 176, dur: 3.7, cada: 0.85, r: 1.35, larg: 10.4 }],
  },
  {
    nome: $t('Doceria'), tema: 'doceria', g: 25, chegada: 251, fim: 268,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'lilas', beira: 1 }),
      // três esteiras: uma ajuda, as outras puxam pra trás, e no meio do caminho trocam
      ...[[-5.4, -4.5], [0, 4.5], [5.4, -4.5]].map(([x, v]) => caixa(16, 30, 5.4, 0, { x, cor: v > 0 ? 'verde' : 'rosa', leva: v })),
      ...[[-5.4, 4.5], [0, -4.5], [5.4, 4.5]].map(([x, v]) => caixa(30, 44, 5.4, 0, { x, cor: v > 0 ? 'verde' : 'rosa', leva: v })),
      caixa(46.4, 70, 15, 0, { cor: 'amarelo' }),
      ...biscoitos(72, 0, 6, 5, 3.9, 3.4),
      caixa(96, 106, 14, 0, { cor: 'rosa' }),
      caixa(119, 127, 13, 4, { cor: 'laranja' }),
      caixa(127, 148, 8, 4, { cor: 'azul' }),
      caixa(148, 154, 13, 4, { cor: 'lilas' }),
      caixa(154, 176, 12, 4, { cor: 'amarelo' }),
      caixa(176, 182, 13, 4, { cor: 'rosa' }),
      ...[0, 1, 2, 3].map((i) => caixa(183.6 + i * 6.8, 188.8 + i * 6.8, 7, 5.5 + i * 1.6, { cor: ['verde', 'laranja'][i % 2], onda: { a: 0.7, w: 1.5, f: i * 2, eixo: 'y' } })),
      caixa(210.8, 219, 13, 11, { cor: 'lilas' }),
      caixa(219, 247, 13, 11, { y1: 2, cor: 'rosa', escorrega: 1, beira: 1 }),
      caixa(247, 268, 20, 2, { cor: 'verde', beira: 1 }),
    ],
    voltas: [[0, 0], [48.2, 0], [67.5, 0], [99, 0], [122, 4], [150.5, 4], [179, 4], [213.5, 11]],
    dicas: [[17, $t('Siga a esteira verde')], [48, $t('Saia do quadrado antes de cair')], [70, $t('O biscoito quebra: não pare')], [104, $t('Pule no vento')], [127, $t('Espere o martelo passar')], [154, $t('Pule o rolo de massa')], [182, $t('Suba quando o degrau descer')], [220, $t('Desvie das jujubas!')]],
    prensas: [54, 62].flatMap((s, i) => [-4.9, 0, 4.9].map((x, j) => ({ s, x, y: 0, w: 4.3, per: 2.7, f: ((i * 2 + j * 1.35) % 3) / 3 }))),
    ventos: [{ s0: 105.4, s1: 120, x: 0, w: 9, y: -4, ate: 6 }],
    martelos: [132, 138, 144].map((s, i) => ({ s, y: 4, alto: 9, a: 1.15, w: 2 + (i % 2) * 0.3, f: i * 2.2, r: 1.35 })),
    rolos: [{ s: 160.5, a: 3, w: 1.4, f: 0, x: 0, l: 5.9, r: 0.55, y: 4 }, { s: 169.5, a: 3.4, w: 1.6, f: 2, x: 0, l: 5.9, r: 0.55, y: 4 }],
    pinos: [[225, -3.6], [225, 3.6], [230.5, 0], [235.5, -4], [235.5, 2.6], [241, -0.8], [241, 5]].map(([s, x]) => ({ s, x, r: 1, alto: 1.7, forca: 6 })),
    bolas: [{ s: 23, x0: -9, x1: 9, dur: 2.6, cada: 2.1, r: 1.2, y: 0 }, { s: 37, x0: 9, x1: -9, dur: 2.6, cada: 1.9, r: 1.2, y: 0 }],
  },
  {
    // pouca gravidade: os pulos vão longe e demoram a descer
    nome: $t('Espaço'), tema: 'espaco', g: 12.5, chegada: 318, fim: 336,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'azul', beira: 1 }),
      disco(27, 0, 7, 0, { roda: 0.8 }), disco(46, 2.5, 7, 0, { roda: -1.1 }), disco(65, -2, 7, 0, { roda: 1.3 }),
      caixa(76, 84, 14, 0, { cor: 'rosa' }),
      caixa(84, 112, 14, 0, { cor: 'lilas' }),
      caixa(112, 118, 14, 0, { cor: 'verde' }),
      ...[0, 1, 2].map((i) => caixa(125 + i * 11, 130.5 + i * 11, 7, 0.4, { cor: ['laranja', 'amarelo'][i % 2], onda: { a: 5, w: 0.95, f: i * 1.8 } })),
      caixa(159.5, 168, 14, 1, { cor: 'azul' }),
      ...trilha(168, 1, 6, 4, 4.4),
      caixa(194.4, 203, 17, 1, { cor: 'rosa' }),
      caixa(203, 229, 15, 1, { cor: 'azul' }),
      caixa(229, 236, 14, 1, { cor: 'rosa' }),
      caixa(236, 239.5, 14, 1, { cor: 'verde', turbo: { vs: 17, vy: 11.5 } }),
      caixa(256, 272, 14, 3, { cor: 'lilas' }),
      caixa(272, 275.5, 14, 3, { cor: 'verde', turbo: { vs: 19, vy: 13 } }),
      caixa(302, 336, 20, 1, { cor: 'amarelo', beira: 1 }),
    ],
    voltas: [[0, 0], [42, 0], [61, 0, -2], [79, 0], [114.5, 0], [162, 1], [198, 1], [232, 1], [264, 3]],
    dicas: [[17, $t('Pouca gravidade: o pulo vai longe')], [84, $t('Olhe o chão: vai cair meteoro')], [117, $t('Mire na próxima plataforma')], [165, $t('Só alguns quadrados são de verdade')], [202, $t('Cuidado: eles te rebatem')], [233, $t('Pise na seta e voe!')]],
    meteoros: [{ s0: 87, s1: 110, larg: 11.5, cada: 0.4, r: 1.9, y: 0 }],
    pinos: [{ s: 46, x: 2.5, y: 0, r: 1.1, alto: 2.4, forca: 9 }, ...[[207.5, 0, 4.2, 1.1], [212.5, -4, 0, 0], [212.5, 4, 0, 0], [217, 0, 4.6, -1.3], [221.5, -3.4, 0, 0], [221.5, 3.4, 0, 0], [226, 0, 4.2, 1.5]].map(([s, x, a, w]) => ({ s, x, y: 1, a, w, r: 1.15, alto: 2.6, forca: 10 }))],
  },
]
for (const f of FASES) for (const k of ['voltas', 'giradores', 'martelos', 'paredes', 'bolas', 'prensas', 'ventos', 'jatos', 'rolos', 'pinos', 'meteoros']) f[k] ||= []
