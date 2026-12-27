// O que ajuda a pagar o Recreio Games: o café por Pix e, quando o Google aprovar, um anúncio pequeno fora dos jogos.
//
// CAFE.pix  é o Pix copia e cola. Se trocar, gere de novo o pix.svg com o mesmo código (o QR é uma imagem pronta).
// CAFE.link  é o Buy Me a Coffee, que aparece no lugar do Pix pra quem usa o site em inglês.
// ANUNCIO   sem o bloco, o espaço mostra o convite do café. O script do Google fica no <head> do index.html.
//           Quando o AdSense aprovar o site, coloque em bloco o número do bloco de anúncio de display.
window.CAFE = {
  pix: '00020126950014BR.GOV.BCB.PIX013602cddb48-1a07-4e0d-b4a9-84a9e0569d5d0233Apoie a evolução do Recreio Jogos5204000053039865802BR5918Lorena Goes Montes6009SAO PAULO62140510OF4Xkp0MAf63044716',
  nome: 'Lorena Goes Montes',
  link: 'https://buymeacoffee.com/lorenagm',
};
window.ANUNCIO = { cliente: 'ca-pub-5631356681027970', bloco: '' };

// soCafe: sempre o convite do café (é o caso do placar: o Google não aceita anúncio em tela sem conteúdo).
// Preenche um espaço de anúncio. Só chamar com o espaço visível: o Google mede a largura na hora.
window.mostrarAnuncio = function (espaco, abrirCafe, soCafe) {
  if (espaco.childElementCount) return;
  const { cliente, bloco } = window.ANUNCIO;
  if (!cliente || !bloco || soCafe) {
    const b = document.createElement('button'), t = document.createElement('span'), i = document.createElement('i');
    b.type = 'button'; b.className = 'cafezinho'; t.textContent = $t('Gostou do Recreio Games? Pague um café'); i.textContent = $idioma === 'en' ? '→' : 'Pix';
    b.append(t, i); b.onclick = abrirCafe; espaco.append(b);
    return;
  }
  const nota = document.createElement('small'), a = document.createElement('ins');
  nota.textContent = $t('Publicidade'); a.className = 'adsbygoogle'; a.dataset.adClient = cliente; a.dataset.adSlot = bloco;
  espaco.append(nota, a);
  (window.adsbygoogle = window.adsbygoogle || []).push({});
};
