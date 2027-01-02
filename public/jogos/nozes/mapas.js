// Os mapas: 40 corpos de largura, y pra cima. Bloco: [x, y, largura, altura, tipo]. Quem mexer aqui roda ferramentas/nozes-teste.mjs,
// que confere se dá pra terminar cada mapa com e sem escalar.
const galhos = (...l) => l.map(([x, y, w = 3]) => [x, y - .4, w, .4, 'galho'])
const mola = (x, y, w = 2.2) => [x, y, w, .6, 'mola']

export const TREINO = {
  id: 'treino', tema: 'campo', nome: $t('Parede de treino'), ini: [14, 2.5],
  nozes: [[6.2, 12.5], [21.5, 14.5], [33.3, 15.5]],
  blocos: [[0, 0, 40, 2, 'terra'], [5, 2, 2.4, 10, 'hera'], [20, 2, 3, 12], [26, 2, 1.6, 5, 'gelo'], [31, 4.5, 1, 10], [34.6, 2, 1.2, 13], ...galhos([32, 15, 2.6])],
  placas: [[6.2, $t('Hera')], [21.5, $t('Casca')], [26.8, $t('Gelo')], [33.3, $t('Chaminé')]],
}

// atrás do menu: uma partidinha que não acaba, com alguém escalando o tronco da direita
export const ABERTURA = {
  id: 'menu', tema: 'outono', nome: '', muro: 31, ini: [9.5, 2.5], noz: [28.2, 2.5], toca: [9.5, 2],
  blocos: [[0, 0, 40, 2, 'terra'], [2.5, 2, 4.5, 24], [31, 2, 5, 24], ...galhos([7, 5.4, 3.2], [28.6, 9.5, 2.4], [7, 10.6, 2.4])],
}

export const MAPAS = [
  { id: 'carvalho', tema: 'outono', nome: $t('Carvalho velho'), ini: [3, 2.5], noz: [20, 15.5], toca: [3, 2],
    dica: $t('A noz está na copa. Suba pelo tronco ou pelos galhos do outro lado.'),
    blocos: [[0, 0, 40, 2, 'terra'], [18, 4.5, 4, 10.5], ...galhos([33, 3.6], [29, 5.2], [33, 6.8], [29, 8.4], [25, 10], [29, 11.6], [24, 13.2])] },
  { id: 'poco', tema: 'caverna', nome: $t('Poço da noz'), ini: [3, 8.5], noz: [22, 1.5], toca: [37, 8],
    dica: $t('Descer é fácil. Para sair com a noz, use o pilar ou a hera.'),
    blocos: [[0, 0, 14, 8, 'terra'], [14, 0, 12, 1, 'terra'], [26, 0, 14, 8, 'terra'], [18, 3.5, 2, 5.5], [25.6, 1, .4, 7, 'hera']] },
  { id: 'vento', tema: 'montanha', nome: $t('Vale do vento'), ini: [3, 12.5], noz: [16, 5.5], toca: [37, 9], vento: { x0: 18.8, x1: 26, topo: 13 },
    dica: $t('No ar, aperte pulo e segure: abre o rabo por um instante. No vento, ele sobe.'),
    blocos: [[0, 0, 7, 12, 'terra'], [13.5, 0, 5, 5, 'terra'], [27, 0, 13, 9, 'terra']] },
  { id: 'ponte', tema: 'lago', nome: $t('Ponte do empurrão'), colide: true, ini: [3, 7.5], noz: [36.5, 7.5], toca: [3, 7],
    dica: $t('Aqui os esquilos se esbarram. Passe por cima ou segure firme.'),
    blocos: [[0, 0, 8, 7, 'terra'], [32, 0, 8, 7, 'terra'], ...galhos([8, 7, 7.3], [17.2, 7, 5.8], [24.9, 7, 7.1]), [19.2, 7, 1.6, 1.2]] },
  { id: 'chamine', tema: 'cidade', nome: $t('Entre as torres'), ini: [3, 2.5], noz: [17.3, 14.6], toca: [37, 2],
    dica: $t('No vão entre as torres, pule de uma parede para a outra.'),
    blocos: [[0, 0, 40, 2, 'terra'], [13, 4, 3.5, 10], [18.1, 4, 3.5, 10], ...galhos([9, 3.6], [5.5, 5.2], [9, 6.8], [5.5, 8.4], [9, 10], [5.5, 11.6], [9, 13.1], [16.5, 14, 1.6])] },
  { id: 'cogumelos', tema: 'mata', nome: $t('Cogumelos'), ini: [3, 6.5], noz: [21.6, 9.4], toca: [37, 6],
    dica: $t('Os cogumelos arremessam você. Mire no próximo ainda no ar.'),
    blocos: [[0, 0, 6, 6, 'terra'], mola(8.6, 3.4), mola(14.5, 3.4), mola(20.5, 3.4), ...galhos([26, 7.4]), [33, 0, 7, 6, 'terra']] },
  { id: 'geleira', tema: 'inverno', nome: $t('Muro de gelo'), ini: [3, 3.5], noz: [20.2, 3.5], toca: [36.5, 3],
    dica: $t('No gelo ninguém se segura. Use os galhos e o cogumelo.'),
    blocos: [[0, 0, 15, 3, 'terra'], [15, 0, 2.6, 10.5, 'gelo'], [17.6, 0, 8.8, 3, 'terra'], [26.4, 0, 2.6, 8.4, 'gelo'], [29, 0, 11, 3, 'terra'], ...galhos([10.5, 4.6], [7, 6.2], [10.5, 7.8], [7, 9.3], [10.5, 10.6]), mola(22.6, 3.5)] },
  { id: 'formigueiro', tema: 'caverna', nome: $t('Formigueiro'), ini: [24, 10.7], noz: [17, 1.5], toca: [24, 10.2],
    dica: $t('A noz está no fundo. Na volta, suba pelas paredes das pontas.'),
    blocos: [[0, 0, 40, 1, 'terra'], [0, 1, 1.5, 12.5, 'terra'], [38.5, 1, 1.5, 12.5, 'terra'], [1.5, 5, 30, .9, 'terra'], [8, 9.3, 30.5, .9, 'terra'], [1.5, 5.9, .4, 6.6, 'hera']] },
  { id: 'gemeos', tema: 'campo', nome: $t('Troncos gêmeos'), ini: [3, 2.5], noz: [19.2, 2.5], toca: [36.5, 2],
    dica: $t('A noz caiu entre os troncos. Entre por cima e saia pela hera.'),
    blocos: [[0, 0, 40, 2, 'terra'], [12, 2, 2.4, 9], [24, 2, 2.4, 9, 'hera'], ...galhos([8, 3.6], [4.5, 5.2], [8, 6.8], [4.5, 8.4], [8, 9.9], [17.4, 3.6], [20, 5.2], [17, 6.8], [20, 8.4], [17, 9.9])] },
  { id: 'planador', tema: 'montanha', nome: $t('Voo do esquilo'), ini: [3, 15], noz: [21.2, 8.5], toca: [37, 4],
    dica: $t('Pule e, no ar, segure pulo para planar até o próximo pico.'),
    blocos: [[0, 0, 6, 14.5, 'terra'], [12, 0, 2.6, 11, 'terra'], [20, 0, 2.4, 8, 'terra'], [28, 0, 2.6, 5, 'terra'], [34.5, 0, 5.5, 4, 'terra']] },
  { id: 'ventania', tema: 'inverno', nome: $t('Ventania'), ini: [3, 3.5], noz: [20, 13.6], toca: [37, 7], vento: { x0: 16.6, x1: 23.4, topo: 14.5 },
    dica: $t('Espere o vento e plane nele até o alto, ou escale o tronco.'),
    blocos: [[0, 0, 14.5, 3, 'terra'], [11, 5.4, 2, 7], ...galhos([18, 13, 4]), [26, 0, 14, 7, 'terra']] },
  { id: 'travessia', tema: 'lago', nome: $t('Travessia do lago'), colide: true, ini: [3, 4.5], noz: [37, 4.5], toca: [3, 4],
    dica: $t('Aqui os esquilos se esbarram. Cuidado com quem volta.'),
    blocos: [[0, 0, 6, 4, 'terra'], ...galhos([8, 3.8, 3.4], [13.4, 4.2, 3], [18.2, 3.8, 3.8], [24, 4.2, 3], [28.8, 3.8, 3.4]), [34, 0, 6, 4, 'terra']] },
  { id: 'telhados', tema: 'cidade', nome: $t('Telhados'), ini: [3, 6.5], noz: [28, 10.5], toca: [20, 5],
    dica: $t('A noz está no telhado mais alto. A toca fica no mais baixo.'),
    blocos: [[0, 0, 7, 6, 'terra'], [9.8, 0, 5, 8.4, 'terra'], [17.4, 0, 5.2, 5, 'terra'], [25.6, 0, 5, 10, 'terra'], [33.6, 0, 6.4, 7, 'terra'], ...galhos([7, 7.3, 1.6], [22.6, 6.7, 1.6], [24, 8.3, 1.6])] },
  { id: 'cipos', tema: 'mata', nome: $t('Cipós'), ini: [3, 7.5], noz: [24.5, 14], toca: [37, 8],
    dica: $t('Embaixo não tem chão. Passe de um cipó para o outro.'),
    blocos: [[0, 0, 7, 7, 'terra'], [11, 4, 1, 8, 'hera'], [17.5, 4.5, 1, 8.5, 'hera'], [24, 5, 1, 8.5, 'hera'], [31, 0, 9, 8, 'terra']] },
]

// colide: os esquilos se esbarram (só alguns mapas). mestre: tem Esquilo Mestre (só alguns, quando a sala tiver gente)
// terra é chão por cima e casca dos lados. espelho: o mapa todo ao contrário
export function monta(m, espelho = false) {
  const X = (x) => espelho ? 40 - x : x, P = (p) => p && [X(p[0]), p[1]]
  return {
    ...m, espelho, ini: P(m.ini), noz: P(m.noz), toca: P(m.toca), nozes: m.nozes?.map(P),
    vento: m.vento && { ...m.vento, x0: espelho ? 40 - m.vento.x1 : m.vento.x0, x1: espelho ? 40 - m.vento.x0 : m.vento.x1 },
    R: m.blocos.map(([x, y, w, h, t = 'casca']) => ({ x: espelho ? 40 - x - w : x, y, w, h, t: t === 'terra' ? 'casca' : t, terra: t === 'terra' })),
  }
}
// 4 s com vento, 4 s sem
export const ventando = (t) => t % 8 < 4
