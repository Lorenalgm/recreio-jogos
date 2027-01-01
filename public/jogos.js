// O acervo. Cada jogo ganha um lugar no pátio, na ordem desta lista.
//
//   id       curto, sem espaço
//   nome     aparece pintado no chão e na lista
//   chamada  uma linha
//   desenho  'pista' | 'clareira' | 'gincana' | 'cozinha' | 'minibox' | 'arvore' | 'palco' (círculo com a inicial, serve pra qualquer jogo)
//   cor      cor do chão (só no 'palco')
//   deitado  true se no celular fica melhor com a tela deitada: o site sugere virar
//   url      endereço do jogo; enquanto estiver vazio, abre a tela "ainda não ligado"
//
// O jogo abre dentro do site com ?sala=...&nome=...&cor=...&chapeu=... no endereço, e não precisa de servidor próprio:
// quem faz a rede é o Recreio. O jogo só conversa com a página que o abriu.
//
//   parent.postMessage({ tipo: 'sala:oi' }, '*')                        "carreguei, me diz quem está aqui"
//   parent.postMessage({ tipo: 'sala:enviar', para: null, d: {...} }, '*')   manda pra sala (ou para: [ids])
//   parent.postMessage({ tipo: 'recreio:resultado', texto: 'Ganhei!', lugar: 1 }, '*')
//        fala no chat e entra no placar da sala. Mande uma vez por pessoa, no fim da partida. lugar: 1, 2, 3... ou 0 se não terminou;
//        em jogo de time, venceu: true ou false no lugar de lugar. Sem os dois, só fala no chat; sem texto, só entra no placar
//   parent.postMessage({ tipo: 'recreio:chat', aberto: true }, '*')     no celular o chat fica recolhido; isso abre ou fecha
//   parent.postMessage({ tipo: 'recreio:sair' }, '*')                   volta pro pátio
//
//   addEventListener('message', e => {
//     e.data.tipo === 'sala:gente'   { eu, gente: [ids em ordem de chegada] }
//     e.data.tipo === 'sala:msg'     { de, d }
//   })
//
// Cada recado pode ter até 4 KB, e umas 30 vezes por segundo no máximo.
window.JOGOS = [
  { id: 'interditado', nome: $t('Interditado'), chamada: $t('Quem na cozinha é da vigilância? De 4 a 12 pessoas.'), desenho: 'cozinha', url: 'jogos/interditado/index.html' },
  { id: 'arena',    nome: $t('Amanhecer na Arena'), curto: $t('Arena'), chamada: $t('48 entram, um sai. Uns 10 minutos.'), desenho: 'clareira', url: 'jogos/arena/index.html', deitado: true },
  { id: 'minibox', nome: $t('Minibox'), chamada: $t('Toquem um mercadinho juntos. De 1 a 8 pessoas, dias de 3 minutos.'), desenho: 'minibox', url: 'jogos/minibox/index.html', deitado: true },
  { id: 'gincana',  nome: $t('Gincana'),  chamada: $t('Quatro pistas de obstáculos valendo pontos. Sempre 12 na largada.'), desenho: 'gincana', url: 'jogos/gincana/index.html', deitado: true },
  { id: 'corrida',  nome: $t('Corrida'),  chamada: $t('Dois mapas, até 12 na mesma pista, de 1 a 5 voltas.'), desenho: 'pista', url: 'jogos/corrida/index.html', deitado: true },
  { id: 'nozes', nome: $t('Só Nozes'), chamada: $t('Escale, pegue a noz e volte pra toca. Um mapa atrás do outro, sem fim.'), desenho: 'arvore', url: 'jogos/nozes/index.html', deitado: true },
];
