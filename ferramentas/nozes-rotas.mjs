// node ferramentas/nozes-rotas.mjs: acha o caminho dos esquilos do jogo em cada mapa e grava em rotas.js.
// Rode de novo sempre que mudar a física ou um mapa: o caminho é uma lista de teclas, e só vale pra física em que foi achado.
import { writeFileSync } from 'node:fs'
import { nasce, DT, passoRota } from '../public/jogos/nozes/fisica.js'
globalThis.$t = (s) => s                                            // o mapas.js traduz os nomes; aqui tanto faz
const { MAPAS, monta } = await import('../public/jogos/nozes/mapas.js')
const perto = (e, x, y) => Math.abs(e.x - x) < .9 && Math.abs(e.y - y) < .9, q = (v, n) => Math.round(v * n)
const chave = (e) => [e.noz, q(e.x, 3), q(e.y, 2.5), q(e.vx, .34), q(e.vy, .25), e.chao, e.par, e.plana, e.tem, e.ruim, e.sep > .12 ? 1 : 0, q(e.ar, 3)].join()
function acha(m, chute, vento) {
  let frente = [{ e: nasce(...m.ini), ant: null, k: 0 }]; const vistos = new Set()
  for (let t = 0; frente.length && t < 400; t++) {
    const prox = []
    for (const n of frente) for (let k = 0; k < 9; k++) {
      if (k % 3 === 2 && n.e.chao) continue
      const e = { ...n.e }; const fez = passoRota(e, k, m.R, vento ? m.vento : null); if (!chute && fez.includes('chute') && !fez.includes('hera')) continue
      if (e.y < .5 || e.x < .4 || e.x > 39.6) continue
      if (perto(e, ...m.noz)) e.noz = 1
      const no = { e, ant: n, k }
      if (e.noz && perto(e, m.toca[0], m.toca[1] + .5)) { let s = ''; for (let a = no; a.ant; a = a.ant) s = a.k + s; return s }
      const c = chave(e); if (!vistos.has(c)) { vistos.add(c); prox.push(no) }
    }
    frente = prox
  }
}
const saida = {}
for (const mapa of MAPAS) if (!mapa.colide) for (const esp of [false, true]) {
  const m = monta(mapa, esp)
  for (const [chute, vento] of [[false, true], [true, false]]) {
    const s = acha(m, chute, vento); if (!s) { console.log(mapa.id, 'sem caminho'); continue }
    const e = nasce(...m.ini); let ok = false; for (const k of s) { passoRota(e, +k, m.R, vento ? m.vento : null); if (perto(e, ...m.noz)) e.noz = 1; if (e.noz && perto(e, m.toca[0], m.toca[1] + .5)) ok = true }
    console.log(mapa.id, esp ? 'espelhado' : '', chute ? 'escalando' : 'sem escalar', (s.length * 4 * DT).toFixed(1) + ' s', ok ? 'confere' : 'ERRADO')
    ;(saida[mapa.id + (esp ? '-e' : '')] ||= []).push({ vento, s })
  }
}
writeFileSync(new URL('../public/jogos/nozes/rotas.js', import.meta.url), '// Feito por ferramentas/nozes-rotas.mjs. Não mexa à mão.\nexport const ROTAS = ' + JSON.stringify(saida, null, 1) + '\n')
