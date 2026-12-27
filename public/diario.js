// O diário da sala: quem entrou, quem saiu e o resultado de cada partida. O placar sai daqui.
// O server.js e o pátio usam as mesmas regras, por isso este arquivo roda nos dois.
//   { k: 'e' | 's', n, t }               entrou, saiu
//   { k: 'r', i, n, g, r, l, v, t }      resultado: jogo g, partida r, lugar l (0 = não terminou), v = venceu (jogo de time)
(raiz => {
  const VOLTA = 20000, MAXIMO = 240, MESMA = 15 * 60000;
  function anotar(d, e) {
    if (e.k === 'r') { if (d.some(x => x.i === e.i)) return false; }
    else {
      const u = d.findLastIndex(x => x.k !== 'r' && x.n === e.n);
      if (u >= 0 && d[u].k === e.k) return false;
      if (e.k === 'e' && u >= 0 && e.t - d[u].t < VOLTA) { d.splice(u, 1); return true; }   // recarregou ou a conexão piscou: não saiu de verdade
    }
    d.push(e);
    if (d.length > MAXIMO) d.splice(Math.max(0, d.findIndex(x => x.k !== 'r')), 1);          // o que é partida fica por último
    return true;
  }
  const curto = (v, n) => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '';   // String() num objeto estranho dá erro
  function resultado(u, n, t) {
    if (!u || typeof u !== 'object' || typeof n !== 'string' || !n) return null;
    const e = { k: 'r', i: curto(u.i, 12), n: n.slice(0, 14), g: curto(u.g, 24), r: curto(u.r, 12), l: Number.isInteger(u.l) && u.l > 0 && u.l < 1000 ? u.l : 0, t };
    if (typeof u.v === 'boolean') e.v = u.v;
    return e;
  }
  // Junta os resultados da mesma partida. Vence quem ficou na frente das outras pessoas da sala;
  // jogando só com bots, tem que chegar em 1º de verdade.
  function partidas(d) {
    const l = [];
    for (const e of d) {
      if (e.k !== 'r') continue;
      let p = l.findLast(p => p.g === e.g && p.r === e.r);
      if (!p || p.gente.some(x => x.n === e.n) || e.t - p.t > MESMA) l.push(p = { g: e.g, r: e.r, t: e.t, gente: [] });
      p.gente.push(e);
    }
    for (const p of l) {
      p.gente.sort((a, b) => (a.l || 1e9) - (b.l || 1e9));
      const time = p.gente.some(x => 'v' in x), melhor = p.gente[0].l;
      p.venceu = p.gente.filter(x => time ? x.v : melhor && x.l === melhor && (melhor === 1 || p.gente.length > 1)).map(x => x.n);
    }
    return l;
  }
  function ranking(d) {
    const m = new Map();
    for (const p of partidas(d)) for (const { n } of p.gente) {
      const x = m.get(n) || { n, v: 0, p: 0 }; m.set(n, x);
      x.p++; if (p.venceu.includes(n)) x.v++;
    }
    const l = [...m.values()].sort((a, b) => b.v - a.v || a.p - b.p || a.n.localeCompare(b.n));
    l.forEach((x, i) => { x.lugar = i && l[i - 1].v === x.v ? l[i - 1].lugar : i + 1; });
    return l;
  }
  raiz.Diario = { curto, anotar, resultado, partidas, ranking };
  if (typeof module !== 'undefined') module.exports = raiz.Diario;
})(globalThis);
