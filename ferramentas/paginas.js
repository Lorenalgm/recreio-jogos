// Escreve as páginas de texto (jogos, sobre e privacidade) em português e inglês, mais o sitemap.xml.
// Mudou um texto aqui? Rode `npm run paginas` e suba também o que mudou em public/.
const fs = require('fs'), path = require('path');
const SITE = 'https://recreio.games', PUBLICO = path.join(__dirname, '../public'), CLIENTE = 'ca-pub-5631356681027970';
const ROTAS = {
  corrida: ['corrida/', 'en/race/'], gincana: ['gincana/', 'en/field-day/'], arena: ['arena/', 'en/dawn-in-the-arena/'], interditado: ['interditado/', 'en/shut-down/'], minibox: ['minibox/', 'en/corner-shop/'],
  sobre: ['sobre/', 'en/about/'], privacidade: ['privacidade/', 'en/privacy/'],
};
const NOMES = [{ corrida: 'Corrida', gincana: 'Gincana', arena: 'Amanhecer na Arena', interditado: 'Interditado', minibox: 'Minibox' }, { corrida: 'Race', gincana: 'Field Day', arena: 'Dawn in the Arena', interditado: 'Shut Down', minibox: 'Corner Shop' }];
const foto = (n, alt, legenda) => `<figure><img src="/imagens/${n}.webp" width="1200" height="750" loading="lazy" alt="${alt}"><figcaption>${legenda}</figcaption></figure>`;
const tabela = l => `<div class="rola"><table>${l.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</table></div>`;

const JOGOS = {
  corrida: { fundo: '#ffce2e', foto: 'corrida', pt: {
    titulo: 'Corrida: jogo de carro online pra jogar com os amigos', resumo: 'Como jogar a Corrida do Recreio Games: controles, os dois mapas, os três carros e como ganhar turbo.',
    chamada: 'Corrida de carro com rampa, bola gigante no meio da pista e turbo pra quem faz a curva direito.', alt: 'Carro amarelo na pista, com cones à esquerda e uma bola gigante à frente',
    ficha: [['Pessoas', 'De 1 a 12'], ['Voltas', 'De 1 a 5'], ['Mapas', '2'], ['Onde', 'Computador e celular']],
    corpo: `<h2>Como funciona</h2>
<p>Cada pessoa escolhe um carro e uma cor e vai pro grid. Quem chegou primeiro escolhe o mapa, o número de voltas e dá a largada. Ganha quem cruzar a linha antes.</p>
<p>Se a prova já começou quando você entrar, tudo bem: seu carro larga atrás do último. Dá pra treinar sem ninguém também.</p>
<h2>Controles</h2>${tabela([['Computador', 'Setas ou WASD pra acelerar, frear e virar'], ['Celular', 'Botões na tela. O jogo cabe em pé ou deitado']])}
<h2>Os carros</h2>${tabela([['Cometa GT', 'O mais rápido nas retas. Escorrega mais na curva'], ['Maré Rally', 'O que mais segura na curva. É o mais lento na reta'], ['Raio RS', 'Arranca melhor, bom pra se recuperar de uma batida']])}
<h2>De onde vem o turbo</h2>
<ul><li><b>Largada:</b> acelere quando aparecer o 1.</li><li><b>Curva:</b> segure pra dentro até as faíscas ficarem laranja e solte.</li><li><b>Setas no chão:</b> dão o turbo mais longo.</li><li><b>Estrelas:</b> dão um empurrão curto. Algumas só dá pra pegar no ar.</li><li><b>Rampas:</b> um salto bem longo dá um empurrão na chegada ao chão.</li><li><b>Vácuo:</b> andar atrás de outro carro puxa o seu.</li></ul>
<p>Cone e bola tiram quase toda a sua velocidade, e você perde o turbo que tinha. Sair do asfalto também segura o carro.</p>
<h2>Os mapas</h2>
<h3>Morro da Escola</h3><p>Sobe o morro, passa por um viaduto e volta por uma ponte de madeira em cima do lago. São 1.720 metros por volta.</p>
${foto('corrida-bola', 'Bola de futebol gigante atravessando a pista', 'No Morro da Escola, a bola atravessa de um lado pro outro. Espere ela abrir.')}
<h3>Beira-rio</h3><p>Fim de tarde, palmeiras, palafitas e um trapiche comprido, onde a pista é mais apertada. São 1.800 metros por volta.</p>
${foto('corrida-rio', 'Largada do mapa Beira-rio ao entardecer', 'Largada do Beira-rio.')}
<h2>Dicas pra primeira corrida</h2>
<ul><li>Comece com o Maré Rally se estiver batendo muito.</li><li>Quando a pista se divide, cada lado tem um prêmio diferente: estrelas ou turbo.</li><li>Está travando? No canto da tela, troque os gráficos pra Desempenho.</li></ul>` },
  en: {
    titulo: 'Race: an online car race to play with friends', resumo: 'How to play Race on Recreio Games: controls, both tracks, the three cars and how to get a boost.',
    chamada: 'A car race with ramps, giant balls crossing the track and a boost for anyone who takes corners well.', alt: 'Yellow car on the track, with cones on the left and a giant ball ahead',
    ficha: [['Players', '1 to 12'], ['Laps', '1 to 5'], ['Tracks', '2'], ['Plays on', 'Computer and phone']],
    corpo: `<h2>How it works</h2>
<p>Everyone picks a car and a color and heads to the grid. Whoever got there first chooses the track and the number of laps, then starts the race. First across the line wins.</p>
<p>If the race is already on when you join, your car starts behind the last one. You can also practice alone.</p>
<h2>Controls</h2>${tabela([['Computer', 'Arrow keys or WASD to accelerate, brake and steer'], ['Phone', 'On-screen buttons, upright or sideways']])}
<h2>The cars</h2>${tabela([['Comet GT', 'Fastest on straights, slides more in corners'], ['Tide Rally', 'Best grip in corners, slowest on straights'], ['Bolt RS', 'Best acceleration, good for recovering from a crash']])}
<h2>Where boosts come from</h2>
<ul><li><b>Start:</b> hit the gas when the 1 appears.</li><li><b>Corners:</b> hold the turn until the sparks go orange, then let go.</li><li><b>Arrows on the ground:</b> the longest boost.</li><li><b>Stars:</b> a short push. Some can only be reached in the air.</li><li><b>Ramps:</b> a long jump gives you a push when you land.</li><li><b>Slipstream:</b> driving behind another car pulls yours along.</li></ul>
<p>Cones and balls take away most of your speed and any boost you had. Leaving the asphalt slows you down too.</p>
<h2>The tracks</h2>
<h3>School Hill</h3><p>Climbs the hill, crosses a viaduct and comes back over a wooden bridge on the lake. One lap is 1,720 meters.</p>
${foto('corrida-bola', 'Giant soccer ball crossing the track', 'The ball rolls from side to side. Wait for the gap.')}
<h3>Riverside</h3><p>Sunset, palm trees, stilt houses and a long boardwalk where the track gets narrower. One lap is 1,800 meters.</p>
${foto('corrida-rio', 'Starting line of the Riverside track at sunset', 'The Riverside starting line.')}
<h2>Tips for your first race</h2>
<ul><li>Start with the Tide Rally if you keep crashing.</li><li>When the track splits, each side has a different prize: stars or a boost.</li><li>Running slowly? Switch the graphics to Performance in the corner of the screen.</li></ul>` } },

  gincana: { fundo: '#ff8fb1', foto: 'gincana-piscina', pt: {
    titulo: 'Gincana: corrida de obstáculos online com os amigos', resumo: 'Como jogar a Gincana do Recreio Games: controles, pontos e o que tem em cada uma das quatro pistas de obstáculos.',
    chamada: 'Doze na largada, quatro pistas de obstáculos. Quem cai volta pro último ponto e continua.', alt: 'Bonequinhos correndo entre barras giratórias sobre uma piscina',
    ficha: [['Pessoas', 'De 1 a 12'], ['Quem falta', 'Vira bot'], ['Pistas', '4'], ['Onde', 'Computador e celular']],
    corpo: `<h2>Como funciona</h2>
<p>Todo mundo larga junto e corre até o fim da pista. Sempre são 12 na largada: os lugares que sobram ficam com bots. Dá pra jogar uma pista só ou as quatro em sequência, valendo pontos.</p>
<p>Caiu? Você volta no último ponto de volta que passou, marcado na barra do alto da tela.</p>
<h2>Controles</h2>${tabela([['Computador', 'Setas ou WASD pra correr, Espaço pra pular'], ['Celular', 'Direcional na esquerda e botão Pular na direita'], ['Peixinho', 'Aperte o pulo de novo no ar pra ir mais longe']])}
<h2>Pontos nas quatro pistas</h2>
<p>O 1º lugar de cada pista faz 15 pontos: 12 pela posição e mais 3 pela vitória. O 2º faz 11, o 3º faz 10 e assim por diante, até 1 ponto pro último. Vence quem somar mais no fim.</p>
<h2>As pistas</h2>
<h3>Piscina</h3><p>Barras que giram, um barco que balança e um tronco que rola pro lado. Tem também uma parede de portas, e metade delas é de mentira. Deixe alguém ir na frente pra descobrir quais.</p>
<h3>Doceria</h3><p>Siga a esteira verde, que empurra pra frente. O biscoito quebra depois que alguém pisa, então não pare em cima dele. Nos martelos, espere passar.</p>
${foto('gincana-doceria', 'Pista de doces com marshmallows que descem do alto', 'A Doceria.')}
<h3>Espaço</h3><p>A gravidade é menor e o pulo vai longe. Cuidado pra não passar da plataforma. Olhe o chão: ele mostra onde o meteoro vai cair.</p>
${foto('gincana-espaco', 'Plataformas redondas no espaço', 'O Espaço, entre uma plataforma e outra.')}
<h3>Vulcão</h3><p>Ache a passagem nos muros, pule de pedra em pedra e saia do quadrado quando ele acender. Perto do fim vem uma pedra rolando atrás de você.</p>
${foto('gincana-vulcao', 'Bonequinhos pulando pedras sobre a lava', 'As pedras do Vulcão.')}
<h2>Dicas</h2>
<ul><li>Na largada fica todo mundo embolado. Abrir pro lado costuma valer mais que ir pelo meio.</li><li>O peixinho ajuda a alcançar uma beirada, mas cair deitado te atrasa.</li></ul>` },
  en: {
    titulo: 'Field Day: an online obstacle race to play with friends', resumo: 'How to play Field Day on Recreio Games: controls, scoring and what to expect in each of the four obstacle courses.',
    chamada: 'Twelve at the start, four obstacle courses. If you fall, you go back to the last checkpoint and keep going.', alt: 'Little characters running between spinning bars above a pool',
    ficha: [['Players', '1 to 12'], ['Empty spots', 'Filled by bots'], ['Courses', '4'], ['Plays on', 'Computer and phone']],
    corpo: `<h2>How it works</h2>
<p>Everyone starts together and runs to the end of the course. There are always 12 at the start: bots take the spots that are left. You can play a single course or all four in a row for points.</p>
<p>If you fall, you go back to the last checkpoint you passed. They are marked on the bar at the top of the screen.</p>
<h2>Controls</h2>${tabela([['Computer', 'Arrow keys or WASD to run, Space to jump'], ['Phone', 'Stick on the left, Jump button on the right'], ['Dive', 'Press jump again in the air to go further']])}
<h2>Scoring across the four courses</h2>
<p>First place in each course gets 15 points: 12 for the position plus 3 for the win. Second gets 11, third gets 10, and so on down to 1 point for last. The highest total wins.</p>
<h2>The courses</h2>
<h3>Pool</h3><p>Spinning bars, a rocking boat and a log that rolls sideways. There is also a wall of doors, and half of them are fake. Let someone go ahead to find out which.</p>
<h3>Candy shop</h3><p>Follow the green conveyor, which pushes you forward. Cookies break after someone steps on them, so don't stop there. At the hammers, wait for the swing to pass.</p>
${foto('gincana-doceria', 'Candy course with marshmallows coming down from above', 'The candy shop.')}
<h3>Space</h3><p>Gravity is lower and jumps go far, so be careful not to overshoot. Watch the ground: it shows where the meteor will land.</p>
${foto('gincana-espaco', 'Round platforms in space', 'Between platforms in Space.')}
<h3>Volcano</h3><p>Find the gap in the walls, hop from rock to rock and leave a square when it lights up. Near the end, a boulder comes rolling after you.</p>
${foto('gincana-vulcao', 'Characters jumping across rocks over lava', 'The rocks in the Volcano.')}
<h2>Tips</h2>
<ul><li>Everyone bunches up at the start. Going wide usually beats going through the middle.</li><li>A dive helps you reach a ledge, but landing flat slows you down.</li></ul>` } },

  arena: { fundo: '#15233f', letra: '#fff', foto: 'arena', pt: {
    titulo: 'Amanhecer na Arena: jogo de sobrevivência online', resumo: 'Como jogar Amanhecer na Arena: controles, comida e água, missões, aliados e o que acontece em cada fase da partida.',
    chamada: '48 entram numa arena em 3D e só um sai. Tem que achar arma, água, comida e, se der, um aliado.', alt: 'Campo de flores ao amanhecer, com uma montanha ao fundo',
    ficha: [['Pessoas', 'De 1 a 12'], ['Quem falta pra 48', 'Vira bot'], ['Partida', 'Uns 10 minutos'], ['Onde', 'Computador e celular']],
    corpo: `<h2>Como funciona</h2>
<p>A partida começa às 5h41 da manhã, com 48 participantes em círculo. Até 12 são da sua sala e o resto é bot. Vence quem ficar por último.</p>
<p>Dá pra entrar com a partida rolando: você assume o lugar de um dos bots que ainda estão de pé.</p>
<h2>O que você precisa cuidar</h2>
<ul><li><b>Vida:</b> recupere com bandagem. Cabem três na mochila.</li><li><b>Fôlego:</b> gasta quando você corre.</li><li><b>Água:</b> beba nas fontes e encha o cantil. A água do rio faz mal.</li><li><b>Comida:</b> procure pão e as árvores cor-de-rosa, que dão fruta.</li></ul>
<h2>Controles no computador</h2>${tabela([['WASD', 'Andar'], ['Mouse', 'Olhar em volta. Clique pra golpear, segure e solte o botão direito pra lançar'], ['Shift', 'Correr'], ['Espaço', 'Pular'], ['C', 'Agachar'], ['Q', 'Desviar'], ['E', 'Pegar'], ['F', 'Curar'], ['Z', 'Dar ordem pro aliado'], ['1 a 5', 'Trocar de arma'], ['H', 'Abrir a ajuda']])}
<p>No celular, o lado esquerdo da tela anda e o direito olha em volta. Os outros comandos são botões.</p>
<h2>Armas</h2>
<p>Tem faca, machado, lança e arco. As primeiras ficam no centro da arena, onde todo mundo também vai. Você carrega duas por vez, e o arco leva até 12 flechas.</p>
<h2>Missões e aliados</h2>
<p>Durante a partida aparecem missões, como acender três tochas, colher ervas ou abrir o baú das ruínas. Quem cumpre ganha prêmio.</p>
<p>Às vezes é um rival ferido pedindo bandagem. Se você ajudar, ele pode virar seu aliado e lutar do seu lado. Só que no fim só um pode vencer.</p>
<h2>As fases da partida</h2>
<ul><li><b>Tempestade:</b> vem da borda e vai fechando. Vá pro centro.</li><li><b>Bruma rosa:</b> desce da montanha e tira vida. Vá pro outro lado.</li><li><b>Arena menor:</b> o espaço encolhe e os rivais ficam mais perto.</li><li><b>Bestantes:</b> criaturas que atacam quem estiver perto. Elas não entram na água.</li><li><b>Duelo final:</b> quem sobrou se encontra no centro.</li></ul>
<h2>Dicas</h2>
<ul><li>Agachado no capim, é mais fácil passar sem ser visto.</li><li>O radar no canto mostra onde tem gente.</li><li>Não precisa derrubar ninguém pra vencer. Dá pra ganhar escondido.</li></ul>` },
  en: {
    titulo: 'Dawn in the Arena: an online survival game', resumo: 'How to play Dawn in the Arena: controls, food and water, missions, allies and what happens in each stage of the game.',
    chamada: '48 people walk into a 3D arena and only one walks out. Find a weapon, water, food and maybe an ally.', alt: 'Field of flowers at sunrise with a mountain in the background',
    ficha: [['Players', '1 to 12'], ['The rest of the 48', 'Bots'], ['Game length', 'About 10 minutes'], ['Plays on', 'Computer and phone']],
    corpo: `<h2>How it works</h2>
<p>The game starts at 5:41 in the morning with 48 contestants in a circle. Up to 12 are from your room and the rest are bots. The last one standing wins.</p>
<p>You can join a game in progress: you take over one of the bots still standing.</p>
<h2>What to keep an eye on</h2>
<ul><li><b>Health:</b> heal with bandages. You can carry three.</li><li><b>Stamina:</b> runs down as you sprint.</li><li><b>Water:</b> drink at the fountains and fill your flask. River water makes you sick.</li><li><b>Food:</b> look for bread and for the pink trees, which bear fruit.</li></ul>
<h2>Controls on a computer</h2>${tabela([['WASD', 'Walk'], ['Mouse', 'Look around. Click to hit, hold and release the right button to throw'], ['Shift', 'Run'], ['Space', 'Jump'], ['C', 'Crouch'], ['Q', 'Dodge'], ['E', 'Pick up'], ['F', 'Heal'], ['Z', 'Give your ally an order'], ['1 to 5', 'Switch weapons'], ['H', 'Open help']])}
<p>On a phone, the left side of the screen walks and the right side looks around. Everything else is a button.</p>
<h2>Weapons</h2>
<p>There are knives, axes, spears and bows. The first ones are at the center of the arena, where everyone else is going too. You can carry two at a time, and the bow holds up to 12 arrows.</p>
<h2>Missions and allies</h2>
<p>Missions show up during the game, such as lighting three torches, picking herbs or opening the chest in the ruins. Finish one and you get a prize.</p>
<p>Sometimes it's a wounded rival asking for a bandage. If you help, they may become your ally and fight alongside you. In the end, though, only one can win.</p>
<h2>Stages of the game</h2>
<ul><li><b>Storm:</b> closes in from the edge. Head for the center.</li><li><b>Pink mist:</b> comes down the mountain and drains health. Go to the other side.</li><li><b>Smaller arena:</b> the space shrinks and rivals get closer.</li><li><b>Beasts:</b> creatures that attack anyone nearby. They don't go into the water.</li><li><b>Final duel:</b> whoever is left meets at the center.</li></ul>
<h2>Tips</h2>
<ul><li>Crouching in tall grass makes it easier to go unseen.</li><li>The radar in the corner shows where people are.</li><li>You don't have to take anyone down to win. Hiding works too.</li></ul>` } },

  interditado: { fundo: '#0f1f1c', letra: '#fbf7ec', foto: 'interditado', pt: {
    titulo: 'Interditado: jogo de descobrir o impostor na cozinha', resumo: 'Como jogar Interditado: o que faz a equipe da cozinha, o que faz a vigilância disfarçada, como funciona a votação e quantas pessoas precisa.',
    chamada: 'A equipe corre pra arrumar um restaurante caindo aos pedaços. Só que alguém ali é da vigilância sanitária.', alt: 'Cozinheira vista de cima dentro de um círculo de luz, com o resto do restaurante no escuro',
    ficha: [['Pessoas', 'De 4 a 12'], ['Falta gente?', 'Bots completam até 6'], ['Vigilância', '1 pessoa, ou 2 a partir de 8 jogadores'], ['Onde', 'Computador e celular']],
    corpo: `<h2>Como funciona</h2>
<p>No começo, cada pessoa descobre em segredo de que lado está. A <b>cozinha</b> quer arrumar o restaurante da Dona Cida. A <b>vigilância</b> está disfarçada de cozinheiro e quer juntar multas pra fechar o lugar.</p>
<p>Você só enxerga um círculo pequeno em volta de você. O resto fica escuro, então nem sempre dá pra saber quem estava onde.</p>
<h2>Se você é da cozinha</h2>
<p>Siga os símbolos na borda do círculo e arrume o que encontrar: rato, lixo, gordura, comida estragada, pia entupida, geladeira quente e louça espalhada. Cada conserto enche um pouco da barra verde. Se ela encher, a cozinha ganha.</p>
<p>Fogo precisa de duas pessoas perto, e vocês têm uns 20 segundos. Se ninguém apagar, vira multa.</p>
<h2>Se você é da vigilância</h2>
<p>Fotografe a bagunça sem ninguém ver. Cada foto vira uma multa e deixa um papel no chão. São 4 multas pra fechar o restaurante, ou 7 quando tem 8 pessoas ou mais.</p>
<p>Depois de uma foto, tem que esperar pra tirar outra. Você também pode apagar a luz ou soltar três ratos. E arrume alguma coisa de vez em quando, porque quem nunca arruma nada fica suspeito.</p>
${foto('interditado-escuro', 'Tela quase toda escura, com um círculo de luz menor', 'Sem luz, o círculo diminui. O quadro pra religar fica no escritório.')}
<h2>A votação</h2>
<p>Achou uma multa no chão? Chame todo mundo. A sineta do salão também chama, uma vez por pessoa. Vocês têm 45 segundos pra conversar e votar em quem demitir, ou pular.</p>
<p>Se der empate, ninguém sai. Se a pessoa demitida era da cozinha, o restaurante leva mais uma multa. Quem sai vira rato e continua andando pela cozinha.</p>
<h2>Quem ganha</h2>
${tabela([['Cozinha', 'Enche a barra verde ou demite toda a vigilância'], ['Vigilância', 'Completa as multas ou fica em número igual ao da cozinha']])}
<h2>Controles</h2>${tabela([['Computador', 'Setas, WASD ou segurar o clique pra andar. As ações aparecem em botões na tela, com a tecla de cada uma'], ['Celular', 'Arraste o dedo em qualquer lugar pra andar']])}
<h2>Dicas</h2>
<ul><li>Preste atenção em quem saía da sala quando o papel apareceu.</li><li>Andar em dupla protege os dois, e ainda ajuda se pegar fogo.</li><li>Com 4 ou 5 pessoas a partida é rápida. A partir de 8 a conversa fica melhor.</li></ul>` },
  en: {
    titulo: 'Shut Down: find the impostor in the kitchen', resumo: 'How to play Shut Down: what the kitchen crew does, what the undercover inspector does, how voting works and how many people you need.',
    chamada: 'The crew rushes to fix up a restaurant that is falling apart. But someone in there works for the health inspection.', alt: 'A cook seen from above inside a circle of light, with the rest of the restaurant in the dark',
    ficha: [['Players', '4 to 12'], ['Short on people?', 'Bots fill in up to 6'], ['Inspectors', '1, or 2 with 8 or more players'], ['Plays on', 'Computer and phone']],
    corpo: `<h2>How it works</h2>
<p>At the start, everyone secretly learns which side they are on. The <b>kitchen</b> wants to clean up Dona Cida's restaurant. The <b>inspector</b> is disguised as a cook and wants to collect enough fines to shut it down.</p>
<p>You only see a small circle around you. Everything else is dark, so you can't always tell who was where.</p>
<h2>If you're in the kitchen</h2>
<p>Follow the symbols on the edge of the circle and fix what you find: rats, trash, grease, spoiled food, clogged sinks, warm fridges and scattered dishes. Every fix fills the green bar a little. If it fills up, the kitchen wins.</p>
<p>Fires need two people nearby, and you have about 20 seconds. If nobody puts it out, it becomes a fine.</p>
<h2>If you're the inspector</h2>
<p>Take photos of the mess without being seen. Each photo becomes a fine and leaves a paper on the floor. It takes 4 fines to close the restaurant, or 7 with 8 or more players.</p>
<p>After a photo you have to wait before taking another. You can also cut the lights or release three rats. Fix something now and then, because someone who never helps looks suspicious.</p>
${foto('interditado-escuro', 'Mostly dark screen with a smaller circle of light', 'With the lights out, the circle shrinks. The switch is in the office.')}
<h2>Voting</h2>
<p>Found a fine on the floor? Call everyone. The bell in the dining room also works, once per person. You have 45 seconds to talk and vote on who gets fired, or skip.</p>
<p>In a tie, nobody leaves. If the person fired was from the kitchen, the restaurant gets one more fine. Whoever is fired turns into a rat and keeps running around.</p>
<h2>Who wins</h2>
${tabela([['Kitchen', 'Fills the green bar or fires every inspector'], ['Inspectors', 'Collect all the fines or match the kitchen in number']])}
<h2>Controls</h2>${tabela([['Computer', 'Arrow keys, WASD or hold the mouse button to walk. Actions show up as on-screen buttons, each with its key'], ['Phone', 'Drag your finger anywhere to walk']])}
<h2>Tips</h2>
<ul><li>Pay attention to who was leaving the room when the paper showed up.</li><li>Walking in pairs protects both of you, and helps if a fire starts.</li><li>With 4 or 5 people games are quick. With 8 or more the arguing gets better.</li></ul>` } },

  minibox: { fundo: '#ffe341', foto: 'minibox', pt: {
    titulo: 'Minibox: jogo de mercadinho online pra tocar com os amigos', resumo: 'Como jogar o Minibox do Recreio Games: repor prateleira, assar pão, atender no caixa, decorar e fazer a loja crescer.',
    chamada: 'Um mercadinho de bairro pra turma tocar junta. Reponha, atenda no caixa e arrume a loja do seu jeito.', alt: 'Mercadinho visto de cima, com prateleiras, enfeites e fregueses de cestinha na mão',
    ficha: [['Pessoas', 'De 1 a 8'], ['Um dia', 'Uns 3 minutos'], ['Todo mundo', 'No mesmo time'], ['Onde', 'Computador e celular']],
    corpo: `<h2>Como funciona</h2>
<p>O freguês entra de cestinha, pega o que quer e vai pra fila. A loja precisa ter o produto e alguém no caixa. Quem espera demais vai embora, e a série de atendimentos volta pro zero.</p>
<p>No fim do dia as moedas vão pro cofre, e a turma decide o que comprar. A loja fica guardada no aparelho de quem abriu a sala.</p>
<h2>Controles</h2>${tabela([['Toque ou clique', 'A pessoa anda até lá e faz o que precisa. Toque em mais coisas pra formar uma fila de tarefas'], ['Teclado', 'Setas ou WASD pra andar, Espaço pra usar o que está perto'], ['Arrumando', 'Arraste os móveis. Eles encaixam no quadriculado do chão']])}
<h2>O que tem pra fazer</h2>
<ul><li><b>Repor:</b> toque numa prateleira vazia. A caixa vem do estoque.</li><li><b>Caixa:</b> toque quando o produto passar na luz vermelha. Na mosca vale mais.</li><li><b>Pão e açaí:</b> ligue a máquina e tire quando o círculo ficar verde. No ponto rende 3 a mais. Se esquecer, estraga.</li><li><b>Limpar:</b> toque no rodo que aparece em cima da poça, antes que alguém escorregue.</li><li><b>Fiado:</b> às vezes o freguês esquece a carteira. Quem anota pode receber com juros amanhã, ou nunca mais ver o dinheiro.</li></ul>
<h2>Arrumar a loja</h2>
<p>Com a loja fechada, dá pra comprar móveis e enfeites e escolher o lugar de cada um. O espaço é pouco: junte bem as coisas pra caber mais, sem tampar a passagem. Quando não couber mais nada, aumente a loja.</p>
<p>Enfeite dá charme. Quanto mais charme, mais gente entra e mais calma fica a fila. Dá pra trocar também a cor da parede e do piso.</p>
${foto('minibox-noite', 'A mesma loja maior e à noite, com lâmpadas acesas e letreiro', 'Uma loja já crescida, no fim do dia.')}
<h2>Imprevistos</h2>
<p>A partir do segundo dia pode chover, faltar luz ou a escola soltar todo mundo de uma vez. Quando chove, quem entra molhado deixa poça na porta. O aviso sai na noite anterior.</p>
<h2>Dicas</h2>
<ul><li>Deixe perto do estoque o que vende mais.</li><li>Com mais gente, deixe uma pessoa fixa no caixa.</li><li>Faça carinho no gato: a fila fica mais calma.</li><li>Quando o fiscal aparecer, olhe o chão.</li></ul>` },
  en: {
    titulo: 'Corner Shop: an online shop game to run with friends', resumo: 'How to play Corner Shop on Recreio Games: restock shelves, bake bread, work the register, decorate and grow your shop.',
    chamada: 'A little neighborhood shop to run together. Restock, work the register and arrange it your way.', alt: 'Small shop seen from above, with shelves, decorations and customers carrying baskets',
    ficha: [['Players', '1 to 8'], ['One day', 'About 3 minutes'], ['Everyone', 'On the same team'], ['Plays on', 'Computer and phone']],
    corpo: `<h2>How it works</h2>
<p>Customers walk in with a basket, grab what they want and line up. You need stock and someone at the register. Anyone who waits too long leaves, and your streak goes back to zero.</p>
<p>At the end of the day the coins go into the safe and you decide what to buy. The shop is saved on the device of whoever opened the room.</p>
<h2>Controls</h2>${tabela([['Tap or click', 'Your character walks there and does the job. Tap more things to line up tasks'], ['Keyboard', 'Arrow keys or WASD to walk, Space to use what is nearby'], ['Arranging', 'Drag the furniture. It snaps to the grid on the floor']])}
<h2>Things to do</h2>
<ul><li><b>Restock:</b> tap an empty shelf. The box comes from the stock pile.</li><li><b>Register:</b> tap when the product crosses the red light. Dead center is worth more.</li><li><b>Bread and açaí:</b> start the machine and take it out when the circle turns green. Right on time gives you 3 extra. Forget it and it spoils.</li><li><b>Mop:</b> tap the mop that shows up over a puddle before someone slips.</li><li><b>Credit:</b> sometimes a customer forgets their wallet. Write it down and you may get paid with interest tomorrow, or never.</li></ul>
<h2>Arranging the shop</h2>
<p>While the shop is closed you can buy furniture and decorations and choose where each one goes. Space is tight: pack things well to fit more without blocking the way. When nothing else fits, make the shop bigger.</p>
<p>Decorations add charm. More charm brings more people in and keeps the line calmer. You can change the walls and the floor too.</p>
${foto('minibox-noite', 'The same shop, bigger and at night, with the lights and sign on', 'A grown-up shop at the end of the day.')}
<h2>Surprises</h2>
<p>From day two on there may be rain, a power cut or a whole school getting out at once. When it rains, wet customers leave puddles by the door. You get a hint the night before.</p>
<h2>Tips</h2>
<ul><li>Keep your best sellers close to the stock pile.</li><li>With more people, keep one at the register.</li><li>Pet the cat: the line calms down.</li><li>When the inspector shows up, check the floor.</li></ul>` } },
};

const TEXTOS = {
  sobre: { pt: { titulo: 'Sobre o Recreio Games', resumo: 'O que é o Recreio Games, quem faz e como falar com a gente.', corpo: `<h1>Sobre o Recreio Games</h1>
<p>O Recreio Games é um site de jogos online pra jogar com os amigos. Você cria uma sala, manda o link e todo mundo se encontra num pátio de escola. Dali vocês escolhem o jogo juntos.</p>
<p>É de graça, roda no navegador e não pede cadastro.</p>
${foto('patio', 'Pátio visto de cima, com quadra, amarelinha e bonequinhos', 'O pátio. Entre um jogo e outro dá pra jogar bola e pular amarelinha.')}
<h2>Quem faz</h2>
<p>O site é um projeto independente da <a href="https://github.com/Lorenalgm">Lorena</a>, que fez os jogos e o pátio. A ideia é ter o que jogar com a turma numa confraternização ou numa chamada, sem instalar nada.</p>
<h2>Como o site se mantém</h2>
<p>Com contribuições pelo café, que fica na barraquinha do pátio, e com anúncios. Os anúncios nunca aparecem durante uma partida.</p>
<h2>Contato</h2>
<p>Achou um erro, tem uma ideia de jogo ou uma dúvida sobre privacidade? Fale com a Lorena <a href="https://github.com/Lorenalgm">pelo GitHub</a>.</p>` },
  en: { titulo: 'About Recreio Games', resumo: 'What Recreio Games is, who makes it and how to get in touch.', corpo: `<h1>About Recreio Games</h1>
<p>Recreio Games is a site with online games to play with friends. You create a room, send the link and everyone meets in a schoolyard. From there you pick a game together.</p>
<p>It's free, runs in the browser and doesn't ask you to sign up. "Recreio" is what recess is called in Brazil.</p>
${foto('patio', 'Schoolyard seen from above, with a court, hopscotch and little characters', 'The yard. Between games you can kick a ball around or play hopscotch.')}
<h2>Who makes it</h2>
<p>The site is an independent project by <a href="https://github.com/Lorenalgm">Lorena</a>, who made the games and the yard. The idea is to have something to play with your group at a party or on a call, with nothing to install.</p>
<h2>How the site is paid for</h2>
<p>With coffee contributions, at the stand in the yard, and with ads. Ads never show up during a game.</p>
<h2>Contact</h2>
<p>Found a bug, have an idea for a game or a question about privacy? Reach Lorena <a href="https://github.com/Lorenalgm">on GitHub</a>.</p>` } },

  privacidade: { pt: { titulo: 'Privacidade no Recreio Games', resumo: 'Quais dados o Recreio Games usa, por quanto tempo, e como funcionam os cookies dos anúncios do Google.', corpo: `<h1>Privacidade</h1>
<p>Atualizado em 31 de dezembro de 2026.</p>
<p>O Recreio Games não tem cadastro e não pede e-mail, telefone nem senha. Esta página explica o que o site usa pra funcionar e o que o Google usa pra mostrar anúncios.</p>
<h2>O que você escreve no site</h2>
<p>O nome, a cor e o chapéu que você escolhe aparecem pra quem está na mesma sala, e as mensagens do chat também. Não precisa ser o seu nome de verdade. Evite mandar informação pessoal no chat.</p>
<p>Esses dados passam pelo nosso servidor só pra chegar às outras pessoas. Eles ficam na memória enquanto a sala existe e não são gravados num banco de dados. Se a sala já teve partida, o placar e a lista de quem entrou e saiu ficam guardados por meia hora depois que a última pessoa sai.</p>
<h2>O que fica no seu navegador</h2>
<p>O site guarda no seu aparelho o nome, a cor, o chapéu, o idioma, algumas preferências dos jogos e a sua loja do Minibox, pra você não ter que escolher tudo de novo. Pra apagar, limpe os dados do site no navegador.</p>
<h2>Endereço IP</h2>
<p>O servidor usa o endereço IP pra limitar o excesso de conexões e impedir que alguém fique tentando adivinhar códigos de sala. Isso fica só na memória. A empresa que hospeda o site também pode registrar acessos por segurança.</p>
<h2>Contagem de visitas</h2>
<p>O site usa o Umami pra contar visitas, sem cookies. Ele registra a página, o site de onde você veio, o país, o idioma e o tipo de aparelho, e também o que foi usado: sala criada, jogo escolhido, convite, jogo aberto, quanto durou, quantas pessoas jogaram e cliques no café. Como em qualquer acesso, o Umami recebe o seu endereço IP. O seu nome, o chat e o código da sala não são enviados.</p>
<h2>Anúncios e cookies do Google</h2>
<p>O site usa o Google AdSense. O Google e outras empresas parceiras podem usar cookies pra mostrar anúncios com base nas suas visitas a este e a outros sites, e pra medir se os anúncios funcionam.</p>
<ul><li>Pra desligar os anúncios personalizados do Google, abra <a href="https://adssettings.google.com">adssettings.google.com</a>.</li><li>Pra ver as opções de outras empresas, abra <a href="https://www.aboutads.info/choices">aboutads.info/choices</a>.</li><li>O Google explica <a href="https://policies.google.com/technologies/partner-sites?hl=pt-BR">como usa os dados de sites parceiros</a>.</li></ul>
<h2>Outros serviços</h2>
<p>Alguns jogos baixam uma biblioteca de desenho em 3D do jsDelivr, que recebe o seu endereço IP, como acontece em qualquer download. O Pix é feito no aplicativo do seu banco e o Buy Me a Coffee abre em outro site. O Recreio Games não recebe os dados do seu cartão.</p>
<h2>Crianças</h2>
<p>O chat é livre entre as pessoas da mesma sala. Crianças devem jogar com a companhia de um adulto responsável e em salas com gente conhecida.</p>
<h2>Seus direitos</h2>
<p>Pela Lei Geral de Proteção de Dados, você pode perguntar que dados seus existem aqui e pedir pra apagar. O contato está na página <a href="/sobre/">Sobre</a>. Se esta política mudar, a data lá em cima muda junto.</p>` },
  en: { titulo: 'Privacy at Recreio Games', resumo: 'What data Recreio Games uses, for how long, and how cookies from Google ads work.', corpo: `<h1>Privacy</h1>
<p>Updated December 31, 2026.</p>
<p>Recreio Games has no accounts and doesn't ask for an email, phone number or password. This page explains what the site uses to work and what Google uses to show ads.</p>
<h2>What you write on the site</h2>
<p>The name, color and hat you choose are visible to people in the same room, and so are chat messages. It doesn't have to be your real name. Avoid sharing personal information in the chat.</p>
<p>This data goes through our server only to reach the other people. It stays in memory while the room exists and isn't saved to a database. If the room has had a game, the scores and the list of who came and went are kept for half an hour after the last person leaves.</p>
<h2>What stays in your browser</h2>
<p>The site saves your name, color, hat, language, a few game preferences and your Corner Shop on your device so you don't have to choose everything again. To erase them, clear the site's data in your browser.</p>
<h2>IP address</h2>
<p>The server uses your IP address to limit excessive connections and stop people from guessing room codes. It is only kept in memory. The company that hosts the site may also log visits for security.</p>
<h2>Visit counts</h2>
<p>The site uses Umami to count visits, without cookies. It records the page, the site you came from, your country, language and type of device, and what was used: rooms created, games picked, invites, games opened, how long they lasted, how many people played and clicks on the coffee button. As with any request, Umami receives your IP address. Your name, the chat and the room code are not sent.</p>
<h2>Google ads and cookies</h2>
<p>The site uses Google AdSense. Google and other partner companies may use cookies to show ads based on your visits to this and other sites, and to measure how ads perform.</p>
<ul><li>To turn off personalized Google ads, go to <a href="https://adssettings.google.com">adssettings.google.com</a>.</li><li>For choices from other companies, go to <a href="https://www.aboutads.info/choices">aboutads.info/choices</a>.</li><li>Google explains <a href="https://policies.google.com/technologies/partner-sites">how it uses data from partner sites</a>.</li></ul>
<h2>Other services</h2>
<p>Some games download a 3D drawing library from jsDelivr, which receives your IP address, as with any download. Pix payments happen in your bank's app, and Buy Me a Coffee opens on another site. Recreio Games never receives your card details.</p>
<h2>Children</h2>
<p>Chat is open between people in the same room. Children should play with a responsible adult around and in rooms with people they know.</p>
<h2>Your rights</h2>
<p>You can ask what data about you exists here and ask for it to be erased. Contact details are on the <a href="/en/about/">About</a> page. If this policy changes, the date at the top changes too.</p>` } },
};

function pagina(id, i, miolo, d, foto, anuncio) {
  const en = i === 1, u = k => '/' + ROTAS[k][i], casa = en ? '/?lang=en' : '/?lang=pt';
  return `<!DOCTYPE html>
<html lang="${en ? 'en-US' : 'pt-BR'}">
<head>
<meta charset="utf-8">
<!-- feito por ferramentas/paginas.js: mude o texto lá -->
<title>${d.titulo}${d.titulo.includes('Recreio') ? '' : ' | Recreio Games'}</title>
<meta name="description" content="${d.resumo}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="${SITE}${u(id)}">
<link rel="alternate" hreflang="pt-BR" href="${SITE}/${ROTAS[id][0]}">
<link rel="alternate" hreflang="en" href="${SITE}/${ROTAS[id][1]}">
<meta property="og:title" content="${d.titulo}">
<meta property="og:description" content="${d.resumo}">
<meta property="og:image" content="${SITE}/imagens/${foto}.webp">
<link rel="icon" href="/icone.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icone-180.png">
<link rel="stylesheet" href="/paginas.css">
${anuncio ? `<meta name="google-adsense-account" content="${CLIENTE}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENTE}" crossorigin="anonymous"></script>
` : ''}<script src="/medir.js"></script>
<script defer src="https://cloud.umami.is/script.js" data-website-id="d09a0e9a-6dc7-44c2-a0d0-40dbe1e03755" data-domains="recreio.games,www.recreio.games" data-before-send="antesDeMedir"></script>
</head>
<body class="pagina">
<header><a class="marca" href="${casa}">Recreio Games</a><a class="lingua" lang="${en ? 'pt-BR' : 'en'}" href="/${ROTAS[id][en ? 0 : 1]}">${en ? 'Português' : 'English'}</a></header>
<main>
${miolo}
</main>
<footer class="pe"><b>Recreio Games</b>${Object.keys(JOGOS).map(k => `<a href="${u(k)}">${NOMES[i][k]}</a>`).join('')}<a href="${u('sobre')}">${en ? 'About and contact' : 'Sobre e contato'}</a><a href="${u('privacidade')}">${en ? 'Privacy' : 'Privacidade'}</a></footer>
${anuncio ? '<script src="/apoio.js"></script>\n<script src="/paginas.js"></script>\n' : ''}</body>
</html>
`;
}
const gravar = (rota, t) => { const a = path.join(PUBLICO, rota); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, t); };

for (const [i, l] of ['pt', 'en'].entries()) {
  const en = l === 'en';
  for (const id in JOGOS) {
    const j = JOGOS[id], d = j[l];
    gravar(ROTAS[id][i] + 'index.html', pagina(id, i, `<div class="capa-jogo" style="--fundo:${j.fundo}${j.letra ? ';--letra:' + j.letra : ''}"><div><h1>${NOMES[i][id]}</h1><p>${d.chamada}</p><a class="botao" href="/?lang=${l}&amp;jogo=${id}">${en ? 'Play now' : 'Jogar agora'}</a></div><img src="/imagens/${j.foto}.webp" width="1200" height="750" alt="${d.alt}"></div>
<dl class="ficha">${d.ficha.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
<article class="texto">
${d.corpo}
<h2>${en ? 'Other games' : 'Os outros jogos'}</h2>
<p class="outros">${Object.keys(JOGOS).filter(k => k !== id).map(k => `<a href="/${ROTAS[k][i]}">${NOMES[i][k]}</a>`).join('')}</p>
</article>
<div class="anuncio"></div>`, d, j.foto, true));
  }
  for (const id in TEXTOS) gravar(ROTAS[id][i] + 'index.html', pagina(id, i, `<article class="texto">\n${TEXTOS[id][l].corpo}\n</article>`, TEXTOS[id][l], 'patio', false));
}
gravar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...Object.values(ROTAS).flat()].map(r => `<url><loc>${SITE}/${r}</loc></url>`).join('\n')}
</urlset>
`);
