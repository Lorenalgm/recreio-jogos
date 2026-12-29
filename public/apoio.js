// O que ajuda a pagar o Recreio Games: o café por Pix e, quando o Google aprovar, um anúncio pequeno fora dos jogos.
//
// CAFE.pix  é o Pix copia e cola. Se trocar, gere de novo o pix.svg com o mesmo código (o QR é uma imagem pronta).
// CAFE.link  é o Buy Me a Coffee, que aparece no lugar do Pix pra quem usa o site em inglês.
// ANUNCIO   sem o bloco, o espaço não aparece. O script do Google fica no <head> do index.html.
//           Quando o AdSense aprovar o site, coloque em bloco o número do bloco de anúncio de display.
window.CAFE = {
  pix: '00020126950014BR.GOV.BCB.PIX013602cddb48-1a07-4e0d-b4a9-84a9e0569d5d0233Apoie a evolução do Recreio Jogos5204000053039865802BR5918Lorena Goes Montes6009SAO PAULO62140510OF4Xkp0MAf63044716',
  nome: 'Lorena Goes Montes',
  link: 'https://buymeacoffee.com/lorenagm',
};
window.ANUNCIO = { cliente: 'ca-pub-5631356681027970', bloco: '' };

// Preenche um espaço de anúncio. Só chamar com o espaço visível: o Google mede a largura na hora.
window.mostrarAnuncio = function (espaco) {
  const { cliente, bloco } = window.ANUNCIO;
  if (!cliente || !bloco || espaco.childElementCount) return;
  const nota = document.createElement('small'), a = document.createElement('ins');
  nota.textContent = $t('Publicidade'); a.className = 'adsbygoogle'; a.dataset.adClient = cliente; a.dataset.adSlot = bloco;
  espaco.append(nota, a);
  (window.adsbygoogle = window.adsbygoogle || []).push({});
};
