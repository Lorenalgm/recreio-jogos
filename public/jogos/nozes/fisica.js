// O movimento do esquilo. Conta tudo em corpos (1 = altura do esquilo) e segundos, com o y pra cima.
// Sem desenho e sem tela: o mesmo código serve pro jogo, pros bots, pro esquilo que demonstra e pros testes.
//
// A escalada segue o Transformice: existe UM pulo guardado. Ele volta no chão, ou ao encostar DE NOVO numa casca, já caindo.
//   ↑ (sobe rente à parede)  ->  toque curto pra fora  ->  volta: se já parou de subir, gruda e ganha outro pulo.
// Apertou ↑ sem ter pulo guardado, ou não saiu da parede: raspa, escorrega e não ganha nada. Por isso apertar tudo correndo não sobe.
export const DT = 1 / 60
export const W = .4, H = .5            // metade da largura e da altura do corpo
// os mesmos números pra todo mundo
export const F = {
  gravidade: 40, corre: 8, chao: 60, ar: 90, pulo: 12.7,
  chute: 11, fora: 2.6, volta: 95, solta: .3,   // pulo na parede; logo depois dele a seta pra fora afasta devagar, e a volta é rápida
  gruda: .4, raspa: 4.5, freio: 18, freioRuim: 55,   // escorregão com e sem o pulo guardado; atrito de quem encosta subindo
  subindo: 2.5, afasta: .12,           // pra grudar: no máximo isto de subida, e no mínimo isto de distância
  plana: 4.5, folego: .5, guarda: .07,
}
// na hera é a mesma técnica, mais fácil: gruda de vez, perdoa toque curto e ↑ apressado, e o pulo rende mais
const HERA = { chute: 12.5, gruda: 0, raspa: 1.6, freio: 12, freioRuim: 22, subindo: 5, afasta: .08, perdoa: .13 }
const MOLA = 22                        // joga uns seis corpos pra cima
const PESO = { ...F, corre: 7.2, ar: 60, pulo: 12.2, chute: 10.6, volta: 70, plana: 6, folego: .4, gruda: .9 }      // com a noz nos braços

export const nasce = (x, y) => ({ x, y, vx: 0, vy: 0, chao: 0, par: 0, tipo: null, noz: 0, lado: 1, tem: 0, casca: 0, parX: x, sep: 9, folha: 0, ruim: 0, gasto: 0, desde: 9, buf: 0, plana: 0, ar: 0, espera: 0 })

// c: { d: -1|0|1, pulo: acabou de apertar, segura: continua apertado }
// R: blocos { x, y, w, h, t }, t = 'casca' (padrão) | 'hera' | 'gelo' | 'galho' (atravessa por baixo) | 'mola' (cogumelo)
// vento: { x0, x1, topo } ou null. Devolve o que aconteceu: 'pulo' 'chute' ('hera' junto, se foi nela) 'gruda' 'raspa' 'cedo' 'chao' 'plana' 'teto'
export function passo(e, c, R, vento = null) {
  const P = e.folha ? { ...(e.noz ? PESO : F), ...HERA } : e.noz ? PESO : F, fez = [], antesPar = e.par, antesChao = e.chao
  if (c.d) e.lado = c.d
  if (e.chao) { e.tem = 1; e.casca = e.folha = 0; e.sep = 9; e.ruim = e.gasto = e.ar = 0 }
  e.desde += DT; e.gasto += e.gasto && DT
  if (c.pulo) { e.buf = P.guarda; e.espera = 1; if (!e.tem && e.casca && e.sep < 1.2) e.gasto ||= DT }   // ↑ à toa: a próxima encostada não vale
  if (c.segura && c.d && e.chao) e.buf = DT                         // ↑ e seta segurados: pula de novo assim que pisa
  if (e.buf > 0) {
    if (e.tem) { fez.push(e.casca ? 'chute' : 'pulo'); if (e.casca && e.folha) fez.push('hera'); e.vy = e.casca ? P.chute : P.pulo; if (e.casca) e.sep = e.desde = e.gasto = 0; e.tem = e.chao = e.buf = e.espera = 0 }
    else e.buf -= DT
  }
  if (!c.segura || e.chao || e.par) { if (!c.segura) e.espera = 0; e.plana = 0 }
  else if (e.espera && e.buf <= 0 && !e.plana && e.ar < P.folego) { e.plana = 1; fez.push('plana') }

  const perto = e.casca && e.desde < P.solta, ac = (e.chao ? P.chao : perto && c.d === e.casca ? P.volta : P.ar) * DT
  if (c.d || e.chao) e.vx += Math.max(-ac, Math.min(ac, c.d * (perto && c.d === -e.casca ? P.fora : P.corre) - e.vx)); else e.vx *= .985
  e.vy -= P.gravidade * DT
  const contra = e.par && c.d === e.par
  if (contra && e.tipo !== 'gelo') e.vy = e.vy > 0 ? Math.max(0, e.vy - (e.ruim === 1 ? P.freioRuim : P.freio) * DT) : Math.max(e.tem ? -P.gruda : -P.raspa, e.vy)
  else if (e.plana) {                                               // o rabo cansa: meio segundo por pulo, e só o vento dá mais
    if (vento && e.x > vento.x0 && e.x < vento.x1 && e.y < vento.topo) e.vy = Math.min(5, e.vy + (P.gravidade + 50) * DT)
    else if (e.vy <= -P.plana) { e.vy = -P.plana; if ((e.ar += DT) >= P.folego) e.plana = e.espera = 0 }
  }
  e.vy = Math.max(-20, e.vy)

  e.x += e.vx * DT; e.par = 0; e.tipo = null
  for (const r of R) if (r.t !== 'galho' && r.t !== 'mola' && e.y + H > r.y + .001 && e.y - H < r.y + r.h - .001) {
    const t = r.t || 'casca'
    if (e.x + W > r.x && e.x - W < r.x + r.w) { const s = e.x < r.x + r.w / 2 ? 1 : -1; e.x = s > 0 ? r.x - W : r.x + r.w + W; e.vx = 0; if (c.d === s) { e.par = s; e.tipo = t } }
    else if (c.d > 0 && Math.abs(e.x + W - r.x) < .02) { e.par = 1; e.tipo = t }
    else if (c.d < 0 && Math.abs(e.x - W - r.x - r.w) < .02) { e.par = -1; e.tipo = t }
  }
  const pe = e.y - H
  e.y += e.vy * DT; e.chao = 0
  for (const r of R) if (e.x + W > r.x + .001 && e.x - W < r.x + r.w - .001 && e.y + H > r.y && e.y - H < r.y + r.h) {
    const topo = r.y + r.h
    if (r.t === 'galho' && (e.vy > 0 || pe < topo - .01)) continue
    if (r.t === 'mola') {                                           // cogumelo: atravessa por baixo e arremessa quem cai em cima
      if (e.vy > 0 || pe < topo - .01) continue
      e.y = topo + H; e.vy = e.noz ? MOLA * .97 : MOLA; e.tem = e.casca = e.folha = e.ruim = e.gasto = e.ar = e.buf = 0; e.sep = 9; fez.push('mola'); break
    }
    if (e.vy <= 0) { e.y = topo + H; e.chao = 1 } else { e.y = r.y - H; fez.push('teto') }
    e.vy = 0
  }
  if (e.chao) { if (!antesChao) fez.push('chao'); e.ruim = 0 }
  else if (e.par && e.tipo !== 'gelo') {
    if (!antesPar) {                                                // encostou agora: foi um contato que vale?
      e.folha = e.tipo === 'hera' ? 1 : 0; const A = e.folha ? HERA : P
      const outra = e.casca !== e.par; e.casca = e.par; e.parX = e.x
      const vale = outra || e.sep >= A.afasta && !(e.gasto > (A.perdoa || P.guarda + DT * 2))
      if (vale && e.vy <= A.subindo) { e.tem = 1; e.ruim = 0; fez.push('gruda') }
      else if (vale) e.ruim = 2                                     // ainda subindo: gruda quando o embalo acabar
      else if (!e.tem) { e.ruim = 1; fez.push(e.gasto ? 'cedo' : 'raspa'); e.gasto = 0 }
      if (!e.tem) e.sep = 0
    } else if (e.ruim === 2 && e.gasto > (P.perdoa || P.guarda)) { e.ruim = 1; e.gasto = 0; fez.push('cedo') }
    else if (e.ruim === 2 && e.vy <= P.subindo) { e.tem = 1; e.ruim = 0; fez.push('gruda') }
  } else if (e.casca && !e.tem) e.sep = Math.max(e.sep === 9 ? 0 : e.sep, Math.abs(e.x - e.parX))
  return fez
}

// Só nos mapas de esbarrar: um empurra o outro, e dá pra subir na cabeça de alguém
export function esbarra(lista) {
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) {
    const a = lista[i], b = lista[j], dx = b.x - a.x, dy = b.y - a.y, fx = .74 - Math.abs(dx), fy = .9 - Math.abs(dy)
    if (fx <= 0 || fy <= 0) continue
    if (fy < fx * .8) { const [cima, baixo] = dy > 0 ? [b, a] : [a, b]; cima.y += fy; if (cima.vy < baixo.vy) cima.vy = Math.max(0, baixo.vy); cima.chao = 1 }
    else { const s = dx >= 0 ? 1 : -1, m = (a.vx + b.vx) / 2, r = (a.vx - b.vx) * .3; a.x -= s * fx / 2; b.x += s * fx / 2; if ((a.vx - b.vx) * s > 0) { a.vx = m - r; b.vx = m + r } }
  }
}

// Um passo de um caminho gravado: 4 quadros com a mesma tecla. k = (d + 1) * 3 + (0 nada, 1 pula, 2 plana)
export function passoRota(e, k, R, vento, aoPassar) {
  const d = Math.floor(k / 3) - 1, j = k % 3, fez = []
  if (j === 2) { e.espera = 1; e.buf = 0 }
  for (let i = 0; i < 4; i++) { const f = passo(e, { d, pulo: j === 1 && !i, segura: j === 2 }, R, vento); fez.push(...f); aoPassar?.(f) }
  return fez
}
