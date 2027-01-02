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
// cada mapa num processo, pra não levar a tarde toda. Com nomes no comando, só eles são refeitos: node ferramentas/nozes-rotas.mjs cipos telhados
const arq = new URL('../public/jogos/nozes/rotas.js', import.meta.url), [, aqui, ...pede] = process.argv
if (process.send) {
  const mapa = MAPAS.find(m => m.id === pede[0]), m = monta(mapa, pede[1] === '-e'), l = []
  for (const [chute, vento] of [[false, true], [true, false]]) {
    const s = acha(m, chute, vento), nome = [mapa.id + pede[1], chute ? 'escalando' : 'sem escalar'].join(' '); if (!s) { console.log(nome, 'sem caminho'); continue }
    const e = nasce(...m.ini); let ok = false; for (const k of s) { passoRota(e, +k, m.R, vento ? m.vento : null); if (perto(e, ...m.noz)) e.noz = 1; if (e.noz && perto(e, m.toca[0], m.toca[1] + .5)) ok = true }
    console.log(nome, (s.length * 4 * DT).toFixed(1) + ' s', ok ? 'confere' : 'ERRADO'); l.push({ vento, s })
  }
  process.send(l)
} else {
  const { fork } = await import('node:child_process'), { cpus } = await import('node:os')
  const saida = pede.length ? { ...(await import(arq)).ROTAS } : {}, fila = MAPAS.filter(m => !m.colide && (!pede.length || pede.includes(m.id))).flatMap(m => ['', '-e'].map(l => [m.id, l]))
  const um = async () => { for (let t; t = fila.shift();) await new Promise(ok => fork(aqui, t, { execArgv: ['--no-warnings', '--max-old-space-size=6000'] }).on('message', l => { if (l.length) saida[t.join('')] = l; else delete saida[t.join('')] }).on('exit', ok)) }
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, um))
  const ordem = MAPAS.flatMap(m => [m.id, m.id + '-e']).filter(k => saida[k])
  writeFileSync(arq, '// Feito por ferramentas/nozes-rotas.mjs. Não mexa à mão.\nexport const ROTAS = ' + JSON.stringify(Object.fromEntries(ordem.map(k => [k, saida[k]])), null, 1) + '\n')
}
