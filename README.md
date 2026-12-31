# Recreio Games

Pátio online que serve de lobby e de acervo de jogos.

    npm install
    npm start        # http://localhost:3000

`/?jogo=corrida` abre a entrada com um jogo já marcado. As páginas de cada jogo usam isso.

Crie uma sala numa aba e abra o link dela em outra pra ver duas pessoas.

- `public/jogos.js`: a lista de jogos. Preencha `url` pra ligar um jogo.
- `public/jogos/<nome>/`: um jogo por pasta, cada um com o próprio `index.html`.
- `public/jogos/comum.js`: a conversa com o Recreio, que todos os jogos usam.
- `public/jogos/qualidade.js`: resolução que se ajusta sozinha nos jogos 3D.
- `public/patio.js`: desenho, bonecos, bola, chat e rodas.
- `public/rede.js`: conexão.
- `public/som.js`: libera o som no celular (iPhone, principalmente). Todo jogo com som carrega este arquivo antes dos outros.
- `public/apoio.js`: café por Pix e o espaço de anúncio, que só aparece fora dos jogos.
- `public/diario.js`: entradas, saídas e resultados da sala. O placar sai daqui.
- `public/jogos/interditado/historia.js`: os quadros que explicam o Interditado na primeira vez.
- `public/index.html`: a entrada e, embaixo dela, a apresentação dos jogos. O visual dessa parte está em `public/paginas.css`.
- `ferramentas/paginas.js`: o texto das páginas de cada jogo, sobre e privacidade, em português e inglês. Depois de mudar, rode `npm run paginas`.
- `server.js`: serve o site e repassa o estado de quem está online. Não grava nada.

Só se entra numa sala: criando uma, digitando o código de 4 letras ou abrindo o link `/?sala=CÓDIGO`.
Cada sala é um pátio separado, com até 60 pessoas, e some quando a última sai.
Se já teve partida, o placar fica guardado por meia hora pra quem voltar com o mesmo código. No `server.js` a sala se chama "turma".

Hospedagem: precisa de um serviço que rode Node com WebSocket (Render, Railway, Fly).
O estado fica na memória, então use uma instância só.

Pra trocar o nome: `NOME` em `patio.js` e o `<title>` do `index.html`.

## Português e inglês

O site abre no idioma do navegador, e a pessoa pode trocar na entrada. Quem não usa português vê em inglês. `?lang=en` ou `?lang=pt` no endereço força um dos dois.

- O texto fica em português no código, dentro de `$t('...')` ou ``$t`Faltam ${n} provas` ``.
- O inglês fica em `public/ingles.js`, com a frase em português como chave. Frase sem tradução aparece em português.
- Mudou uma frase no código? Mude a chave no `ingles.js` também.

## Colocar um jogo novo

1. Crie `public/jogos/<nome>/index.html`. O jogo é uma página comum, sem build.
2. Adicione uma linha em `public/jogos.js`, com `url: 'jogos/<nome>/index.html'`. Ele ganha um lugar no pátio.
3. Pra ser multiplayer, troque recados com o Recreio por `postMessage`. O formato está no topo do `jogos.js`, e `jogos/comum.js` já faz essa parte (`jogos/gincana/sala.js` é o exemplo mais curto).

Os jogos só podem carregar coisas daqui, a three.js do jsdelivr e as fontes do Google. Pra usar outro endereço, libere em `CSP_JOGOS`, no `server.js`.

O `url` também pode ser um endereço de outro site.

## Fase nova na Gincana

Cada fase é uma lista de peças em `public/jogos/gincana/fases.js`: chão, giradores, martelos, portas, bolas, prensas, ventos, jatos, rolos, pinos, meteoros, muros, brasas e gêiseres. Cada obstáculo mora numa fase só, e entre um e o próximo tem sempre um ponto de volta (`voltas`). Copie uma, mude os números e ela já aparece na escolha e no circuito.

## O Minibox

- `loja.js`: produtos, móveis, enfeites, melhorias, fregueses, preços e a planta (o que cabe onde e por onde dá pra andar). Os números que mudam a dificuldade estão aqui e no começo do `regras.js`.
- `regras.js`: o dia da loja. Roda só no aparelho de quem conduz a sala e não desenha nada, então dá pra simular no Node.
- `produtos.js` e `moveis.js`: os modelos 3D, feitos no código. `cena.js` monta a loja, a luz do dia e a chuva.
- `arruma.js`: o modo de comprar, arrastar, girar e pintar.
- `jogo.js`: toque, fila de tarefas, balões e telas. `caixa.js` é o leitor, `som.js` a guitarrada.
- Os bonecos vêm de `jogos/gincana/boneco.js`. A loja fica no `localStorage` de quem abriu a sala.

Produto novo: uma linha em `PRODUTOS`, o móvel dele em `COISAS` (com `e`) e as duas formas em `produtos.js` e `moveis.js`. Enfeite novo: uma linha em `COISAS` com `charme` e a forma em `moveis.js`.

## Ligar o anúncio do Google

A conta já está ligada pelo script e pela tag `google-adsense-account` no `index.html` e pelo `public/ads.txt`.

1. Quando o site for aprovado, crie um bloco de anúncio de display e preencha `bloco` em `public/apoio.js`.
2. Deixe os anúncios automáticos desligados no AdSense. Ligados, o Google coloca anúncio por cima da tela.

Ele aparece na tela de entrada e nas páginas de como jogar. No placar fica só o convite do café, porque o Google não aceita anúncio em tela sem conteúdo.
