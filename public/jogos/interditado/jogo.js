import { QUADRO, SINETA, SALAS, TIPOS, MAO, W, H, andar, raio, enxerga, salaEm, longe, rumo, LIXEIRAS, lixeiraPerto, PORTAS, trancar, cel } from './mapa.js'
import { VISAO, VISAO_FISCAL, VISAO_ESCURO, VISAO_FUMACA, PASSO, CAFE, FOTO, MINIMO } from './regras.js'
import { sala, agir, contar, chat, estouDentro, aoVirar } from './sala.js'
import { planta, problema, cozinheiro, bola, pose, trancada, susto } from './desenho.js'
import { abrir } from './tarefas.js'
import { criarHistoria } from './historia.js'

const $ = (id) => document.getElementById(id)
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches
const tela = $('tela'), g = tela.getContext('2d')
const mim = { x: SINETA.x, y: SINETA.y + 1.7, vx: 0, vy: 0, lado: 1, anda: 0, liso: 0, firme: 0, gira: 0 }
const bonecos = new Map(), coisas = new Map(), teclas = new Set(), po = [], ditos = []
let r = null, s = { fiscal: false, desc: 0, apronta: 0, sinos: 0, socios: [] }, sEm = 0, rEm = 0, tp = 0, fase = '', dedo = null, visao = VISAO, faz = null, voto, mapa = planta(72), lados = 0, altos = 0, encostou = 0, tremor = 0, bateu = 0
const eu = () => r?.ps.find((p) => p.i === sala.eu)
const pessoa = (id) => r.ps.find((p) => p.i === id)
const nome = (id) => pessoa(id)?.n || $t('Alguém')
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const agora = () => performance.now()
const falta = (ms, em) => Math.ceil((ms - (agora() - em)) / 1000)

/* ---------- som ---------- */
let audio = null
const nota = (f, d = .15, v = .05, q = 0, tipo = 'triangle') => { if (!audio) return; const o = audio.createOscillator(), a = audio.createGain(), t = audio.currentTime + q; o.type = tipo; o.frequency.setValueAtTime(f, t); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(audio.destination); o.start(t); o.stop(t + d) }
const melodia = (l, p = .12, v = .06) => l.forEach((f, i) => nota(f, p * 2, v, i * p))
const acorda = () => { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume() }
addEventListener('pointerdown', acorda); addEventListener('keydown', acorda)
const estoura = (x, y, n, cores, v = 3) => { if (calmo) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const a = Math.random() * 7, k = (.3 + Math.random() * .7) * v; po.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - v * .3, t: 0, d: .35 + Math.random() * .4, c: cores[i % cores.length], r: .04 + Math.random() * .08 }) } }
const dizer = (x, y, t, c = '#fff') => ditos.push({ x, y, t, c, i: 0 })

/* ---------- historinha e dicas da primeira vez ---------- */
const historia = criarHistoria({ nota, aoFechar: () => { tela.focus(); $('b-hist').classList.remove('chama') } })
$('b-hist').onclick = () => { acorda(); teclas.clear(); historia.abrir() }
if (historia.nova) $('b-hist').classList.add('chama') // primeira visita: o botão pisca, mas a história não cobre os botões da sala
const DICAS = {
  cozinha: $t('A barra verde é da equipe, e as multas são da vigilância. Quem encher primeiro ganha.'),
  vigilancia: $t('Arrume um pouco também. Quem nunca arruma nada fica suspeito, mas cada conserto ajuda a cozinha.'),
}
let dicaT
function dica(k) { // uma vez só pra cada papel
  try { if (localStorage.getItem('interditado-dica-' + k)) return; localStorage.setItem('interditado-dica-' + k, '1') } catch { return }
  texto($('dica').firstElementChild, DICAS[k]); $('dica').hidden = false; clearTimeout(dicaT); dicaT = setTimeout(semDica, 12000)
}
const semDica = () => { clearTimeout(dicaT); $('dica').hidden = true }
$('dica').lastElementChild.onclick = () => { semDica(); tela.focus() }

/* ---------- o que muda a cada partida ---------- */
const VAPOR = [[13.5, 9.5], [14.5, 9.5], [19.5, 12.5], [20.5, 12.5]].map(([x, y]) => ({ x, y }))
const IMPREVISTOS = {
  cafe: () => [$t('Café forte pra todo mundo!'), $t('Todo mundo corre mais.')],
  patroa: () => [$t('Dona Cida está nas câmeras!'), $t('Agora ninguém consegue fotografar.')],
  cano: (o) => [$t`Estourou um cano ${o}!`, $t('O chão de lá escorrega.')],
  fumaca: () => [$t('A panela queimou!'), $t('Na cozinha, só dá pra ver de perto.')],
  critico: (o) => [$t`Tem crítico ${o}!`, $t('Cada conserto lá vale 2.')],
  excursao: () => [$t('Chegou uma excursão!'), $t('Vai sobrar louça no salão.')],
  entrega: (o) => [$t`Entrega errada ${o}!`, $t('Mandaram comida estragada.')],
  ratos: () => [$t('Tem rato vindo do beco!'), $t('Quem pega primeiro?')],
}
const DESENHO = { cano: 'pia', excursao: 'louca', entrega: 'podre', ratos: 'rato' }
const TRUQUES = {
  ratos: [$t('Soltar ratos'), $t('Solta três ratos de uma vez pra ocupar a equipe.')],
  oleo: [$t('Derramar óleo'), $t('Espalha três poças em volta de você. Quem passa correndo escorrega.')],
  alarme: [$t('Alarme falso'), $t('Todo mundo vê um fogo que não existe, num fogão longe de você.')],
  atraso: [$t('Atrasar a multa'), $t('A próxima multa só cai 8 segundos depois da foto. Dá tempo de sair de perto.')],
}
// o imprevisto t está valendo onde eu estou?
const vale = (t) => { const e = r?.ev; return !!e && e.t === t && !e.a && (e.s < 0 || SALAS[e.s] === salaEm(mim.x, mim.y)) }
function imprevisto() {
  const e = fase === 'jogo' && r.ev, c = $('imprevisto'); c.hidden = !e; if (!e) return memo.ev = ''
  const [cv, d, barra] = c.children, [t, x] = IMPREVISTOS[e.t](SALAS[e.s]?.onde), seg = Math.max(1, Math.ceil((e.a || e.f) / 1000))
  if (novo('ev', [e.t, !e.a])) { c.className = 'papel ' + (e.a ? 'aviso' : ''); pose(cv, 44, 44, 38, (g) => { g.translate(0, .06); (susto[e.t] || problema[DESENHO[e.t]])(g, 0) }); melodia(e.a ? [587, 440, 587] : [523, 784], .12); semDica() }
  texto(d.children[0], t); texto(d.children[1], e.a ? $t`${x} Em ${seg} s.` : x)
  barra.style.transform = `scaleX(${e.a ? 1 - e.a / 4000 : Math.min(1, e.f / (DURA[e.t] || 6000))})`
}
const DURA = { cafe: 18000, patroa: 12000, cano: 18000, fumaca: 16000, critico: 20000 }
const noFogo = (q) => (cel(q.x, q.y + 1) === 2 ? .8 : -1.1) // o fogo aparece em cima do fogão, que pode estar na frente ou atrás do lugar

/* ---------- o que chega da sala ---------- */
sala.aoSegredo = (n) => { s = n; sEm = agora() }
sala.aoRetrato = (n) => {
  const v = r; r = n; rEm = agora(); trancar(n.tr || [])
  const m = eu(); estouDentro(!!m)
  if (m && n.tp !== tp) { tp = n.tp; Object.assign(mim, { x: m.x, y: m.y, vx: 0, vy: 0, liso: 0 }); for (const p of n.ps) { const b = bonecos.get(p.i); if (b) { b.x = p.x; b.y = p.y } } }
  for (const p of n.ps) { const b = bonecos.get(p.i); if (!b) bonecos.set(p.i, { x: p.x, y: p.y, lado: 1, anda: 0, sq: p.s }); else if (p.s !== b.sq) { b.sq = p.s; const q = p.i === sala.eu ? mim : b; dizer(q.x, q.y - .5, $t('Squic!'), '#ffb3c4'); const d = dist(q, mim); if (d < 9) { nota(1900, .08, .05 * (1 - d / 10), 0, 'sine'); nota(2500, .1, .05 * (1 - d / 10), .07, 'sine') } } }
  for (const k of bonecos.keys()) if (!n.ps.some((p) => p.i === k)) bonecos.delete(k)
  for (const q of n.probs) { const c = coisas.get(q.n); if (!c) { coisas.set(q.n, { x: q.x, y: q.y, lado: 1, t: q.t, nasce: agora() }); if (q.t === 'fogo') { melodia([880, 660, 880, 660], .11); tremor = .4 } } else if (q.m && !c.m) { c.m = 1; estoura(q.x, q.y, 14, ['#ffd23f', '#fff']) } }
  for (const [k, c] of coisas) if (!n.probs.some((q) => q.n === k)) {
    coisas.delete(k)
    if (v && n.fase === v.fase && (n.feitos > v.feitos || n.fase === 'espera') && !c.m) { estoura(c.x, c.y, 20, ['#5cc27a', '#ffd23f', '#fff']); if (n.fase === 'jogo') dizer(c.x, c.y - .5, '+' + (n.feitos - v.feitos), '#8ff0ab') }
    else if (v && c.t === 'fogo' && n.fase === 'jogo' && v.fase === 'jogo' && n.multas === v.multas) dizer(c.x, c.y - .5, $t('Era alarme falso!'), '#ffd23f')
  }
  if (v && !v.escuro && n.escuro) melodia([220, 160, 110], .13)
  if (v && n.multas > v.multas && n.fase === 'jogo' && !v.probs.some((q) => q.t === 'fogo' && !n.probs.some((o) => o.n === q.n)) === false) { dizer(mim.x, mim.y - 1.4, $t('O fogo virou multa!'), '#ffd23f'); melodia([300, 200], .2) }
  if (n.fase !== fase) mudou(n.fase)
  paineis()
}
function mudou(f) {
  const antes = fase; fase = f; document.body.className = f; largar(); voto = undefined; dedo = null; semDica()
  if (f !== 'espera') historia.fechar(false)
  if (f === 'reuniao') { chat(true); $('mesa').scrollTop = 0 } else if (antes === 'reuniao') chat(false)
  if (f === 'alerta') { melodia([660, 520, 660, 520, 780], .13, .08); teclas.clear() }
  if (f === 'papel') melodia([196, 262, 330], .2)
  if (f === 'fim') {
    melodia([392, 494, 587, 784], .13)
    if (antes && antes !== 'espera' && eu()) { const deu = r.fim.ganhou === 'fiscal'; contar(!s.fiscal ? '' : deu ? $t('Interditei a cozinha!') : $t('Descobriram que eu era da vigilância.'), deu === !!s.fiscal) }
  }
  if (f === 'jogo') { tela.focus(); if (antes === 'papel' && eu()?.v) dica(s.fiscal ? 'vigilancia' : 'cozinha') }
}

/* ---------- painéis ---------- */
const cor = (c) => { const i = document.createElement('i'); i.className = 'cor'; i.style.background = c; return i }
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e }
const texto = (e, t) => { if (e.textContent !== t) e.textContent = t }
const memo = {}
const novo = (k, v) => { v = JSON.stringify(v); if (memo[k] === v) return false; memo[k] = v; return true }
const lista = (l) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1)
pose($('c-coz'), 64, 76, 50, (g) => { g.translate(0, .16); cozinheiro(g, '#7fe0c3', { feliz: true }) })
pose($('c-fis'), 64, 72, 58, (g) => { g.translate(0, .02); cozinheiro(g, '#ff8fb1', { fiscal: true }) })
function paineis() {
  const m = eu(); imprevisto()
  $('porta').hidden = fase !== 'espera'; $('revela').hidden = fase !== 'papel'; $('alerta').hidden = fase !== 'alerta'; $('mesa').hidden = fase !== 'reuniao'; $('fim').hidden = fase !== 'fim'; $('placar').hidden = fase !== 'jogo'
  if (fase === 'espera') {
    if (novo('equipe', r.ps.map((p) => [p.n, p.c]))) $('equipe').replaceChildren(...r.ps.map((p) => { const l = el('li'); l.append(cor(p.c), p.n); return l }))
    const f = MINIMO - r.ps.length, tem = r.ps.some((p) => p.b)
    texto($('b-bots'), tem ? $t('Tirar os bots') : $t('Completar com bots')); $('b-bots').hidden = !tem && r.ps.length >= 6
    texto($('b-ja'), f > 0 ? (f === 1 ? $t('Falta 1 pessoa') : $t`Faltam ${f} pessoas`) : $t('Começar')); $('b-ja').disabled = f > 0
  }
  if (fase === 'papel') {
    const [c, h, p] = $('revela').children, truque = $('revela').lastElementChild, vigia = s.fiscal && m?.v
    if (novo('papel', [vigia, m?.v, m?.c, s.socios, s.truque, r.tp])) {
      pose(c, 210, 220, 165, (g) => { g.translate(0, .15); m?.v === 0 ? problema.rato(g, 0, { chapeu: m.c }) : cozinheiro(g, m?.c || '#fff', { fiscal: vigia, feliz: !vigia }) })
      $('revela').className = 'cheia ' + (vigia ? 'amarela' : 'verde')
      texto(h, m?.v === 0 ? $t('Você entra na próxima') : vigia ? $t('Você é da vigilância') : $t('Você é da cozinha'))
      texto(p, m?.v === 0 ? $t('Enquanto isso, corre por aí como um rato.') : vigia ? $t`Ninguém sabe. Fotografe ${r.limite} bagunças quando não tiver gente olhando.${s.socios.length ? ' ' + $t`${lista(s.socios.map(nome))} está com você.` : ''}` : $t('Siga os símbolos em volta do círculo e arrume o que encontrar. Alguém da equipe está mentindo.'))
      truque.hidden = !vigia || !TRUQUES[s.truque]; if (!truque.hidden) texto(truque, $t`Seu truque nesta partida: ${TRUQUES[s.truque][0]}. ${TRUQUES[s.truque][1]}`)
    }
  }
  if (fase === 'jogo') {
    $('barra').firstChild.style.width = Math.min(100, (r.feitos / r.meta) * 100) + '%'; $('barra').setAttribute('aria-label', $t`${r.feitos} de ${r.meta} consertos`)
    if (novo('multas', [r.multas, r.limite])) { $('multas').replaceChildren(...Array.from({ length: r.limite }, (_, i) => el('i', i < r.multas ? (i === r.multas - 1 ? 'sim nova' : 'sim') : ''))); $('multas').setAttribute('aria-label', $t`${r.multas} de ${r.limite} multas`) }
  }
  if (fase === 'alerta') {
    const u = r.reun, [c, h, p] = $('alerta').children, quem = pessoa(u.por)
    if (novo('alerta', [u.por, r.tp])) pose(c, 340, 220, 120, (g) => { if (u.sino) { g.translate(0, .15); cozinheiro(g, quem?.c || '#fff', { feliz: true }) } else { g.save(); g.translate(.5, 0); g.scale(1.35, 1.35); problema.multa(g); g.restore(); g.translate(-.55, .2); cozinheiro(g, quem?.c || '#fff', { faz: 0 }) } })
    texto(h, u.sino ? $t('Reunião!') : $t`Multa ${SALAS[u.sala]?.onde || $t('na cozinha')}!`); texto(p, u.sino ? $t`${nome(u.por)} tocou a sineta.` : $t`${nome(u.por)} achou. Alguém da equipe tirou essa foto.`)
  }
  if (fase === 'reuniao') mesa(m)
  if (fase === 'fim' && r.fim) {
    const f = r.fim, venceu = f.ganhou === 'fiscal', [c, h, p, q] = $('fim').children
    $('fim').className = 'cheia ' + (venceu ? 'amarela' : 'verde'); texto(h, venceu ? $t('Interditado!') : $t('A cozinha se salvou!'))
    texto(p, { multas: $t`A vigilância juntou ${r.multas} multas.`, vazia: $t('Demitiram gente demais e não sobrou cozinha.'), pegou: $t('A equipe descobriu o disfarce.'), fugiu: $t('A vigilância foi embora.'), limpa: $t('Arrumaram tudo antes das multas.') }[f.porque])
    if (novo('fiscais', [f, r.ps.length])) {
      const fs = f.fiscais.map(pessoa).filter(Boolean), turma = venceu ? fs : r.ps.filter((p) => !f.fiscais.includes(p.i)).slice(0, 7)
      q.replaceChildren($t('Vigilância:'), ...fs.flatMap((p) => [' ', cor(p.c), p.n]), ...(f.top[0]?.[1] ? ['. ' + $t`Quem mais arrumou: ${nome(f.top[0][0])}, ${f.top[0][1]} vezes`] : []))
      const w = Math.min(innerWidth - 30, 90 + turma.length * 80); pose(c, w, 150, 95, (g) => { turma.forEach((p, i) => { g.save(); g.translate((i - (turma.length - 1) / 2) * .84 * Math.min(1, w / (90 + turma.length * 80)), .25 + (i % 2) * .07); cozinheiro(g, p.c, { feliz: true, fiscal: venceu, lado: i % 2 ? 1 : -1 }); g.restore() }) })
    }
  } else memo.fiscais = ''
}
function mesa(m) {
  const u = r.reun, sai = u.sai, posso = !!m?.v && !sai
  $('pergunta').hidden = !!sai; $('saiu').hidden = !sai; $('tempo').hidden = !!sai; $('urna').hidden = !!sai
  if (sai) {
    const p = sai.id && pessoa(sai.id), [c, d] = $('saiu').children
    $('saiu').className = sai.fiscal ? 'era' : ''; c.hidden = !p
    if (p && novo('saiu', [sai, r.tp])) { pose(c, 110, 116, 88, (g) => { g.translate(0, .15); cozinheiro(g, p.c, { fiscal: sai.fiscal }) }); melodia(sai.fiscal ? [523, 659, 784, 1046] : [330, 262, 196], .15) }
    texto(d.children[0], !p ? $t('Ninguém foi demitido') : sai.fiscal ? $t`${p.n} era da vigilância!` : $t`${p.n} só cozinhava`)
    texto(d.children[1], !p ? (sai.empate ? $t('Deu empate.') : $t('A maioria pulou o voto.')) : sai.fiscal ? $t('Demissão certa.') : $t('Saiu com raiva e denunciou o restaurante: mais 1 multa.'))
  } else $('tempo').firstChild.style.width = (r.falta / 45000) * 100 + '%'
  $('caso').hidden = !!sai
  texto($('caso'), u.sino ? $t`${nome(u.por)} tocou a sineta.` : $t`${TIPOS[u.tipo].nome} ${SALAS[u.sala]?.onde || $t('na cozinha')}. Quem achou a multa foi ${nome(u.por)}.`)
  $('pula').hidden = !posso; $('pula').setAttribute('aria-pressed', voto === null)
  texto($('urna').lastElementChild, !m?.v ? $t('Quem virou rato não vota.') : voto === undefined ? $t('Conversem antes: quem tava lá? Quem viu alguém?') : voto ? $t`Seu voto: ${nome(voto)}. Dá pra trocar.` : $t('Você pulou. Dá pra trocar.'))
  if (!novo('mesa', [u, voto, posso, r.ps.map((p) => [p.i, p.v, p.n])])) return
  const foco = document.activeElement?.dataset?.id
  $('cartas').style.setProperty('--n', r.ps.length < 5 ? r.ps.length : Math.min(6, Math.ceil(r.ps.length / 2)))
  $('cartas').replaceChildren(...r.ps.map((p) => {
    const b = el('button', 'voto' + (p.v ? '' : ' fora')); b.disabled = !posso || !p.v || p.i === sala.eu; b.dataset.id = p.i; if (posso && !b.disabled) b.setAttribute('aria-pressed', voto === p.i)
    b.append(pose(el('canvas'), 84, 84, 62, (g) => { g.translate(0, .15); p.v || p.i === sai?.id ? cozinheiro(g, p.c, { fiscal: p.i === sai?.id && sai.fiscal }) : problema.rato(g, 0, { chapeu: p.c }) }), el('span', '', p.i === sala.eu ? $t`${p.n} (você)` : p.n))
    if (!sai && u.falas[p.i]) b.append(el('small', '', u.falas[p.i]))
    if (!sai && p.i in u.votos) { const j = el('span', 'ja'); j.title = $t('Já votou'); b.append(j) }
    if (sai) { const l = el('span', 'quem'); for (const [de, em] of Object.entries(u.votos)) if (em === p.i) l.append(cor(pessoa(de)?.c || '#999')); b.append(l) }
    b.onclick = () => votar(p.i)
    return b
  }))
  if (foco) $('cartas').querySelector(`[data-id="${CSS.escape(foco)}"]`)?.focus()
}
function votar(v) { voto = v; agir({ voto: v }); nota(520, .08); mesa(eu()) }
$('pula').onclick = () => votar(null)
$('b-bots').onclick = () => agir({ bots: !r.ps.some((p) => p.b) })
$('b-ja').onclick = () => agir({ comecar: 1 })
$('fim').querySelector('button').onclick = () => agir({ denovo: 1 })

/* ---------- ações ---------- */
const onde = (p) => salaEm(p.x, p.y)?.onde || $t('na cozinha')
const levando = () => r.probs.find((q) => q.p === sala.eu)
const papelPerto = () => r.probs.filter((q) => q.m && dist(q, mim) < 1.7 && enxerga(mim, q, 3))[0]
function largar() {
  if (!faz) return
  faz.jogo?.fechar(); faz = null; $('tarefa').hidden = true; agir({ w: 0 }); tela.focus()
}
function arrumar(q) {
  largar(); faz = { n: q.n }; agir({ w: q.n }); $('tarefa').hidden = false; texto($('tarefa').querySelector('h2'), TIPOS[q.t].faz)
  faz.jogo = abrir(q.t, $('area'), { som: (f, d, v, a) => nota(f, d, v, a), aviso: (t) => texto($('tarefa').querySelector('p'), t), progresso: (f) => ($('feito').firstChild.style.width = f * 100 + '%'), pronto: () => { agir(q.t === 'luz' ? { religou: 1 } : { fez: q.n }); largar() } })
}
function fotografar(q) { largar(); faz = { n: q.n, foto: agora() }; agir({ w: q.n }) }
$('tarefa').querySelector('button').onclick = largar
function acoes() {
  const m = eu(); if (fase !== 'jogo' || !m || faz) return []
  if (!m.v) return [{ t: $t('Guinchar'), c: 'e', forte: 1, f: () => agir({ guincho: 1 }) }]
  const l = [], papel = papelPerto(), leva = levando()
  const q = r.probs.map((q) => ({ ...q, ...(coisas.get(q.n) && !q.p ? { x: coisas.get(q.n).x, y: coisas.get(q.n).y } : {}) })).filter((q) => !q.m && !q.p && q.t !== 'fogo' && dist(q, mim) < 1.6 && enxerga(mim, q, 3)).sort((a, b) => dist(a, mim) - dist(b, mim))[0]
  if (papel) l.push({ t: $t('Chamar todo mundo'), c: 'e', forte: 1, f: () => agir({ achou: papel.n }) })
  else if (r.escuro && dist(QUADRO, mim) < 1.7) l.push({ t: $t('Religar a luz'), c: 'e', forte: 1, f: () => arrumar({ n: -1, t: 'luz' }) })
  else if (leva && s.fiscal) { if (LIXEIRAS.some((x) => dist(x, mim) < 1.6)) l.push({ t: $t('Jogar fora'), c: 'e', f: () => agir({ jogou: 1 }) }) }
  else if (q) {
    if (MAO.includes(q.t)) l.push({ t: s.fiscal ? lados <= 700 ? $t('Disfarçar') : $t('Arrumar pra disfarçar') : TIPOS[q.t].bt, c: 'e', forte: !s.fiscal, f: () => arrumar(q) })
    else if (s.fiscal) l.push({ t: q.t === 'rato' ? $t('Pegar o rato') : $t('Pegar o lixo'), c: 'e', f: () => agir(q.t === 'rato' ? { fez: q.n } : { pegou: q.n }) })
    if (s.fiscal) { const e = falta(s.desc, sEm); l.push({ t: vale('patroa') ? $t('Sem foto agora') : e > 0 ? $t`Foto em ${e} s` : s.arma ? $t('Foto com atraso') : $t('Fotografar'), c: 'f', forte: 1, nao: e > 0 || vale('patroa'), f: () => fotografar(q) }) }
  } else if (dist(SINETA, mim) < 2 && s.sinos > 0) { const e = falta(r.sino, rEm); l.push({ t: r.escuro ? $t('Sineta sem luz') : e > 0 ? $t`Sineta em ${e} s` : $t('Tocar a sineta e votar'), c: 'e', nao: r.escuro || e > 0, f: () => agir({ sino: 1 }) }) }
  if (s.fiscal && !r.escuro) { const e = falta(s.apronta, sEm); if (e > 0) l.push({ t: $t`Aprontar em ${e} s`, c: 'q', nao: 1 }); else l.push({ t: $t('Apagar a luz'), c: 'q', f: () => agir({ apronta: 'luz' }) }, { t: (TRUQUES[s.truque] || TRUQUES.ratos)[0], c: 'r', nao: s.truque === 'alarme' && r.probs.some((q) => q.t === 'fogo'), f: () => agir({ apronta: 'truque' }) }) }
  return l
}
function botoes() {
  const l = acoes(), cx = $('acoes')
  if (novo('acoes', l.map((a) => [a.c, a.forte]))) cx.replaceChildren(...l.map((a) => { const b = el('button', a.forte ? 'forte' : ''), k = el('kbd', '', a.c.toUpperCase()); b.append(el('span'), k); b.onclick = () => { usar(a.c); tela.focus() }; return b }))
  l.forEach((a, i) => { const b = cx.children[i]; texto(b.firstChild, a.t); b.disabled = !!a.nao })
}
const usar = (c) => { const a = acoes().find((a) => a.c === c); if (a && !a.nao) a.f() }

// o que fazer agora: um objetivo só, com destino. Vira o cartão de baixo e o símbolo na borda. Trilha e seta, só no que é urgente
function objetivo() {
  const m = eu(); if (!m) return null
  if (fase === 'espera') { const q = r.probs[0]; return q && largo() && { i: 'rato', t: $t('Enquanto espera, pega o rato!'), d: $t('Ande com as setas, WASD ou segurando o clique.'), alvo: coisas.get(q.n) } }
  if (fase !== 'jogo') return null
  if (!m.v) return { i: 'rato', t: $t('Você virou um rato'), d: $t('Corra por aí e guinche perto de quem estiver aprontando.') }
  const fogo = r.probs.find((q) => q.t === 'fogo'), leva = levando(), q = r.probs.find((q) => q.n === m.t && !q.m), papel = !faz && papelPerto(), pos = q && (coisas.get(q.n) || q)
  if (papel) return { i: 'multa', t: $t('Achou uma multa!'), d: $t('Chame todo mundo pra votar.') }
  if (s.fiscal) {
    const e = falta(s.desc, sEm)
    if (s.vai !== undefined && !leva) return { c: 'vigia', i: 'multa', t: $t('Saia de perto!'), d: $t('A multa cai daqui a pouco.'), alvo: q?.n === s.vai ? null : pos }
    if (vale('patroa') && e <= 0) return { c: 'vigia', i: q?.t, t: $t('Disfarce'), d: $t('Dona Cida está olhando.'), alvo: leva ? lixeiraPerto(mim) : pos }
    return { c: 'vigia', i: e > 0 ? q?.t : 'multa', t: e > 0 ? $t('Disfarce') : $t('Fotografe sem ninguém ver'), d: e > 0 ? $t`A câmera volta em ${e} s.` : q ? $t`${TIPOS[q.t].nome} ${onde(q)}.` : '', alvo: leva ? lixeiraPerto(mim) : pos }
  }
  if (fogo) return { c: 'urgente', i: 'fogo', t: $t('Apague o fogo!'), d: dist(fogo, mim) < 2.1 ? (fogo.j < fogo.k ? $t('Sozinho não apaga. Segure aí até chegar ajuda!') : $t('Isso! Fiquem juntos até apagar.')) : fogo.j >= fogo.k ? $t('Já tem gente apagando.') : fogo.j === 1 ? $t('Tem alguém lá segurando. Vai ajudar!') : $t`Precisa de ${fogo.k > 1 ? $t('duas pessoas') : $t('você')}. Faltam ${Math.max(0, falta(fogo.r, rEm))} s.`, alvo: fogo }
  if (r.escuro) return { c: 'urgente', i: 'luz', t: $t('Religue a luz!'), d: $t('O quadro fica no escritório.'), alvo: QUADRO }
  if (leva) { const l = lixeiraPerto(mim); return { i: 'lixo', t: $t('Leve até a lixeira'), d: $t`Tem uma ${onde(l)}.`, alvo: l } }
  if (q) return { i: q.t, t: TIPOS[q.t].faz, d: (salaEm(q.x, q.y) === salaEm(mim.x, mim.y) && (TIPOS[q.t].perto || $t('É aqui nesta sala.'))) || $t`Está ${onde(q)}.`, alvo: pos }
  return { i: 'louca', t: $t('Tudo em ordem'), d: $t('Por enquanto.') }
}
let obj = null
function cartao() {
  obj = objetivo(); const c = $('cartao'); c.hidden = !obj || !!faz?.jogo; if (!obj) return
  const [cv, d] = c.children
  if (novo('cartao', [obj.i, obj.t, obj.c])) { c.className = 'papel ' + (obj.c || ''); void c.offsetWidth; c.classList.add('muda'); pose(cv, 50, 50, obj.i === 'fogo' ? 38 : 42, (g) => { if (obj.i === 'fogo') g.translate(0, .3); problema[obj.i || 'multa'](g) }) }
  texto(d.children[0], obj.t); texto(d.children[1], obj.d)
}

const DIRECOES = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }
addEventListener('keydown', (e) => {
  if (faz?.jogo && e.code === 'Space') { e.preventDefault(); if (!e.repeat) faz.jogo.tecla(true); return }
  if (DIRECOES[e.code]) { if (fase === 'jogo' || fase === 'espera') e.preventDefault(); teclas.add(e.code) }
  if (e.repeat) return
  if (e.code === 'Escape') largar()
  if (e.code === 'KeyE' || (e.code === 'Space' && e.target === tela)) usar('e')
  if (e.code === 'KeyF') usar('f')
  if (e.code === 'KeyQ') usar('q')
  if (e.code === 'KeyR') usar('r')
})
addEventListener('keyup', (e) => { teclas.delete(e.code); if (e.code === 'Space') faz?.jogo?.tecla(false) }); addEventListener('blur', () => { teclas.clear(); dedo = null }); aoVirar(() => { dedo = null })
// no toque, o direcional nasce onde o dedo encostar, pra mão não tapar o boneco. No mouse, anda na direção do ponteiro
let base = null, dono = null
const ALCANCE = 44
tela.onpointerdown = (e) => { if (dedo) return; dono = e.pointerId; tela.setPointerCapture(dono); dedo = [e.clientX, e.clientY]; base = e.pointerType === 'mouse' ? null : [...dedo]; tela.focus() }
tela.onpointermove = (e) => {
  if (!dedo || e.pointerId !== dono) return
  dedo = [e.clientX, e.clientY]
  if (base) { const x = dedo[0] - base[0], y = dedo[1] - base[1], d = Math.hypot(x, y); if (d > ALCANCE) { base[0] += x * (1 - ALCANCE / d); base[1] += y * (1 - ALCANCE / d) } }
}
tela.onpointerup = tela.onpointercancel = (e) => { if (e.pointerId === dono) dedo = null }

/* ---------- quadro ---------- */
function mover(dt, t) {
  const m = eu(); if (!m || (fase !== 'jogo' && fase !== 'espera')) return
  let x = 0, y = 0
  for (const c of teclas) { x += DIRECOES[c][0]; y += DIRECOES[c][1] }
  if (dedo) { const [cx, cy] = base || centro(); x = dedo[0] - cx; y = dedo[1] - cy; if (Math.hypot(x, y) < (base ? 8 : 14)) x = y = 0 }
  if (faz?.jogo) x = y = 0 // dentro do minijogo o corpo fica parado
  const d = Math.hypot(x, y), v = PASSO * (vale('cafe') ? CAFE : 1) * (m.v ? (levando() ? .88 : 1) : 1.25)
  if (d && faz?.foto) largar()
  if (m.v && mim.liso <= 0 && t > mim.firme && Math.hypot(mim.vx, mim.vy) > 2 && r.probs.some((q) => q.t === 'gordura' && !q.m && dist(q, mim) < .5)) { mim.liso = .75; const k = 7.2 / Math.hypot(mim.vx, mim.vy); mim.vx *= k; mim.vy *= k; dizer(mim.x, mim.y - .9, $t('Ops!')); nota(900, .3, .05, 0, 'sine'); nota(400, .3, .05, .12, 'sine') }
  if (mim.liso > 0) { mim.liso -= dt; mim.gira += dt * 16.7 * mim.lado; if (mim.liso <= 0) { mim.gira = 0; mim.firme = t + 1500 } }
  else { const k = 1 - Math.exp(-dt * (m.v && vale('cano') ? 2.4 : 16)); mim.vx += ((d ? (x / d) * v : 0) - mim.vx) * k; mim.vy += ((d ? (y / d) * v : 0) - mim.vy) * k; if (Math.abs(x) > d * .2 && d) mim.lado = Math.sign(x) }
  const ax = mim.x, ay = mim.y
  if (Math.hypot(mim.vx, mim.vy) > .05) { const h = Math.hypot(mim.vx, mim.vy); andar(mim, Math.abs(mim.vx) < h * .02 ? 0 : mim.vx * dt, Math.abs(mim.vy) < h * .02 ? 0 : mim.vy * dt) }
  const n = Math.hypot(mim.x - ax, mim.y - ay)
  if (d && t > bateu && r.tr?.some((i) => { const [a, b, w, h] = PORTAS[i]; return Math.hypot(Math.max(a - mim.x, 0, mim.x - a - w), Math.max(b - mim.y, 0, mim.y - b - h)) < .36 })) { bateu = t + 4000; dizer(mim.x, mim.y - .9, $t('Trancada!'), '#ffd23f'); nota(140, .1, .05); nota(120, .1, .05, .1) }
  if (n > dt * .8) { const pe = Math.floor(mim.anda / Math.PI); mim.anda += n * 3.1; if (fase === 'jogo' && m.v && Math.floor(mim.anda / Math.PI) !== pe) { nota(95 + Math.random() * 25, .04, .025, 0, 'sine'); po.push({ x: mim.x, y: mim.y + .38, vx: 0, vy: -.3, t: 0, d: .3, c: 'rgba(255,255,255,.5)', r: .07 }) } } else mim.anda = 0
  // rato e lixo se resolvem encostando. Quem é da vigilância escolhe no botão
  if (m.v && t > encostou && (!s.fiscal || fase === 'espera') && !faz) for (const q of r.probs) {
    const c = coisas.get(q.n); if (!c || q.m || q.p) continue
    if (q.t === 'rato' && dist(c, mim) < .72) { encostou = t + 350; agir({ fez: q.n }); melodia([880, 1175], .07); break }
    if (q.t === 'lixo' && dist(c, mim) < .7 && !levando()) { encostou = t + 500; agir({ pegou: q.n }); nota(300, .12); break }
  }
  if (m.v && !s.fiscal && t > encostou && fase === 'jogo' && levando() && LIXEIRAS.some((l) => dist(l, mim) < 1.05)) { encostou = t + 500; agir({ jogou: 1 }); melodia([330, 523], .08) }
}
let ultPos = 0, pos = ''
function avisarPos(t) { const p = mim.x.toFixed(2) + ',' + mim.y.toFixed(2); if (eu() && t - ultPos > (p === pos ? 1000 : 90)) { ultPos = t; pos = p; agir({ pos: p.split(',').map(Number), tp }) } }
const deitado = () => altos <= 480, largo = () => lados > 700 && !deitado(), emPe = () => lados <= 700 && !deitado()
const centro = () => fase === 'espera' ? (largo() ? [lados / 2 + 200, altos / 2 - 30] : [lados / 2, altos * .15 + 10]) : deitado() ? [lados / 2, altos / 2] : emPe() ? [lados / 2, 62 + (altos - 224) / 2] : [lados / 2, (altos - 80) / 2]
function casa() { const m = Math.min(lados, altos); if (fase === 'espera') return largo() ? Math.min((lados - 440) / 2.2, altos / 2 - 90, 250) / VISAO : (altos * .15) / VISAO; return (deitado() ? altos / 2 - 14 : emPe() ? Math.max(90, Math.min(lados * .44, (altos - 224) / 2)) : Math.max(24, Math.min(m * .4, (altos - 215) / 2))) / (s.fiscal && eu()?.v ? VISAO_FISCAL : VISAO) }

const trancas = () => r.tr?.forEach((i) => trancada(g, PORTAS[i]))
function chaoDoImprevisto(seg) {
  const e = r.ev; if (fase !== 'jogo' || !e || e.a || e.s < 0) return
  const [x, y, w, h] = SALAS[e.s].r
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
  if (e.t === 'critico') { g.fillStyle = `rgba(255,210,63,${.3 + Math.sin(seg * 3) * .06})`; g.fillRect(x, y, w, h) }
  if (e.t === 'cano') { g.fillStyle = 'rgba(95,168,201,.45)'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .05; for (let i = 0; i < w * h / 4; i++) { const b = (seg * .5 + i * .37) % 1; g.globalAlpha = 1 - b; g.beginPath(); g.ellipse(x + (i * 2.63) % w, y + (i * 1.71) % h, .1 + b * .5, .06 + b * .28, 0, 0, 7); g.stroke() } }
  g.restore()
}
function fumaca(seg) {
  const e = r.ev; if (fase !== 'jogo' || e?.t !== 'fumaca' || e.a) return
  const [x, y, w, h] = SALAS[e.s].r
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
  for (let i = 0; i < 40; i++) bola(g, x + (i * 3.17 + seg * .4) % w, y + (i * 1.93 + Math.sin(seg * .5 + i) * .4) % h, 1.1 + (i % 3) * .3, 'rgba(201,205,200,.2)')
  g.restore()
}
function desenhar(t) {
  const dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight
  if (tela.width !== Math.round(w * dpr) || tela.height !== Math.round(h * dpr)) { tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr) }
  lados = w; altos = h
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0d1a18'; g.fillRect(0, 0, w, h)
  if (!r || !['jogo', 'espera'].includes(fase)) return
  const m = eu(), px = casa(), seg = calmo ? 0 : t / 1000, vigia = s.fiscal && m?.v && fase === 'jogo'
  let [cx, cy] = centro(); if (tremor > 0 && !calmo) { cx += Math.sin(t * .09) * tremor * 14; cy += Math.cos(t * .11) * tremor * 14 }
  const noMundo = () => { g.translate(cx, cy); g.scale(px, px); g.translate(-mim.x, -mim.y) }
  g.save(); g.globalAlpha = r.escuro ? .03 : .065; noMundo(); g.drawImage(mapa, 0, 0, W, H); trancas(); g.restore() // a planta aparece quase apagada fora do círculo
  g.save()
  const contorno = new Path2D()
  for (let i = 0; i < 260; i++) { const a = (i / 260) * Math.PI * 2, c = Math.cos(a) || 1e-9, se = Math.sin(a) || 1e-9, d = Math.min(visao, raio(mim.x, mim.y, c, se, visao) + .85) * px; contorno.lineTo(cx + c * d, cy + se * d) }
  contorno.closePath(); g.save(); g.clip(contorno)
  noMundo(); g.drawImage(mapa, 0, 0, W, H); trancas(); chaoDoImprevisto(seg)
  for (const f of VAPOR) for (let i = 0; i < 3; i++) { const b = (seg * .5 + i / 3 + f.x) % 1; bola(g, f.x - .6 + Math.sin(b * 6 + i) * .12, f.y + .75 - b * .9, .08 + b * .16, `rgba(255,255,255,${.35 * (1 - b)})`) } // vapor
  // trilha até o objetivo
  const alvo = obj?.alvo
  const guia = obj?.c === 'urgente' || fase === 'espera'
  if (alvo && guia && longe(mim, alvo) > 0) {
    let p = { x: mim.x, y: mim.y }; const pts = []
    for (let i = 0; i < 9; i++) { const n = rumo(p, alvo); pts.push(n); if (n === alvo) break; p = n }
    const cor = vigia ? '#ffd23f' : obj.c === 'urgente' ? '#e5432d' : '#ffb300'; let ant = mim, resto = .75 - ((seg * 1.6) % .5)
    for (const n of pts) { const d = dist(ant, n); while (resto < d) { const k = resto / d; const x = ant.x + (n.x - ant.x) * k, y = ant.y + (n.y - ant.y) * k + .3; if (dist({ x, y }, mim) > .55) { bola(g, x, y, .11, 'rgba(20,43,39,.75)'); bola(g, x, y, .075, cor) } resto += .5 } resto -= d; ant = n }
  }
  if (r.escuro) { g.save(); g.translate(QUADRO.x, .62); g.scale(.75, .75); problema.luz(g); g.restore() }
  const l = []
  for (const q of r.probs) {
    if (q.p) continue
    const c = coisas.get(q.n); if (!c) continue
    const chao = ['gordura', 'pia'].includes(q.t) && !q.m
    l.push({ y: chao ? -1 : q.t === 'fogo' ? c.y + noFogo(c) + .1 : c.y, f() {
      const n = Math.min(1, (agora() - c.nasce) / 260), e = q.m ? 1.15 : 1; g.translate(c.x, c.y); g.scale(n * e, n * e)
      if (!q.m && MAO.includes(q.t) && q.n === m?.t) { g.strokeStyle = '#ffb300'; g.lineWidth = .06; g.globalAlpha = .5 + Math.sin(seg * 5) * .3; g.beginPath(); g.ellipse(0, .1, .72, .56, 0, 0, 7); g.stroke(); g.globalAlpha = 1 }
      if (q.t === 'fogo' && !q.m) { g.translate(0, noFogo(c)); bola(g, 0, 0, 1.3 + Math.sin(seg * 9) * .1, 'rgba(255,154,61,.22)') }
      if (q.t === 'rato' && !q.m) { g.scale(c.lado * 1.1, 1.1); problema.rato(g, seg, { anda: c.corre }) } else problema[q.m ? 'multa' : q.t](g, seg + q.n, { v: q.v })
    } })
  }
  const nomes = []
  const gente = r.ps.filter((p) => p.i !== sala.eu).map((p) => ({ p, b: bonecos.get(p.i), w: p.w })); if (m) gente.push({ p: m, b: mim, w: faz ? 1 : 0 })
  const fogo = r.probs.find((q) => q.t === 'fogo')
  for (const { p, b, w: tr } of gente) l.push({ y: b.y, f() {
    g.translate(b.x, b.y); if (p.o) g.globalAlpha = .4
    nomes.push([p, b.x, b.y])
    if (!p.v && fase !== 'espera') { g.scale(b.lado * 1.15, 1.15); return problema.rato(g, seg, { chapeu: p.c, anda: b.anda }) }
    g.scale(1.18, 1.18)
    const apaga = fogo && dist(b, fogo) < 2.1
    cozinheiro(g, p.c, { lado: apaga ? Math.sign(fogo.x - b.x) || 1 : b.lado, anda: calmo ? 0 : b.anda, faz: tr ? seg || .1 : 0, leva: r.probs.some((q) => q.p === p.i), gira: b.gira || 0, pisca: Math.sin(seg * 1.3 + p.n.length * 2) > .985 ? .1 : 1 })
    if (tr) for (let i = 0; i < 3; i++) bola(g, (i - 1) * .18, -.86 - (Math.floor(t / 220) % 3 === i ? .06 : 0), .07, '#142b27') // arrumar e fotografar parecem iguais de fora
    if (apaga && !calmo && Math.random() < .6) { const a = Math.atan2(fogo.y + noFogo(fogo) - b.y, fogo.x - b.x), k = Math.hypot(fogo.y + noFogo(fogo) - b.y, fogo.x - b.x) * 2.2; po.push({ x: b.x + Math.cos(a) * .4, y: b.y + Math.sin(a) * .4, vx: Math.cos(a + Math.random() * .4 - .2) * k, vy: Math.sin(a + Math.random() * .4 - .2) * k, t: 0, d: .45, c: '#fff', r: .16, g: 0 }) }
  } })
  l.sort((a, b) => a.y - b.y).forEach((o) => { g.save(); o.f(); g.restore() })
  for (const p of po) bola(g, p.x, p.y, p.r * (1 - (p.t / p.d) * .8), p.c)
  fumaca(seg)
  // luz: quente no meio, mais escura na borda
  g.restore(); g.save(); g.clip(contorno)
  const lz = g.createRadialGradient(cx, cy, visao * px * .3, cx, cy, visao * px); lz.addColorStop(0, 'rgba(255,214,120,.1)'); lz.addColorStop(.6, 'rgba(13,26,24,.04)'); lz.addColorStop(1, r.escuro ? 'rgba(13,26,24,.8)' : 'rgba(13,26,24,.5)'); g.fillStyle = lz; g.fillRect(0, 0, w, h)
  noMundo(); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '700 .29px Onest,sans-serif'
  for (const [p, x, y] of nomes) { if (!p.v && fase !== 'espera') continue; g.lineWidth = .11; g.strokeStyle = s.socios.includes(p.i) ? '#ffd23f' : '#142b27'; g.fillStyle = s.socios.includes(p.i) ? '#142b27' : '#fff'; g.strokeText(p.n, x, y + .84); g.fillText(p.n, x, y + .84) }
  for (const d of ditos) { g.globalAlpha = Math.min(1, (1 - d.i) * 3); g.font = '.52px "Bagel Fat One"'; g.lineWidth = .14; g.strokeStyle = '#142b27'; g.strokeText(d.t, d.x, d.y - d.i * .8); g.fillStyle = d.c; g.fillText(d.t, d.x, d.y - d.i * .8) }
  g.restore(); g.restore()
  if (faz?.foto) { const f = Math.min(1, (agora() - faz.foto) / FOTO); g.strokeStyle = '#142b27'; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, px * 1.25, 0, 7); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, px * 1.25, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.stroke() }
  if (dedo && base && !faz?.jogo) { bola(g, ...base, ALCANCE + 14, 'rgba(251,247,236,.14)'); g.strokeStyle = 'rgba(251,247,236,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(...base, ALCANCE + 14, 0, 7); g.stroke(); bola(g, ...dedo, 24, 'rgba(251,247,236,.75)') }
  if (fase !== 'jogo') return
  // na borda do círculo: a seta do objetivo, e pra vigilância também o resto da bagunça
  const R = visao * px + (deitado() ? -16 : 26),   // deitado o círculo encosta nos botões, então os símbolos ficam por dentro
     na = (a, z, c, i, seta, fg = {}) => { const x = Math.max(z + 6, Math.min(w - z - 6, cx + Math.cos(a) * R)), y = Math.max(z + 6, Math.min(h - z - 6, cy + Math.sin(a) * R)); if (seta) { g.save(); g.translate(x, y); g.rotate(a); const p = 4 + Math.sin(seg * 6) * 3; g.fillStyle = c; g.beginPath(); g.moveTo(z + 13 + p, 0); g.lineTo(z * .55 + p, -z * .75); g.lineTo(z * .55 + p, z * .75); g.fill(); g.restore() } bola(g, x, y, z, c); g.save(); g.translate(x, y + (i === 'fogo' ? z * .4 : 0)); g.scale(z * 1.35, z * 1.35); problema[i](g, 0, fg); g.restore() }
  if (vigia) for (const q of r.probs) if (!q.m && !q.p && q.t !== 'fogo' && q.n !== m.t && dist(q, mim) > visao) na(Math.atan2(q.y - mim.y, q.x - mim.x), 13, '#7d7a5c', q.t)
  if (alvo && !(dist(alvo, mim) < visao && enxerga(mim, alvo, visao))) {
    let p = alvo; if (guia) p = mim, [0, 0, 0, 0, 0].every(() => { const n = rumo(p, alvo), fim = n === alvo || !enxerga(mim, n, 9); p = n; return !fim })
    na(Math.atan2(p.y - mim.y, p.x - mim.x), 22, obj.c === 'urgente' ? '#ff8a6b' : '#ffd23f', obj.i === 'multa' ? r.probs.find((q) => q.n === m.t)?.t || 'multa' : obj.i, guia)
  }
}
let antes = agora()
function quadro(t) {
  requestAnimationFrame(quadro)
  const dt = Math.min(.05, Math.max(0, (t - antes) / 1000)); antes = t
  if (r) {
    mover(dt, t); avisarPos(t)
    const k = 1 - Math.exp(-dt * 12)
    for (const p of r.ps) { const b = bonecos.get(p.i), dx = p.x - b.x, dy = p.y - b.y; b.x += dx * k; b.y += dy * k; if (Math.hypot(dx, dy) > .06) { b.anda += dt * 14; if (Math.abs(dx) > .04) b.lado = Math.sign(dx) } else b.anda = 0 }
    for (const q of r.probs) { const c = coisas.get(q.n), dx = q.x - c.x, dy = q.y - c.y; c.x += dx * k; c.y += dy * k; c.corre = Math.hypot(dx, dy) > .05; if (Math.abs(dx) > .04) c.lado = Math.sign(dx) }
    for (let i = po.length; i--;) { const p = po[i]; p.t += dt; if (p.t > p.d) { po.splice(i, 1); continue } if (p.g !== 0) p.vy += 5 * dt; p.x += p.vx * dt; p.y += p.vy * dt }
    for (let i = ditos.length; i--;) if ((ditos[i].i += dt / 1.1) >= 1) ditos.splice(i, 1)
    tremor = Math.max(0, tremor - dt)
    const m = eu(), alvo = fase === 'espera' || !m?.v ? VISAO : Math.min(s.fiscal ? VISAO_FISCAL : r.escuro ? VISAO_ESCURO : VISAO, vale('fumaca') ? VISAO_FUMACA : 9)
    visao += (alvo - visao) * (1 - Math.exp(-dt * 5))
    if (faz && (faz.n === -1 ? !r.escuro : !r.probs.some((q) => q.n === faz.n && !q.m))) largar()
    if (faz?.foto && vale('patroa')) largar()
    if (faz?.foto && agora() - faz.foto >= FOTO) { agir({ foto: faz.n }); if (!calmo) $('flash').animate([{ opacity: .6 }, { opacity: 0 }], 260); nota(1400, .05, .05, 0, 'square'); nota(900, .05, .05, .07, 'square'); largar() }
    cartao(); botoes()
  }
  desenhar(t)
}
requestAnimationFrame(quadro)
if (parent === window) window.__jogo = { mim, faz: () => faz }
