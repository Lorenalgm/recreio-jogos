# Recreio

Pátio online que serve de lobby e de acervo de jogos.

    npm install
    npm start        # http://localhost:3000

Abra em duas abas pra ver duas pessoas.

- `public/jogos.js`: a lista de jogos. Preencha `url` pra ligar um jogo.
- `public/patio.js`: desenho, bonecos, bola, chat e rodas.
- `public/rede.js`: conexão.
- `server.js`: serve o site e repassa o estado de quem está online. Não grava nada.

`/?turma=nome` abre um pátio separado. O botão Convidar cria um e copia o link.

Hospedagem: precisa de um serviço que rode Node com WebSocket (Render, Railway, Fly).
O estado fica na memória, então use uma instância só.

Pra trocar o nome: `NOME` em `patio.js` e o `<title>` do `index.html`.
