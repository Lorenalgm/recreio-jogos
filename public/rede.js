// Rede. Cada pessoa publica o próprio estado e recebe o estado das outras que estão na mesma sala.
// publicar(campos) junta os campos no meu estado; aoMudar(fn) entrega Map<id, estado>, sem mim.
// publicar.entrar(codigo) entra numa sala (e sai da anterior); null só sai. A promessa entrega o estado
//   de quem já estava lá e falha com 'cheio' ou 'caiu' se a primeira conexão não der certo.
// publicar.jogo(sala, para, d) leva um recado pra quem está na mesma partida; aoRecado(de, d) entrega.
// aoMudar também recebe o meu id, que muda se a conexão cair e voltar.
// Dentro do Claude usa a sala do artifact; hospedado, usa o WebSocket do server.js.
// aoDiario(lista) entrega o diário que o servidor guardou, a cada conexão (ver diario.js).
window.conectar = function (aoMudar, aoConectar, aoRecado, aoDiario) {
  const meu = {};
  let enviar = () => {}, codigo = null;
  const publicar = campos => {
    for (const k in campos) campos[k] === null ? delete meu[k] : meu[k] = campos[k];
    enviar(campos);
  };
  publicar.jogo = () => {};
  publicar.entrar = async () => [];

  const claude = window.claude?.use;
  if (claude) {
    // O artifact tem uma sala só, então o código vai no estado (campo t) e cada tela filtra.
    let eu = null, peers = null, pronto; const espera = new Promise(r => { pronto = r; });
    const daqui = () => (codigo && peers || []).filter(p => !p.sameTab && p.kind === 'viewer' && p.presence?.t === codigo);
    const entregar = () => aoMudar(new Map(daqui().map(p => [p.peer, p.presence])), eu);
    const sozinho = () => { aoConectar('sozinho'); pronto(); };
    publicar.entrar = async c => { codigo = c; publicar({ t: c }); await espera; entregar(); return daqui().map(p => p.presence); };
    claude('room').then(sala => {
      if (!sala) return sozinho();
      enviar = c => sala.presence(c).catch(() => {});
      enviar({ ...meu });
      publicar.jogo = (r, para, d) => sala.emit('jogo', { r, para, d }).catch(() => {});
      sala.on('jogo', m => { if (!m.sameTab && m.data && m.data.r === meu.j?.r && (!Array.isArray(m.data.para) || m.data.para.includes(eu))) aoRecado(m.peer, m.data.d); });
      sala.onPeers(l => {
        peers = l.peers; eu = peers.find(p => p.sameTab)?.peer ?? eu;
        entregar(); pronto();
      }, sozinho);
      sala.onConnection(ok => aoConectar(ok ? 'sala' : 'caiu'));
    }).catch(sozinho);
    return publicar;
  }
  if (!location.protocol.startsWith('http')) { aoConectar('sozinho'); return publicar; }

  let atual = null, espera = 500, eu = null;
  function abrir(chegou, falhou) {
    const ws = atual = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?turma=${encodeURIComponent(codigo)}`);
    const gente = new Map();
    enviar = c => ws.readyState === 1 && ws.send(JSON.stringify(c));
    publicar.jogo = (r, para, d) => ws.readyState === 1 && ws.send(JSON.stringify({ jogo: d, para }));
    ws.onmessage = e => {
      if (ws !== atual) return;
      const m = JSON.parse(e.data);
      if ('jogo' in m) return aoRecado(m.de, m.jogo);
      if (m.todos) {                                       // só chega se a sala me aceitou
        espera = 500; eu = m.eu; enviar(meu); aoConectar('servidor');
        for (const id in m.todos) gente.set(id, m.todos[id]);
        chegou?.(Object.values(m.todos));
      } else if (m.saiu) gente.delete(m.saiu);
      else {
        const novo = { ...gente.get(m.id) };
        for (const k in m.c) m.c[k] === null ? delete novo[k] : novo[k] = m.c[k];
        gente.set(m.id, novo);
      }
      aoMudar(gente, eu);
      if (m.diario) aoDiario(m.diario.map(e => ({ ...e, t: e.t + Date.now() - m.agora })));   // hora no relógio daqui
    };
    ws.onclose = e => {
      if (ws !== atual) return;
      const m = e.code === 4001 ? 'cheio' : 'caiu';
      aoConectar(m); aoMudar(new Map(), eu); falhou?.(m);
      setTimeout(() => ws === atual && abrir(chegou, falhou), espera = Math.min(espera * 2, 8000));
    };
  }
  publicar.entrar = c => {
    const antes = atual; atual = null; antes?.close();
    codigo = c; espera = 500; enviar = () => {}; publicar.jogo = () => {}; aoMudar(new Map(), eu);
    return c ? new Promise(abrir) : Promise.resolve([]);
  };
  return publicar;
};
