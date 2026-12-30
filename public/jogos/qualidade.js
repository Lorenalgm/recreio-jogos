// Resolução que se ajusta sozinha, usada nos jogos 3D. Chame a função devolvida uma vez por quadro.
// Baixa um degrau quando fica lento e confere se adiantou. O iPhone em economia de bateria trava em 30 quadros
// por segundo: aí baixar não ajuda, só embaça, então volta pra imagem boa e fica nela.
//   max, min         proporção de pixels
//   mudar(q)         aplica a resolução
//   semSaida()       continua lento e não é a resolução: hora de cortar outra coisa
export function criarQualidade({ max, min, mudar, semSaida = () => {} }) {
  let q = max, teto = max, limite = 40, antes = 0, soma = 0, n = 0, ruins = 0, boas = 0, teste = null, subiu = false
  const ir = (v) => { q = v; mudar(q); soma = n = ruins = boas = 0 }
  return (agora = performance.now()) => {
    const d = agora - antes; antes = agora
    if (d > 250 || d <= 0) return                    // engasgo de carregar ou aba escondida não conta
    soma += d; n++
    if (soma < 1600) return
    const fps = (n * 1000) / soma; soma = n = 0
    if (teste) {
      const { fps: era, q: volta } = teste; teste = null
      if (fps < era * 1.12) { limite = fps * 0.8; semSaida(); return ir(volta) }
    }
    if (fps < limite) {
      boas = 0
      if (++ruins < 2) return
      if (q <= min) { ruins = 0; return semSaida() }
      const v = Math.max(min, q * 0.8); if (subiu) teto = v
      teste = { fps, q }; subiu = false; ir(v)
    } else {
      ruins = 0
      if (fps > 54 && q < teto && ++boas >= 4) { subiu = true; ir(Math.min(teto, q / 0.8)) }
    }
  }
}
