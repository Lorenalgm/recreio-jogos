// O idioma do site e dos jogos. O português fica escrito no próprio código; o inglês mora no ingles.js, com a frase em português como chave.
//   $t('Começar')                       frase solta
//   $t`Faltam ${n} provas`              frase com pedaços; no ingles.js a chave é 'Faltam {0} provas'
//   {0o} na tradução                    o número vira 1st, 2nd, 3rd
// Na página, data-en="Skip" vale só pra aquele elemento, quando a mesma palavra pede outra tradução.
// Frase que não está no ingles.js aparece em português, então dá pra escrever primeiro e traduzir depois.
// A escolha: ?lang=pt ou ?lang=en no endereço, depois o que a pessoa já escolheu, depois o idioma do navegador.
(() => {
  const pedido = new URLSearchParams(location.search).get('lang'), certo = v => v === 'pt' || v === 'en' ? v : null;
  let guardado = null;
  try { if (certo(pedido)) localStorage.recreioIdioma = pedido; guardado = localStorage.recreioIdioma; } catch {}
  const idioma = certo(pedido) || certo(guardado) || (/^pt/i.test((navigator.languages && navigator.languages[0]) || navigator.language || 'pt') ? 'pt' : 'en');
  const EN = window.INGLES || {}, en = idioma === 'en', tem = k => Object.hasOwn(EN, k);
  const ordem = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const ATRIBUTOS = ['placeholder', 'aria-label', 'title', 'alt'];
  const solta = s => { const k = s.trim().replace(/\s+/g, ' '); return k && tem(k) ? s.replace(s.trim(), () => EN[k]) : s; };
  const html = s => s.replace(/>([^<>]+)</g, (_, x) => '>' + solta(x) + '<').replace(/ (placeholder|aria-label|title|alt)="([^"]+)"/g, (_, a, x) => ` ${a}="${solta(x)}"`);

  window.$idioma = idioma;
  window.$local = en ? 'en-US' : 'pt-BR';
  window.$ord = n => en ? ordem(n) : n + 'º';
  window.$t = (s, ...v) => {
    if (typeof s === 'string') return !en ? s : tem(s) ? EN[s] : s.includes('<') ? html(s) : s;
    const k = s.reduce((a, p, i) => a + '{' + (i - 1) + '}' + p);
    return en && tem(k) ? EN[k].replace(/\{(\d)(o?)\}/g, (_, i, o) => o ? ordem(v[i]) : v[i]) : s.reduce((a, p, i) => a + v[i - 1] + p);
  };
  window.$trocarIdioma = v => {
    try { localStorage.recreioIdioma = v; } catch {}
    const u = new URL(location.href); u.searchParams.set('lang', v); location.replace(u);
  };

  // o que já está escrito na página
  document.documentElement.lang = $local;
  if (!en) return;
  document.title = solta(document.title);
  const anda = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, n => /^(SCRIPT|STYLE)$/.test(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  for (let n; (n = anda.nextNode());) {
    if (n.nodeType === 3) { const t = n.parentNode.dataset.en || solta(n.data); if (t !== n.data) n.data = t; }
    else for (const a of ATRIBUTOS) if (n.hasAttribute(a)) n.setAttribute(a, solta(n.getAttribute(a)));
  }
})();
