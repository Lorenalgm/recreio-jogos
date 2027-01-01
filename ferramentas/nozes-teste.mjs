// node ferramentas/nozes-teste.mjs: a escalada sobe como deve? (os mapas são conferidos pelo nozes-rotas.mjs)
import { nasce, passo, DT } from '../public/jogos/nozes/fisica.js'

function sobe(f, noz = 0, t = 'casca') { const PAREDE = [{ x: 0, y: -900, w: 5, h: 3000, t }]; const e = nasce(-.4, 0); e.noz = noz; let antes = 0; for (let i = 0; i < 1200; i++) { const c = f(e, i * DT); c.pulo = c.segura && !antes; antes = c.segura; passo(e, c, PAREDE) } return e.y / 20 }
let z = 99; const acaso = () => (z = z * 16807 % 2147483647) / 2147483647
// quem joga com técnica: espera grudar, ↑, toque curto pra fora, volta. Tem que subir
const pessoa = (reacao, toque) => { let g = 0, t0 = -9; return (e, t) => { if (e.tem && e.par && !g && t - t0 > .3) g = t + reacao; if (g && t >= g) { t0 = t; g = 0 } const q = t - t0; return { d: q >= .03 && q < .03 + toque ? -1 : 1, segura: q >= 0 && q < .1 } } }
// quem aperta ← e ↑ loucamente segurando →. Não pode subir
const louco = (p) => { let a = 0, b = 0, av = false, bv = false; return (e, t) => { if (t > a) { av = !av; a = t + p / 2 * (.6 + acaso() * .8) } if (t > b) { bv = !bv; b = t + p / 2 * (.6 + acaso() * .8) } return { d: av ? -1 : 1, segura: bv } } }
for (const noz of [0, 1]) for (const r of [.08, .18, .28]) console.log(noz ? 'com noz' : 'sem noz', `reage em ${r} s:`, [.08, .1, .13, .16].map(q => { const v = sobe(pessoa(r, q), noz); return `toque ${q} s ${v.toFixed(1)}/s${v > 0 ? '' : ' CAIU'}` }).join('  '))
for (const p of [.1, .14, .18, .22]) { const v = sobe(louco(p)); console.log(`louco, uma tecla a cada ${p} s: ${v.toFixed(1)}/s${v > .3 ? ' SUBIU' : ''}`) }
for (const q of [.05, .08, .13, .2]) console.log(`hera, toque ${q} s: ${sobe(pessoa(.18, q), 0, 'hera').toFixed(1)}/s`)
console.log('hera, louco:', [.1, .14, .18, .22].map(p => sobe(louco(p), 0, 'hera').toFixed(1)).join(' '), '| só ↑:', sobe((e, t) => ({ d: 1, segura: t % .3 < .1 }), 0, 'hera').toFixed(1))
// ↑ e ← alternados sem parar, no ritmo de quem martela o teclado
const martelo = (p) => (e, t) => { const q = t % p; return { d: q > p * .5 && q < p * .95 ? -1 : 1, segura: q < p * .4 } }
for (const onde of ['casca', 'hera']) console.log(onde, 'martelando a cada .10 .12 .14 .17 .20 s:', [.1, .12, .14, .17, .2].map(p => sobe(martelo(p), 0, onde).toFixed(1)).join(' '))
