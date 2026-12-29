// Os oito bonequinhos: o corpo é o mesmo e cada cor tem os seus detalhes. Usado pelo pátio (2D) e pela Gincana (3D).
// lado: metade direita do corpo, do topo até embaixo, em curvas de Bézier; y negativo é pra cima e o chão é 0.
{
  const FORMA = { topo: -67, lado: [[15, -67, 24.5, -58, 24.5, -43], [24.5, -36, 25.5, -31, 25.5, -26], [25.5, -16, 17, -12, 0, -12]], rosto: -44, olho: 9.5, chapeu: [-64, 1], braco: [23, -36] };
  globalThis.BONECOS = [
    { cor: '#ffce2e', calca: 1, curativo: [-14, -31] },
    { cor: '#ff8fb1', blush: 1, perna: 1, estrela: [[14, -26, 5, '#ffe08a']] },
    { cor: '#7fe0c3', calca: 1, blush: 1, boca: 1, estrela: [[-15, -28, 4.5, '#b59cff'], [16, -29, 3, '#ffce2e']] },
    { cor: '#ffffff', blush: 1, tinta: 1, perna: 1 },
    { cor: '#ff9a3d', calca: 1, sardas: 1, curativo: [15, -27] },
    { cor: '#b59cff', borracha: 1, perna: 1 },
    { cor: '#8ed0ff', calca: 1, feliz: 1, curativo: [14, -31] },
    { cor: '#3b4a6b', estrela: [[13, -25, 4, '#ffce2e'], [6, -21, 2.6, '#7fe0c3']], curativo: [-14, -31] },
  ].map(b => ({ ...FORMA, ...b }));
}
