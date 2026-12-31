// O que muda de uma partida pra outra. Quem conduz escolhe a semente e manda pra todo mundo: com a mesma semente,
// todos os aparelhos chegam no mesmo sorteio, e se a condução troca de mão a partida segue igual.
//   r: gerador de 0 a 1 já semeado   lugarBom(x, z): serve pra ser o ponto final da tempestade?
// As horas (m) são as da história, o G.M do jogo.
export const GRUPOS = 12, GRUPO_OESTE = 11, OESTE = 47;   // são 12 estados de 4 pessoas; a vaga 47 é a plataforma oeste

export function sortear(r, lugarBom) {
  const entre = (a, b) => a + r() * (b - a), um = (l) => l[Math.floor(r() * l.length)];
  const mistura = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const ate = (n) => Array.from({ length: n }, (_, i) => i);

  // quem é de onde, e quais grupos são os fortes
  const estados = mistura(ate(GRUPOS)), nomes = mistura(ate(OESTE)), fortes = mistura(ate(GRUPOS - 1)).slice(0, 3);
  // vagas das pessoas: a primeira é a de quem conduz. Às vezes cai alguém do mesmo estado de outra pessoa
  const livres = mistura(ate(OESTE).filter((v) => !fortes.includes(Math.floor(v / 4)))), vagas = [OESTE];
  while (vagas.length < 12 && livres.length) {
    const juntas = r() < .4 ? livres.findIndex((v) => vagas.some((o) => Math.floor(o / 4) === Math.floor(v / 4))) : 0;
    vagas.push(livres.splice(Math.max(0, juntas), 1)[0]);
  }

  // bestantes: de 2 a 5 vezes, sempre maiores no fim. 'perto' cerca quem joga, 'um' persegue uma pessoa só, 'lado' vem de uma direção
  const n = um([2, 3, 3, 4, 5]), ondas = ate(n).map((i) => ({
    m: Math.round(170 + (i + entre(.15, .85)) * 760 / n), lado: entre(0, 6.283), modo: um(['perto', 'perto', 'um', 'lado']),
    n: Math.max(2, Math.min(6, Math.round(12 / n * (.65 + .7 * i / (n - 1)) + entre(-.5, .5)))),
  }));

  // a tempestade fecha num ponto diferente
  let centro = { x: 0, z: 0 };
  for (let k = 0; k < 80; k++) { const a = entre(0, 6.283), d = entre(35, 175), p = { x: Math.cos(a) * d, z: Math.sin(a) * d }; if (lugarBom(p.x, p.z)) { centro = p; break; } }

  // bruma rosa: nenhuma, uma ou duas, de qualquer lado
  const brumas = um([[], [entre(300, 600)], [entre(300, 600)], [entre(230, 330), entre(575, 640)]]).map((m) => { const a = entre(0, 6.283); return { m: Math.round(m), fim: Math.min(800, Math.round(m + 240)), x: Math.cos(a) * 285, z: Math.sin(a) * 285 }; });

  const as_vezes = (p, a, b, dura) => { const m = Math.round(entre(a, b)), vale = r() < p; return vale ? { m, fim: m + dura } : null; };
  return {
    estados, nomes, fortes, vagas, ondas, centro, brumas,
    chuva: as_vezes(.55, 150, 760, 150), apagao: as_vezes(.5, 200, 800, 75), raro: as_vezes(.6, 220, 700, 60),
  };
}

// os itens do começo: no centro sempre tem de tudo um pouco, mas o resto e os lugares mudam
//   r: gerador   serve(x, z)   ruinas: [{ x, z }]   floridas: [[x, z]]
export function sortearItens(r, { serve, ruinas, floridas }) {
  const mistura = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, um = (l) => l[Math.floor(r() * l.length)];
  const l = [], armas = ['faca', 'machado', 'lanca', 'arco'];
  const perto = mistura(['faca', 'faca', 'lanca', 'lanca', 'arco', 'machado', 'bandagem', 'flechas', ...Array.from({ length: 6 }, () => um(['faca', 'faca', 'lanca', 'arco', 'machado', 'bandagem', 'pao']))]), gira = r() * 6.283;
  perto.forEach((t, i) => { const a = gira + (i + (r() - .5) * .5) / perto.length * 6.283, d = 7.2 + (i % 3) * 2.2 + r() * .9; l.push([t, Math.cos(a) * d, Math.sin(a) * d]); });
  const longe = mistura(['bandagem', 'faca', 'pao', 'flechas', 'bandagem', 'lanca', 'faca', 'pao', 'arco', 'bandagem', 'machado', 'flechas', 'faca', 'pao', 'bandagem', 'lanca', ...Array.from({ length: 14 }, () => um(['bandagem', 'pao', 'flechas', ...armas]))]);
  for (const t of longe) for (let k = 0; k < 30; k++) {
    const x = (r() - .5) * 560, z = (r() - .5) * 540;
    if (Math.hypot(x, z) < 60 || !serve(x, z) || (k < 20 && l.some(([, a, b]) => Math.hypot(a - x, b - z) < 24))) continue;
    l.push([t, x, z]); break;
  }
  // duas ruínas guardam um achado
  for (const q of mistura([...ruinas]).slice(0, 2)) [um(['machado', 'arco', 'lanca']), 'bandagem', um(['flechas', 'pao', 'faca'])].forEach((t, k) => { const a = k * 2.1 + r(); l.push([t, q.x + Math.cos(a) * 3, q.z + Math.sin(a) * 3]); });
  // frutas ao pé das árvores floridas
  mistura([...floridas]).slice(0, 9).forEach(([x, z]) => l.push(['fruta', x + 1.6, z + 1.1]));
  return l;
}
