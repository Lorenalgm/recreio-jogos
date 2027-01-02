// Sons CC0 (veja sons/LEIA.txt). Os curtos carregam no primeiro toque; o ambiente, quando o mapa pede.
// O chute sobe um tom a cada acerto seguido.
let ac, geral, mudo = false, ruido, rajada, lugar = '', pedido = '', fundo
const guardados = {}
const baixa = (n) => guardados[n] ||= fetch(new URL(`sons/${n}.mp3`, import.meta.url)).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null)
const CURTOS = ['gruda0', 'gruda1', 'gruda2', 'chute0', 'chute1', 'chute2', 'chao0', 'chao1', 'chao2', 'pulo0', 'pulo1', 'pulo2', 'folha0', 'folha1', 'folha2', 'plana', 'raspa', 'noz', 'agua', 'clique']
function acorda() {
  if (!ac && window.AudioContext) {
    ac = new AudioContext(); geral = ac.createGain(); geral.gain.value = mudo ? 0 : .8; geral.connect(ac.destination)
    ruido = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    CURTOS.forEach(baixa); if (pedido) som.ambiente(pedido)
  }
  if (ac?.state === 'suspended') ac.resume().catch(() => {})
}
for (const e of ['keydown', 'pointerup']) addEventListener(e, acorda)
async function toca(n, vol = .5, tom = 1, atraso = 0) {
  if (!ac || ac.state !== 'running') return
  const b = await baixa(n); if (!b) return
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = tom; g.gain.value = vol; s.connect(g).connect(geral); s.start(ac.currentTime + atraso)
}
const um = (n) => n + Math.floor(Math.random() * 3), solta = () => .94 + Math.random() * .12
const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16], AR = { campo: ['ar-mata', .3], outono: ['ar-mata', .22], caverna: ['ar-gruta', .4], montanha: ['ar-vento', .3], lago: ['ar-agua', .22], cidade: ['ar-vento', .16], mata: ['ar-mata', .34], inverno: ['ar-vento', .34] }
export const som = {
  pulo() { toca(um('pulo'), .45, 1.1 + Math.random() * .15) },
  mola() { toca(um('pulo'), .6, .7); toca('plana', .3, 1.3, .04) },
  passo(madeira) { toca(um(madeira ? 'chute' : 'chao'), madeira ? .14 : .11, solta()) },
  chute(n, hera) { toca(um(hera ? 'folha' : 'chute'), hera ? .4 : .55, 2 ** (ESCALA[Math.min(n, 7)] / 12)) },
  gruda(hera) { toca(um(hera ? 'folha' : 'gruda'), hera ? .3 : .45, hera ? 1.5 : solta()) },
  arranha() { toca('raspa', .4, 1.5) },
  chao(madeira) { toca(um(madeira ? 'chute' : 'chao'), .38, solta() * .9) },
  plana() { toca('plana', .45) },
  noz() { toca('noz', .45) },
  // entrar na toca: a batida na madeira e o mesmo sininho da noz, subindo três notas
  toca() { toca('gruda0', .6, .6); [1, 1.26, 1.5].forEach((f, i) => toca('noz', .42, f, .05 + i * .11)) },
  outro() { toca('gruda1', .3, .75); toca('noz', .12, 1.5, .05) },
  cai(agua) { agua ? toca('agua', .5) : toca('raspa', .5, .7) },
  conta(fim) { toca('noz', .25, fim ? 1.5 : .75) },
  clique() { toca('clique', .6) },
  // barulho de fundo de cada lugar, em volta contínua
  async ambiente(tema) {
    pedido = tema; if (!ac || lugar === tema) return
    lugar = tema; const [n, v] = AR[tema], b = await baixa(n); if (!b || lugar !== tema) return
    fundo?.gain.setTargetAtTime(0, ac.currentTime, .3); const velho = fundo?.fonte; if (velho) setTimeout(() => velho.stop(), 1500)
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(v, ac.currentTime, .6); s.connect(g).connect(geral); s.start(); fundo = g; fundo.fonte = s
  },
  vento(v) {
    if (!ac || ac.state !== 'running') return
    if (!rajada) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); rajada = ac.createGain(); rajada.gain.value = 0; s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = .7; s.connect(f).connect(rajada).connect(geral); s.start() }
    rajada.gain.setTargetAtTime(v, ac.currentTime, .25)
  },
  muda() { mudo = !mudo; if (geral) geral.gain.value = mudo ? 0 : .8; return mudo },
}
