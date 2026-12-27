// As fases. Cada uma é só uma lista de peças: dá pra criar outra sem mexer na física nem no desenho.
//   s = distância da largada · x = lado (direita positivo) · y = altura
// chão:  caixa(s0, s1, largura, y, { x, y1 (rampa), onda, esteira, escorrega, tronco, some, cor })
//        disco(s, x, raio, y, { pula: força, roda: velocidade })
const caixa = (s0, s1, w, y0, o = {}) => ({ k: 'caixa', s0, s1, x: 0, w, y0, y1: o.y1 ?? y0, ...o })
const disco = (s, x, r, y, o = {}) => ({ k: 'disco', s, x, r, y, ...o })
// biscoitos: pisou, treme e cai; volta depois de uns segundos
const biscoitos = (s, y, linhas, colunas, passo, lado, id0 = 0) => { const l = []; for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) l.push(caixa(s + i * passo, s + i * passo + lado, lado, y, { x: (j - (colunas - 1) / 2) * passo, some: id0 + i * colunas + j, cor: ['amarelo', 'rosa', 'azul'][(i + j) % 3] })); return l }

export const FASES = [
  {
    nome: $t('Piscina'), tema: 'piscina', g: 25, chegada: 279, fim: 296,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'rosa', beira: 1 }),
      caixa(16, 50, 16, 0, { cor: 'amarelo' }),
      caixa(52.6, 88, 16, 0, { cor: 'azul' }),
      disco(92.6, -2.5, 2.5, 0.2, { pula: 14.2 }), disco(98.6, 2.2, 2.4, 0.6, { pula: 14.2 }), disco(104.8, -1.6, 2.4, 1, { pula: 14.2 }), disco(110.6, 1.2, 2.7, 1.4, { pula: 14.2 }),
      caixa(113.2, 125, 14, 1.6, { cor: 'laranja' }),
      caixa(125, 156, 8, 1.6, { y1: 2, cor: 'lilas' }),
      caixa(156, 164, 12, 2, { cor: 'rosa' }),
      ...[0, 1, 2].map((i) => caixa(166.3 + i * 7, 171.5 + i * 7, 6, 2, { cor: 'amarelo', onda: { a: 3.6, w: 1.15, f: i * 2.1 } })),
      caixa(187, 193, 14, 2, { cor: 'verde' }),
      caixa(193, 226, 14, 2, { y1: 10, cor: 'azul' }),
      caixa(226, 238, 13, 10, { cor: 'rosa' }),
      caixa(238, 250, 4, 10, { cor: 'laranja', esteira: { a: 3.4, w: 0.9 }, tronco: 1 }),
      caixa(250, 254, 10, 10, { cor: 'amarelo' }),
      caixa(254, 275, 9, 10, { y1: 2, cor: 'azul', escorrega: 1, beira: 1 }),
      caixa(275, 296, 20, 2, { cor: 'verde', beira: 1 }),
    ],
    voltas: [[0, 0], [54.5, 0], [84.5, 0], [118, 1.6], [159, 2], [189, 2], [229, 10], [251.5, 10]],
    giradores: [{ s: 25, x: 0, y: 0, l: 6.6, w: 1.7, n: 1 }, { s: 34, x: 0, y: 0, l: 6.6, w: -2.1, n: 1 }, { s: 43, x: 0, y: 0, l: 6.6, w: 1.5, n: 2 }, { s: 232, x: 0, y: 10, l: 6, w: 1.9, n: 2 }],
    martelos: [131, 138, 145, 152].map((s, i) => ({ s, y: 1.8, alto: 9, a: 1.15, w: 1.9 + (i % 2) * 0.3, f: i * 1.9, r: 1.35 })),
    dicas: [[17, $t('Pule as barras')], [55, $t('Metade das portas é de mentira')], [89, $t('Quica até o outro lado')], [126, $t('Espere o martelo passar')], [165, $t('Pule na hora certa')], [194, $t('Desvie das bolas')], [239, $t('O tronco puxa pro lado')], [256, $t('Desce!')]],
    paredes: [61, 69, 77],
    bolas: [{ s0: 226, s1: 193, dur: 4, cada: 0.85, r: 1.35, larg: 10.4 }],
  },
  {
    nome: $t('Doceria'), tema: 'doceria', g: 25, chegada: 268, fim: 285,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'lilas', beira: 1 }),
      // três esteiras: uma ajuda, as outras puxam pra trás, e no meio do caminho trocam
      ...[[-5.4, -4.5], [0, 4.5], [5.4, -4.5]].map(([x, v]) => caixa(16, 30, 5.4, 0, { x, cor: v > 0 ? 'verde' : 'rosa', leva: v })),
      ...[[-5.4, 4.5], [0, -4.5], [5.4, 4.5]].map(([x, v]) => caixa(30, 44, 5.4, 0, { x, cor: v > 0 ? 'verde' : 'rosa', leva: v })),
      caixa(46.4, 76, 15, 0, { cor: 'amarelo' }),
      ...biscoitos(78, 0, 6, 5, 3.9, 3.4),
      caixa(102, 112, 14, 0, { cor: 'rosa' }),
      caixa(125, 134, 13, 4, { cor: 'laranja' }),
      caixa(134, 160, 8, 4, { cor: 'azul' }),
      caixa(160, 168, 12, 4, { cor: 'lilas' }),
      ...[0, 1, 2].map((i) => caixa(170.3 + i * 7, 175.5 + i * 7, 6.4, 4.2, { cor: 'verde', onda: { a: 1.3, w: 1.5, f: i * 2, eixo: 'y' } })),
      caixa(191, 197, 14, 4, { cor: 'rosa' }),
      caixa(197, 226, 14, 4, { y1: 11, cor: 'amarelo' }),
      caixa(226, 238, 13, 11, { cor: 'lilas' }),
      caixa(238, 264, 10, 11, { y1: 2, cor: 'rosa', escorrega: 1, beira: 1 }),
      caixa(264, 285, 20, 2, { cor: 'verde', beira: 1 }),
    ],
    voltas: [[0, 0], [48.5, 0], [74, 0], [105, 0], [128, 4], [163, 4], [193, 4], [229, 11]],
    dicas: [[17, $t('Siga a esteira verde')], [47, $t('Saia do quadrado antes de cair')], [77, $t('O biscoito quebra: não pare')], [110, $t('Pule no vento')], [135, $t('Espere o martelo passar')], [169, $t('Pule quando estiver embaixo')], [198, $t('Desvie das bolas')], [240, $t('Desce!')]],
    prensas: [53, 60, 67].flatMap((s, i) => [-4.9, 0, 4.9].map((x, j) => ({ s, x, y: 0, w: 4.3, per: 2.7, f: ((i * 2 + j * 1.35) % 3) / 3 }))),
    ventos: [{ s0: 111.4, s1: 126, x: 0, w: 9, y: -4, ate: 6 }],
    martelos: [140, 147, 154].map((s, i) => ({ s, y: 4, alto: 9, a: 1.15, w: 2 + (i % 2) * 0.3, f: i * 2.2, r: 1.35 })),
    giradores: [{ s: 232, x: 0, y: 11, l: 6, w: -1.9, n: 2 }],
    bolas: [{ s0: 226, s1: 197, dur: 3.6, cada: 0.95, r: 1.35, larg: 10.4 }, { s: 23, x0: -9, x1: 9, dur: 2.6, cada: 2.1, r: 1.2, y: 0 }, { s: 37, x0: 9, x1: -9, dur: 2.6, cada: 1.9, r: 1.2, y: 0 }],
  },
  {
    // pouca gravidade: os pulos vão longe e demoram a descer
    nome: $t('Espaço'), tema: 'espaco', g: 12.5, chegada: 323, fim: 340,
    chao: [
      caixa(0, 16, 18, 0, { cor: 'azul', beira: 1 }),
      disco(27, 0, 7, 0, { roda: 0.8 }), disco(46, 2.5, 7, 0, { roda: -1 }), disco(65, -2, 7, 0, { roda: 0.9 }),
      caixa(76, 84, 14, 0, { cor: 'rosa' }),
      caixa(84, 114, 14, 0, { cor: 'lilas' }),
      ...[0, 1, 2, 3].map((i) => caixa(121 + i * 11, 126.5 + i * 11, 7, 0.4, { cor: ['verde', 'amarelo'][i % 2], onda: { a: 5, w: 0.95, f: i * 1.8 } })),
      caixa(165, 174, 14, 1, { cor: 'azul' }),
      ...biscoitos(178, 1, 5, 4, 5.4, 4.2),
      caixa(208, 216, 14, 1, { cor: 'rosa' }),
      disco(224, -1.5, 3.9, 1.6, { pula: 10.4 }), disco(235, 2, 3, 3.6, { pula: 10.4 }), disco(246, -1, 3.2, 5.6, { pula: 10.4 }),
      caixa(252, 263, 14, 7.4, { cor: 'laranja' }),
      caixa(263, 286, 9, 7.4, { cor: 'lilas' }),
      caixa(286, 292, 12, 7.4, { cor: 'rosa' }),
      caixa(292, 319, 10, 7.4, { y1: 1, cor: 'azul', escorrega: 1, beira: 1 }),
      caixa(319, 340, 20, 1, { cor: 'verde', beira: 1 }),
    ],
    voltas: [[0, 0], [44, 0], [79, 0], [168, 1], [211, 1], [256, 7.4], [288.5, 7.4]],
    dicas: [[17, $t('Pouca gravidade: o pulo vai longe')], [85, $t('Desvie das bolas')], [115, $t('Mire na próxima plataforma')], [175, $t('O chão some: não pare')], [218, $t('Quica até lá em cima')], [264, $t('Espere o martelo passar')], [293, $t('Desce!')]],
    giradores: [{ s: 27, x: 0, y: 0, l: 5.4, w: -1.1, n: 1 }, { s: 65, x: -2, y: 0, l: 5.4, w: 1.5, n: 1 }],
    martelos: [268, 275, 282].map((s, i) => ({ s, y: 7.4, alto: 9.4, a: 1.15, w: 1.8 + (i % 2) * 0.35, f: i * 2.1, r: 1.35 })),
    bolas: [{ s0: 114, s1: 84, dur: 3.4, cada: 0.7, r: 1.35, larg: 11 }],
  },
]
for (const f of FASES) for (const k of ['voltas', 'giradores', 'martelos', 'paredes', 'bolas', 'prensas', 'ventos']) f[k] ||= []
