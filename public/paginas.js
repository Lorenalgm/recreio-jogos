// Nas páginas de texto: liga o anúncio, se já existir um bloco em apoio.js. Sem bloco, não aparece nada.
{
  const en = document.documentElement.lang === 'en-US', espaco = document.querySelector('.anuncio');
  window.$idioma = en ? 'en' : 'pt';
  window.$t = s => en && s === 'Publicidade' ? 'Advertisement' : s;
  if (espaco && window.ANUNCIO.bloco) window.mostrarAnuncio(espaco);
}
