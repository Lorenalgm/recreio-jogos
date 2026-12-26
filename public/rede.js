// Rede. Cada pessoa publica o próprio estado e recebe o estado das outras.
// publicar(campos) junta os campos no meu estado; aoMudar(fn) entrega Map<id, estado>, sem mim.
// publicar.jogo(sala, para, d) leva um recado pra quem está na mesma sala de jogo; aoRecado(de, d) entrega.
// aoMudar também recebe o meu id, que muda se a conexão cair e voltar.
// Dentro do Claude usa a sala do artifact; hospedado, usa o WebSocket do server.js.
window.conectar = function (aoMudar, aoConectar, aoRecado) {
  const meu = {};
  let enviar = () => {};
  const publicar = campos => {
    for (const k in campos) campos[k] === null ? delete meu[k] : meu[k] = campos[k];
    enviar(campos);
  };

  publicar.jogo = () => {};

  const claude = window.claude?.use;
  if (claude) {
    claude('room').then(sala => {
      if (!sala) return aoConectar('sozinho');
      enviar = c => sala.presence(c).catch(() => {});
      enviar({ ...meu });
      publicar.jogo = (r, para, d) => sala.emit('jogo', { r, para, d }).catch(() => {});
      sala.on('jogo', m => { if (!m.sameTab && m.data && m.data.r === meu.j?.r && (!Array.isArray(m.data.para) || m.data.para.includes(eu))) aoRecado(m.peer, m.data.d); });
      let eu = null;
      sala.onPeers(({ peers }) => {
        const m = new Map(); eu = peers.find(p => p.sameTab)?.peer ?? eu;
        for (const p of peers) if (!p.sameTab && p.kind === 'viewer') m.set(p.peer, p.presence);
        aoMudar(m, eu);
      }, () => aoConectar('sozinho'));
      sala.onConnection(ok => aoConectar(ok ? 'sala' : 'caiu'));
    }).catch(() => aoConectar('sozinho'));
    return publicar;
  }
  if (!location.protocol.startsWith('http')) { aoConectar('sozinho'); return publicar; }

  const turma = new URLSearchParams(location.search).get('turma') || '';
  let espera = 500, eu = null;
  (function abrir() {
    const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?turma=${encodeURIComponent(turma)}`);
    const gente = new Map();
    enviar = c => ws.readyState === 1 && ws.send(JSON.stringify(c));
    publicar.jogo = (r, para, d) => ws.readyState === 1 && ws.send(JSON.stringify({ jogo: d, para }));
    ws.onopen = () => { espera = 500; enviar(meu); aoConectar('servidor'); };
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if ('jogo' in m) return aoRecado(m.de, m.jogo);
      if (m.todos) eu = m.eu;
      if (m.todos) for (const id in m.todos) gente.set(id, m.todos[id]);
      else if (m.saiu) gente.delete(m.saiu);
      else {
        const novo = { ...gente.get(m.id) };
        for (const k in m.c) m.c[k] === null ? delete novo[k] : novo[k] = m.c[k];
        gente.set(m.id, novo);
      }
      aoMudar(gente, eu);
    };
    ws.onclose = e => {
      aoMudar(new Map(), eu);
      aoConectar(e.code === 4001 ? 'cheio' : 'caiu');
      setTimeout(abrir, espera = Math.min(espera * 2, 8000));
    };
  })();
  return publicar;
};
