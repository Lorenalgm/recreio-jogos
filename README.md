# Recreio

Pátio online que serve de lobby e de acervo de jogos.

    npm install
    npm start        # http://localhost:3000

Crie uma sala numa aba e abra o link dela em outra pra ver duas pessoas.

- `public/jogos.js`: a lista de jogos. Preencha `url` pra ligar um jogo.
- `public/jogos/<nome>/`: um jogo por pasta, cada um com o próprio `index.html`.
- `public/patio.js`: desenho, bonecos, bola, chat e rodas.
- `public/rede.js`: conexão.
- `public/diario.js`: entradas, saídas e resultados da sala. O placar sai daqui.
- `server.js`: serve o site e repassa o estado de quem está online. Não grava nada.

Só se entra numa sala: criando uma, digitando o código de 4 letras ou abrindo o link `/?sala=CÓDIGO`.
Cada sala é um pátio separado, com até 60 pessoas, e some quando a última sai.
Se já teve partida, o placar fica guardado por meia hora pra quem voltar com o mesmo código. No `server.js` a sala se chama "turma".

Hospedagem: precisa de um serviço que rode Node com WebSocket (Render, Railway, Fly).
O estado fica na memória, então use uma instância só.

Pra trocar o nome: `NOME` em `patio.js` e o `<title>` do `index.html`.

## Colocar um jogo novo

1. Crie `public/jogos/<nome>/index.html`. O jogo é uma página comum, sem build.
2. Adicione uma linha em `public/jogos.js`, com `url: 'jogos/<nome>/index.html'`. Ele ganha um lugar no pátio.
3. Pra ser multiplayer, troque recados com o Recreio por `postMessage`. O formato está no topo do `jogos.js`, e `jogos/corrida/sala.js` é um exemplo.

O `url` também pode ser um endereço de outro site.

## Fase nova na Gincana

Cada fase é uma lista de peças em `public/jogos/gincana/fases.js`: chão, giradores, martelos, portas, bolas, prensas e ventos. Copie uma, mude os números e ela já aparece na escolha e no circuito.
