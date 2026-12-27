// Conta visitas e o que as pessoas usam (umami.is, sem cookie). Só roda em recreio.games; em outro lugar, contarUso() não faz nada.
//   contarUso('jogo-aberto', { jogo: 'corrida' })
// Nunca mande nome de pessoa, mensagem do chat nem código de sala.
(() => {
  // Do endereço só vai o caminho e de onde a pessoa veio: ?sala=CÓDIGO fica aqui.
  const limpar = (t, origem) => {
    if (!t) return t;
    try {
      const u = new URL(t, location.origin);
      for (const k of [...u.searchParams.keys()]) if (!origem || !/^(utm_\w+|ref)$/.test(k)) u.searchParams.delete(k);
      u.hash = '';
      return u.origin === location.origin ? u.pathname + u.search : u.href;
    } catch { return ''; }
  };
  let pagina = null;
  window.antesDeMedir = (tipo, p) => {
    if (!p) return p;
    const limpo = { ...p, url: limpar(p.url, true), referrer: limpar(p.referrer) };
    if (tipo === 'event' && !p.name) {                     // entrar numa sala muda o endereço, mas não é outra visita
      if (pagina === location.pathname) return null;
      pagina = location.pathname;
    }
    return limpo;
  };
  const fila = []; let pronto = false;
  const mandar = (nome, dados) => { try { Promise.resolve(window.umami?.track(nome, dados)).catch(() => {}); } catch {} };
  window.contarUso = (nome, dados) => { pronto ? mandar(nome, dados) : fila.push([nome, dados]); };
  addEventListener('load', () => { pronto = true; for (const f of fila.splice(0)) mandar(...f); });
})();
