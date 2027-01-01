// Os mapas: 40 corpos de largura, y pra cima. Bloco: [x, y, largura, altura, tipo]. Quem mexer aqui roda ferramentas/nozes-teste.mjs,
// que confere se dá pra terminar cada mapa com e sem escalar.
const galhos = (...l) => l.map(([x, y, w = 3]) => [x, y - .4, w, .4, 'galho'])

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
