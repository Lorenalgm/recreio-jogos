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
      caixa(78.4, 104, 7.4, 0, { cor: 'lilas' }),
      caixa(104, 110, 13, 0, { cor: 'rosa' }),
      disco(114.6, -2.5, 2.5, 0.2, { pula: 14.2 }), disco(120.6, 2.2, 2.4, 0.6, { pula: 14.2 }), disco(126.8, -1.6, 2.4, 1, { pula: 14.2 }), disco(132.6, 1.2, 2.7, 1.4, { pula: 14.2 }),
      caixa(135.2, 143, 14, 1.6, { cor: 'laranja' }),
      caixa(145.6, 154.6, 6.6, 1.8, { cor: 'verde', balanca: { a: 0.4, w: 1.7, f: 0 } }),
      caixa(157.8, 166.4, 6.2, 1.8, { cor: 'amarelo', balanca: { a: 0.44, w: 2, f: 2 } }),
      caixa(169.4, 176, 14, 2, { cor: 'rosa' }),
      caixa(176, 206, 14, 2, { y1: 10, cor: 'azul' }),
      caixa(206, 214, 13, 10, { cor: 'verde' }),
      caixa(214, 228, 3.6, 10, { cor: 'laranja', esteira: { a: 4.8, w: 1.2 }, tronco: 1 }),
      caixa(228, 232, 13, 10, { cor: 'amarelo' }),
      // escorregador em zigue-zague: cada pedaço fica de um lado
      caixa(232, 238, 9, 10, { y1: 7.818, cor: 'azul', escorrega: 1 }), caixa(238, 246, 5.4, 7.818, { x: -2.6, y1: 4.909, cor: 'lilas', escorrega: 1 }), caixa(246, 254, 5.4, 4.909, { x: 2.6, y1: 2, cor: 'azul', escorrega: 1 }),
      caixa(254, 275, 20, 2, { cor: 'verde', beira: 1 }),
    ],
    voltas: [[0, 0], [49.8, 0], [73.5, 0], [107, 0], [138.5, 1.6], [172, 2], [209, 10], [229.5, 10]],
    dicas: [[17, $t('Pule as barras')], [50, $t('Metade das portas é de mentira')], [79, $t('Passe quando a baleia parar')], [111, $t('Quica até o outro lado')], [144, $t('O barco balança: fique no meio')], [177, $t('Desvie das bolas')], [214, $t('O tronco puxa pro lado')], [234, $t('Desce, mas olhe a curva!')]],
    giradores: [{ s: 26, x: 0, y: 0, l: 6.6, w: 2, n: 2 }, { s: 38, x: -4.1, y: 0, l: 3.4, w: -2.9, n: 2 }, { s: 38, x: 4.1, y: 0, l: 3.4, w: 2.9, n: 2 }],
    paredes: [55, 62, 69],
    jatos: [82.6, 86.6, 90.6, 94.6, 98.6].map((s, i) => ({ s, y: 0, lado: i % 2 ? 1 : -1, r: 1.3, w: 7.4, per: 2, f: i * 0.41 })),
    bolas: [{ s0: 206, s1: 176, dur: 3, cada: 0.6, r: 1.45, larg: 10.4 }],
  },
  {
    nome: $t('Doceria'), tema: 'doceria', g: 25, chegada: 251, fim: 268,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'lilas', beira: 1 }),
      // três esteiras: uma ajuda, as outras puxam pra trás, e no meio do caminho trocam
      ...[[-5.4, -5.6], [0, 4.5], [5.4, -5.6]].map(([x, v]) => caixa(16, 30, 5.4, 0, { x, cor: v > 0 ? 'verde' : 'rosa', leva: v })),
      ...[[-5.4, 4.5], [0, -5.6], [5.4, 4.5]].map(([x, v]) => caixa(30, 44, 5.4, 0, { x, cor: v > 0 ? 'verde' : 'rosa', leva: v })),
      caixa(46.4, 70, 15, 0, { cor: 'amarelo' }),
      ...biscoitos(72, 0, 6, 4, 3.95, 3),
      caixa(96, 106, 14, 0, { cor: 'rosa' }),
      caixa(119, 127, 13, 4, { cor: 'laranja' }),
      caixa(127, 148, 6.6, 4, { cor: 'azul' }),
      caixa(148, 154, 13, 4, { cor: 'lilas' }),
      caixa(154, 176, 12, 4, { cor: 'amarelo' }),
      caixa(176, 182, 13, 4, { cor: 'rosa' }),
      ...[0, 1, 2, 3].map((i) => caixa(183.6 + i * 6.8, 188.6 + i * 6.8, 5.4, 5.5 + i * 1.6, { cor: ['verde', 'laranja'][i % 2], onda: { a: 0.9, w: 1.8, f: i * 2, eixo: 'y' } })),
      caixa(210.8, 219, 13, 11, { cor: 'lilas' }),
      caixa(219, 247, 13, 11, { y1: 2, cor: 'rosa', escorrega: 1, beira: 1 }),
      caixa(247, 268, 20, 2, { cor: 'verde', beira: 1 }),
    ],
    voltas: [[0, 0], [48.2, 0], [68, 0], [99, 0], [122, 4], [150.5, 4], [179, 4], [213.5, 11]],
    dicas: [[17, $t('Siga a esteira verde')], [48, $t('Saia do quadrado antes de cair')], [70, $t('O biscoito quebra: não pare')], [104, $t('Pule no vento')], [127, $t('Espere o martelo passar')], [154, $t('Pule o rolo de massa')], [182, $t('Suba quando o degrau descer')], [220, $t('Desvie das jujubas!')]],
    prensas: [52.5, 58.5, 64.5].flatMap((s, i) => [-4.9, 0, 4.9].map((x, j) => ({ s, x, y: 0, w: 4.3, per: 2.1, f: ((i * 2 + j * 1.35) % 3) / 3 }))),
    ventos: [{ s0: 105.4, s1: 120, x: 0, w: 9, y: -4, ate: 6 }],
    martelos: [131, 135.5, 140, 144.5].map((s, i) => ({ s, y: 4, alto: 9, a: 1.15, w: 2.5 + (i % 2) * 0.3, f: i * 2.2, r: 1.35 })),
    rolos: [{ s: 158.5, a: 2.4, w: 2, f: 0, x: 0, l: 5.9, r: 0.55, y: 4 }, { s: 165, a: 2.6, w: 2.3, f: 2, x: 0, l: 5.9, r: 0.55, y: 4 }, { s: 171.5, a: 2.6, w: 2.6, f: 4, x: 0, l: 5.9, r: 0.55, y: 4 }],
    pinos: [[224, -4.2], [224, 0], [224, 4.2], [228.5, 0, 4.4, 1.6], [233, -4.2], [233, 0.4], [233, 4.8], [237.5, 0, 4.4, -2], [242, -4.6], [242, -0.6], [242, 3.6]].map(([s, x, a, w]) => ({ s, x, a, w, r: 1.05, alto: 1.7, forca: 8 })),
    bolas: [{ s: 23, x0: -9, x1: 9, dur: 2.2, cada: 1.35, r: 1.25, y: 0 }, { s: 37, x0: 9, x1: -9, dur: 2.2, cada: 1.25, r: 1.25, y: 0 }],
  },
  {
    // pouca gravidade: os pulos vão longe e demoram a descer
    nome: $t('Espaço'), tema: 'espaco', g: 12.5, chegada: 318, fim: 336,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'azul', beira: 1 }),
      disco(26, 0, 5.8, 0, { roda: 1.2 }), disco(45, 3, 5.8, 0, { roda: -1.5 }), disco(64, -3, 5.8, 0, { roda: 1.8 }),
      caixa(76, 84, 14, 0, { cor: 'rosa' }),
      caixa(84, 112, 14, 0, { cor: 'lilas' }),
      caixa(112, 118, 14, 0, { cor: 'verde' }),
      ...[0, 1, 2].map((i) => caixa(125.4 + i * 11, 130.3 + i * 11, 6, 0.4, { cor: ['laranja', 'amarelo'][i % 2], onda: { a: 5, w: 1.05, f: i * 1.8 } })),
      caixa(159.5, 168, 14, 1, { cor: 'azul' }),
      ...trilha(168, 1, 6, 4, 4.4),
      caixa(194.4, 203, 17, 1, { cor: 'rosa' }),
      caixa(203, 229, 13, 1, { cor: 'azul' }),
      caixa(229, 236, 14, 1, { cor: 'rosa' }),
      caixa(236, 239.5, 14, 1, { cor: 'verde', turbo: { vs: 17, vy: 11.5 } }),
      caixa(256, 268, 8, 3, { cor: 'lilas' }), caixa(268, 272, 13, 3, { cor: 'rosa' }),
      caixa(272, 275.5, 14, 3, { cor: 'verde', turbo: { vs: 19, vy: 13 } }),
      caixa(304, 312, 9, 1, { cor: 'lilas' }), caixa(312, 336, 20, 1, { cor: 'amarelo', beira: 1 }),
    ],
    voltas: [[0, 0], [42, 0, 2], [61, 0, -3], [79, 0], [114.5, 0], [162, 1], [198, 1], [232, 1], [269.5, 3]],
    dicas: [[17, $t('Pouca gravidade: o pulo vai longe')], [84, $t('Olhe o chão: vai cair meteoro')], [117, $t('Mire na próxima plataforma')], [165, $t('Só alguns quadrados são de verdade')], [202, $t('Cuidado: eles te rebatem')], [233, $t('Pise na seta e voe!')]],
    meteoros: [{ s0: 87, s1: 110, larg: 11.5, cada: 0.24, r: 2.1, y: 0 }],
    pinos: [{ s: 45, x: 3, y: 0, r: 1.1, alto: 2.4, forca: 9 }, ...[[207.5, 0, 4.2, 1.7], [212.5, -4, 0, 0], [212.5, 4, 0, 0], [217, 0, 4.4, -2], [221.5, -3.4, 0, 0], [221.5, 3.4, 0, 0], [226, 0, 4.2, 2.3]].map(([s, x, a, w]) => ({ s, x, y: 1, a, w, r: 1.25, alto: 2.6, forca: 13 }))],
  },
  {
    nome: $t('Vulcão'), tema: 'vulcao', g: 25, chegada: 256, fim: 273,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'lilas', beira: 1 }),
      caixa(16, 46, 14, 0, { cor: 'azul' }),
      caixa(46, 52, 14, 0, { cor: 'verde' }),
      ...[[55.6, -2], [60.3, 1.6], [65, -1.4], [69.7, 2.4], [74.4, -0.6], [79.1, 1.8]].map(([s, x], i) => disco(s, x, 1.5, 0.3, { pedra: 1, onda: { a: 0.55, w: 1.7, f: i * 1.9, eixo: 'y' } })),
      caixa(81.8, 88, 14, 0, { cor: 'lilas' }),
      caixa(88, 112, 12, 0, { cor: 'azul', liso: 1 }),
      caixa(112, 118, 14, 0, { cor: 'verde' }),
      caixa(118, 126, 13, 0, { cor: 'amarelo' }),
      caixa(126, 135, 13, 5, { cor: 'azul', pe: 6 }),
      caixa(135, 144, 14, 10, { cor: 'lilas', pe: 7 }),
      caixa(144, 180, 11, 10, { cor: 'amarelo' }),
      caixa(180, 187, 14, 10, { cor: 'verde' }),
      // passarela: reta fina, travessa, reta fina do outro lado
      caixa(187, 195, 1.7, 10, { x: -3, cor: 'laranja', fina: 1 }), caixa(195, 197.2, 7.6, 10, { cor: 'rosa', fina: 1 }), caixa(197.2, 205.2, 1.7, 10, { x: 3, cor: 'laranja', fina: 1 }), caixa(205.2, 207.4, 7.6, 10, { cor: 'rosa', fina: 1 }), caixa(207.4, 216, 1.5, 10, { x: -1.5, cor: 'laranja', fina: 1 }),
      caixa(216, 223, 14, 10, { cor: 'azul' }),
      caixa(223, 251, 12, 10, { y1: 2, cor: 'lilas', escorrega: 1, beira: 1 }),
      caixa(251, 273, 20, 2, { cor: 'verde', beira: 1 }),
    ],
    voltas: [[0, 0], [49, 0], [85, 0], [115, 0], [140, 10], [183.5, 10], [219.5, 10]],
    dicas: [[17, $t('Ache a passagem no muro')], [51, $t('De pedra em pedra')], [88, $t('Saia do quadrado que acender')], [118, $t('Suba com o gêiser')], [143, $t('Corra! Vem pedra atrás de você')], [186, $t('Devagar na passarela')], [222, $t('Desce, e mire na passagem!')]],
    muros: [[23, 3.4, 4.6, 1.2], [31, 3.2, 4.8, -1.6], [39, 3, 4.8, 2], [232, 4.4, 3, 1.1], [240, 4, 3.4, -1.4], [247, 4, 3.6, 1.6]].map(([s, vao, a, w]) => ({ s, vao, a, w, larg: s > 200 ? 12 : 14 })),
    brasas: [{ s0: 88, x: 0, y: 0, lado: 4, linhas: 6, colunas: 3, per: 2.4 }],
    geiseres: [-4, 0, 4].flatMap((x, i) => [{ s: 123, x, y: 0, r: 1.3, per: 2.4, f: i / 3 }, { s: 132, x, y: 5, r: 1.3, per: 2.1, f: 0.5 - i / 3 }]),
    bolas: [{ s0: 144, s1: 181, dur: 3.5, cada: 1.5, r: 2.2, larg: 6.4 }],
  },
]
for (const f of FASES) for (const k of ['voltas', 'giradores', 'martelos', 'paredes', 'bolas', 'prensas', 'ventos', 'jatos', 'rolos', 'pinos', 'meteoros', 'muros', 'brasas', 'geiseres']) f[k] ||= []
