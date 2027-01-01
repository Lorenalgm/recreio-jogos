import * as T from 'three'
import { PRODUTOS, COISAS, MELHORIAS, FREGUESES, NOMES, CORES, EVENTOS, INICIO, PONTO, PASSOU, criarPlanta, andar, FORNO, BOLO, AGUA, GELO, local, carroDe } from './loja.js'
import { DUR, F, abrirFregues } from './regras.js'
import { criarCena } from './cena.js'
import { criarBoneco } from '../gincana/boneco.js'
import { criarCaixa } from './caixa.js'
import { sala, conduz, mandar, agir, avisar, curto, doZero, NOME, COR, CHAPEU, COM_GENTE, aoVirar } from './sala.js'
import { criarArruma } from './arruma.js'
import * as Som from './som.js'
const $ = (id) => document.getElementById(id), agora = () => performance.now(), lim = (v, a, b) => Math.max(a, Math.min(b, v)), reais = (v) => '¤' + Math.round(v).toLocaleString($local)
// o ¤ vira o desenho da moeda
const escreve = (e, s) => { if (e.dataset.t === String(s)) return; e.dataset.t = s; e.textContent = ''; String(s).split('¤').forEach((p, i) => { if (i) { const m = document.createElement('i'); m.className = 'moeda'; e.append(m) } e.append(p) }) }
try { await Promise.all([document.fonts.load('90px Cartaz', 'Fiado só amanhã 0,00'), document.fonts.load('17px "Archivo Narrow"', 'R$ 0')]) } catch {}
const cen = criarCena($('c')), ICO = cen.icones.map((c) => c.toDataURL()), RODO = cen.iconeRodo.toDataURL()

/* ---------- gente ---------- */
const corpo = (x, z) => ({ x, z, a: 0, s: -z, y: 0, vx: 0, vs: 0, ang: 0, chao: true, tonto: 0, peixe: 0, morto: 0, f: 0 })
const eu = { ...corpo(5, 6.8), a: Math.PI * 0.88, cam: [], leva: -1, caixa: -1, vel: 0, kx: 0, kz: 0, dx: 0, dz: 0 }, outras = new Map(), fregueses = new Map(), sobra = new Map(); let ajudante = null
// o que vai na mão: caixa do estoque com as duas, cestinha ou sacola num braço, rodo pra limpar
function criarCarga() {
  const g = new T.Group(); cen.cena.add(g); let sig = '', modo = '', cai = 0, ang = 0, vang = 0, giro = 0, va = 0, vl = 0
  return { g, por(m, lista = []) { const s = m + '|' + lista; if (s === sig) return; const cresce = m === 'cesta' && s.length > sig.length; sig = s; modo = m; while (g.children.length) g.remove(g.children[0]); if (!m) return
      const c = new T.Mesh({ caixa: cen.caixa, cesta: cen.cesta, sacola: cen.sacola, rodo: cen.rodo, balde: cen.balde, garrafao: cen.formas[AGUA] }[m], m === 'cesta' ? cen.brilho : cen.mat); c.castShadow = true; g.add(c)
      const vagas = m === 'caixa' ? [[-0.16, 0.24, 0], [0.16, 0.27, 0]] : [[-0.11, 0.07, 0.06], [0.11, 0.07, -0.05], [0, 0.16, -0.02], [-0.1, 0.2, -0.07], [0.12, 0.2, 0.06]]; lista.slice(0, vagas.length).forEach((e, i) => { const q = new T.Mesh(cen.formas[e], cen.brilho); q.castShadow = true; q.position.set(...vagas[i]); q.rotation.set(m === 'cesta' ? 0.12 : 0, i * 0.9, m === 'cesta' ? (i % 2 ? -0.2 : 0.2) : 0); q.scale.setScalar(m === 'caixa' ? 0.86 : 0.56); c.add(q) }); if (cresce && lista.length) cai = 1 },
    mover(p, t, dt, k = 1) {
      g.visible = !!modo && !(p.tonto > 0); if (!g.visible) return; const v = Math.min(1, Math.hypot(p.vx, p.vs) / 3), M = p.b.g.children; cai = Math.max(0, cai - dt * 4); g.position.set(p.x, Math.abs(Math.sin(t * 9)) * 0.05 * v * k, p.z); giro += Math.atan2(Math.sin(-p.a - giro), Math.cos(-p.a - giro)) * (1 - Math.exp(-dt * 14)); g.rotation.y = giro; const fr = p.vx * Math.sin(p.a) + p.vs * Math.cos(p.a), ac = lim((fr - va) / dt, -30, 30); va = fr; for (let q = dt; q > 1e-4; q -= 0.02) { const h = Math.min(0.02, q); vang += (-ang * 95 - vang * 4.2 + ac * 1.5) * h; ang += vang * h } ang = lim(ang, -0.9, 0.9); g.scale.setScalar(k); const c = g.children[0]
      if (modo === 'caixa') { c.position.set(0, 0.52, -0.74); c.rotation.set(ang * 0.28, 0, Math.sin(t * 9) * 0.03 * v); for (const i of [2, 3]) M[i].rotation.set(1.3, 0, (i > 2 ? 1 : -1) * 0.02) }
      else if (modo === 'balde' || modo === 'garrafao') { c.position.set(0, modo === 'balde' ? 0.4 : 0.34, -0.72); c.rotation.set(ang * 0.25, 0, Math.sin(t * 9) * 0.04 * v); c.scale.setScalar(modo === 'balde' ? 1 : 1.25); for (const i of [2, 3]) M[i].rotation.set(1.3, 0, (i > 2 ? 1 : -1) * 0.02) }
      else if (modo === 'rodo') { const b = Math.sin(t * 13); c.position.set(b * 0.3, 0, -0.78); c.rotation.set(0.28, b * 0.25, -b * 0.1); for (const i of [2, 3]) M[i].rotation.set(1.25, 0, b * 0.35) }
      else { c.position.set(0.8, (modo === 'cesta' ? 0.12 : 0.1) + cai * 0.06, -0.06); c.rotation.set(ang + Math.sin(t * 9) * 0.05 * v, 1.571, 0); M[3].rotation.set(0.05, 0, 0.62); if (c.children.length) c.children.at(-1).position.y += 0 }
    },
    tirar() { cen.cena.remove(g) } }
}
const TOPO = [1.63, 1.62, 1.7, 1.98, 1.84, 2.14, 1.85, 2.04, 1.84, 2.3, 1.85, 1.68, 2.34, 1.82, 1.85, 1.64, 2.1, 2.16], ALTO = (ch) => TOPO[ch] || 1.63   // o topo de cada chapéu
function vestir(p, nome, cor, ch, sou) { p.b?.tirar(); p.pilha?.tirar(); p.b = criarBoneco(cen.cena, { nome, cor, chapeu: ch, eu: sou }); p.pilha = criarCarga(); p.nome = nome; p.alto = ALTO(ch) }
eu.b = null; vestir(eu, NOME, COR, CHAPEU, true)
function pegarFregues(c) {   // fregueses iguais reaproveitam o boneco
  const k = c.cor + '-' + c.ch, l = sobra.get(k), p = l?.pop() || {}; Object.assign(p, corpo(c.x, c.z), { k, a: c.a, mini: c.mini }); if (!p.b) { vestir(p, '', CORES[c.cor], c.ch); p.b.tag.remove() } else { p.b.g.visible = true; p.pilha.g.visible = true } p.b.g.scale.setScalar(c.mini ? 0.74 : 1); return p
}
function devolver(p) { p.b.g.position.y = -90; p.b.g.visible = false; p.pilha.por(''); p.pilha.g.visible = false; if (!sobra.has(p.k)) sobra.set(p.k, []); sobra.get(p.k).push(p) }
// retratos do álbum, tirados uma vez, com o próprio boneco
const FOTOS = (() => {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true }), c = new T.Scene(), k = new T.PerspectiveCamera(24, 1, 0.1, 30), l = []; r.toneMapping = T.NoToneMapping; r.setSize(208, 208); c.add(new T.HemisphereLight('#ffffff', '#ffd9b0', 2.4)); const d = new T.DirectionalLight('#fff', 2.4); d.position.set(3, 5, 6); c.add(d); k.position.set(1.4, 1.7, 5.6); k.lookAt(0, 0.98, 0)
  try { for (const f of FREGUESES) { const b = criarBoneco(c, { nome: '', cor: CORES[f.cor], chapeu: f.ch }), p = { ...corpo(0, 0), ang: Math.PI }; b.tag.remove(); for (let i = 0; i < 24; i++) b.mover(p, 0.05, 0.5 + i * 0.05); r.render(c, k); l.push(r.domElement.toDataURL()); b.tirar() } } catch {} r.dispose(); r.forceContextLoss(); return l
})()

// moradores: passeiam pela cidade e não entram na conta de nada
const moradores = Array.from({ length: matchMedia('(pointer:coarse)').matches ? 1 : 2 }, (_, i) => { const p = { ...corpo(0, 0), i, vel: 1.1 + (i % 3) * 0.3, para: 0 }; vestir(p, '', CORES[(i * 3 + 1) % 8], [8, 10, 2, 7, 15, 13][i]); p.b.tag.remove(); if (i % 2) p.pilha.por('sacola'); return p }); let rotasDe = null
function passear(dt, t) {
  const R = cen.rotas; if (!R.length) return; if (rotasDe !== R) { rotasDe = R; for (const p of moradores) { p.rota = R[p.i % R.length]; p.alvo = 1; const [a, b] = [p.rota[0], p.rota[1]], u = 0.2 + p.i * 0.13; p.x = a[0] + (b[0] - a[0]) * u; p.z = a[1] + (b[1] - a[1]) * u; p.cam = [[...b]] } }
  for (const p of moradores) { const x0 = p.x, z0 = p.z; if ((p.para -= dt) < 0 && andar(p, p.vel * dt)) { p.alvo += p.sentido ||= 1; if (p.alvo >= p.rota.length || p.alvo < 0) { p.sentido *= -1; p.alvo += p.sentido * 2 } p.cam = [[...p.rota[p.alvo]]]; p.para = Math.random() < 0.5 ? 0.8 + Math.random() * 2.4 : 0 } p.ang = p.a; mexer(p, x0, z0, dt); p.b.mover(p, dt, t); p.pilha.mover(p, t, dt) }
}

/* ---------- o estado que chega de quem conduz ---------- */
const atendentes = [null, null]
function atender(dt, t, ps) {
  for (const i of [0, 1]) {
    const it = mapa.de('cx' + i), tem = it && (i ? true : E.tem.atend); let p = atendentes[i]
    if (!tem) { if (p) { p.b.tirar(); p.pilha.tirar(); atendentes[i] = null } continue }
    const a = [Math.PI, Math.PI / 2, 0, -Math.PI / 2][it.r], lado = E.cxs[i] ? local(it, -1.75, -0.75) : it.ac[0]
    if (!p) { p = atendentes[i] = { ...corpo(...it.ac[0]), a, ang: a }; vestir(p, $t('Atendente'), i ? '#b59cff' : '#ff8fb1', i ? 9 : 14) }
    seguir(p, lado[0], lado[1], a, dt, 7); ps.push(p)
  }
}
let E = null, chegou = 0, mapa = criarPlanta(INICIO), mapaSig = '', ultimoFx = -1, faseAntes = '', mostraDin = 0
const abertos = () => PRODUTOS.map((_, e) => e).filter((e) => E?.est[e]), cap = () => 6 + 3 * (E.tem.prat || 0), hora = () => E.t + (E.fase === 'dia' && !E.aquece ? Math.min(0.4, (agora() - chegou) / 1000) : 0)
sala.aoRetrato = (r) => {
  const novo = !E; E = { ...r, cl: r.cl.map(abrirFregues) }; chegou = agora()
  const sig = JSON.stringify(E.mov) + (E.tem.espaco || 0); if (sig !== mapaSig) { mapaSig = sig; mapa = criarPlanta(E.mov, E.tem.espaco || 0); largarTudo(); desencaixar() }
  cen.montar(E, curto(E.dono, 14)); if (novo) { ultimoFx = E.n; mostraDin = E.din; let v; try { v = localStorage[VISTO] } catch {} if (!v) comoJogar(true) }
  if (E.fase !== faseAntes) { const de = faseAntes; faseAntes = E.fase; mudouFase(de) }
  for (const f of E.fx) if (f[0] > ultimoFx) { ultimoFx = f[0]; try { mostrar(f[1], f[2], f[3], f[4]) } catch (e) { console.error(e) } }
  if (E.fase !== 'dia') { desenharLoja(); arruma.listar() }
}
function mudouFase(de) {
  const dia = E.fase === 'dia'; $('forno').hidden = true; $('topo').hidden = $('hora').hidden = !dia; document.body.classList.toggle('dia', dia); $('espera').hidden = E.fase !== 'espera'; fila = []; passos = []; eu.leva = -1; if (!dia) sairDoCaixa()
  if (dia) { arruma.fechar(); $('fim').hidden = $('album').hidden = true; mostraDin = E.din; cx.zerar(); if (de && de !== 'dia') { Som.efeito('abre'); faixa($t`Dia ${E.dia}`, E.dia === 1 ? $t('Primeiro arrume as prateleiras. Sem pressa.') : $t`Meta de hoje: ${reais(E.meta)}`) } }
  if (!dia) $('b-porta').hidden = $('dica').hidden = true; if (E.fase === 'fim') { Som.efeito('fecha'); fechamento() }
  if (E.fase === 'espera') textoEspera()
}
function textoEspera() {
  if (E?.fase !== 'espera') return; $('abrir').hidden = false; const l = [...outras.values()].map((o) => o.nome).filter((n) => n !== '…')
  const txt = l.length ? $t`Com você na loja: ${l.join(', ')}. Dividam: um no caixa, outro na prateleira.` : E.dia > 1 || E.din ? $t`Sua loja está no dia ${E.dia}, com ${reais(E.din)} no cofre.` : $t('Toque nas coisas pra andar e trabalhar. Reponha, atenda no caixa e não deixe a fila cansar.'); escreve($('texto'), txt); $('b-arruma').hidden = false
  $('zero').hidden = !(conduz() && (E.dia > 1 || E.din))
}

/* ---------- avisos e números que sobem ---------- */
let cartaoT
function faixa(a, b) { const f = $('faixa'); escreve(f.children[0], a); escreve(f.children[1], b || ''); f.classList.remove('v'); void f.offsetWidth; f.classList.add('v') }
function cartao(img, a, b) { const c = $('cartao'); c.children[0].src = img; c.children[1].textContent = a; c.children[2].textContent = b; c.classList.add('v'); clearTimeout(cartaoT); cartaoT = setTimeout(() => c.classList.remove('v'), 4200) }
function voar(txt, x, y, z, cls = '') { const [px, py] = cen.projetar(x, y, z), e = document.createElement('div'), d = document.createElement('div'); escreve(e, txt); e.className = 'voa ' + cls; d.style.transform = `translate(${lim(px, 60, innerWidth - 60)}px,${lim(py, 30, innerHeight - 30)}px) translate(-50%,-50%)`; d.append(e); $('soltos').append(d); setTimeout(() => d.remove(), 1200) }
// moedas saem do freguês e vão pro cofre lá em cima; o número só pula quando elas chegam
function moedinhas(x, y, z, n) { const [px, py] = cen.projetar(x, y, z), a = $('din').getBoundingClientRect(); for (let i = 0; i < n; i++) { const m = document.createElement('i'); m.className = 'moeda voando'; $('soltos').append(m); const dx = (Math.random() - 0.5) * 70, dy = -30 - Math.random() * 50; const an = m.animate([{ transform: `translate(${px}px,${py}px) scale(.6)` }, { transform: `translate(${px + dx}px,${py + dy}px) scale(1.15)`, offset: 0.32, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: `translate(${a.left + 14}px,${a.top + 8}px) scale(.8)` }], { duration: 620 + i * 55, easing: 'cubic-bezier(.2,.8,.4,1)' }); an.onfinish = an.oncancel = () => { m.remove(); bater($('din')) } } }
const bater = (e) => { e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate') }
const PO = ['#ffffff', '#fff0d2', '#e6d3bd']
function mostrar(k, x, z, v) {
  const perto = Math.hypot(x - eu.x, z - eu.z) < 7
  if (k === 'pago') { cen.moedas(x, 1.3, z - 0.4, Math.min(16, 4 + Math.round(v / 6))); voar('+' + reais(v), x, 2.5, z, 'din'); moedinhas(x, 1.6, z, Math.min(7, 2 + Math.round(v / 8))); Som.efeito('dinheiro', E.comb); if (v > 45) { cen.socar(1); cen.solta(x, 1.6, z, 26, ['#ffce2e', '#e2453b', '#ffffff', '#2467bb'], 6, 0.1, 10, 1) } }
  if (k === 'estrela') { Som.efeito('estrela'); faixa(v === 1 ? $t('Meta batida!') : v === 2 ? $t('Duas estrelas!') : $t('Três estrelas!'), v === 3 ? $t('Dia histórico no bairro.') : $t('Ainda dá pra mais.')); cen.solta(mapa.L / 2, 3, mapa.D / 2, 60, ['#ffce2e', '#e2453b', '#2467bb', '#ffffff', '#2f9e5b'], 9, 0.12, 9, 1.5) }
  if (k === 'repos') { const q = [eu, ...outras.values()].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; cen.balancar(v); cen.encher(v, [q.x, 0.9, q.z]); cen.solta(x, 0.9, z, 9, PO, 2.4, 0.12, 3, 0.6); if (perto) Som.efeito('repor') }
  if (k === 'pegou') { const m = cen.moveis.get(v === BOLO ? FORNO : v); if (m) cen.jogar(v, [m.x, 1.1, m.z], [x, 0.75, z], { t: 0.3, alto: 0.45, s: 0.6 }); if (perto) Som.efeito('pega') }
  if (k === 'ajuda') Som.efeito('sino')
  if (k === 'porta') { faixa($t('Porta aberta!'), $t('Lá vem o primeiro freguês.')); Som.efeito('sino') }
  if (k === 'triste') { voar($t('Desistiu'), x, 2.4, z, 'mal'); Som.efeito('triste') } if (k === 'perdeu') bater($('serie'))
  if (k === 'ligou') { cen.pulsar(v); Som.efeito('liga') } if (k === 'pronto') Som.efeito('pronto')
  if (k === 'ponto') { const m = cen.moveis.get(v); cen.pulsar(v); voar($t('No ponto! +3'), x, 2.9, z, 'bom'); Som.efeito('ponto'); cen.socar(0.6); if (m) cen.solta(m.ficha.x, 1.9, m.ficha.z, 20, v === 3 ? ['#5a1c54', '#a24c93', '#ffffff'] : ['#ffce2e', '#f3bf6e', '#ffffff'], 4.4, 0.11) }
  if (k === 'tirou') { cen.pulsar(v); voar($t('Quase passou'), x, 2.9, z); Som.efeito('repor') } if (k === 'passou') { voar(v === 3 ? $t('Azedou!') : $t('Queimou!'), x, 2.9, z, 'mal'); Som.efeito('passou') }
  if (k === 'limpo') { cen.solta(x, 0.3, z, 14, ['#ffffff', '#c9f2ff', '#8fe0ff'], 2.6, 0.12, 1, 0.8); if (perto) Som.efeito('limpa') }
  if (k === 'caiu') { const p = fregueses.get(v); if (p) p.tonto = 1; voar($t('Opa!'), x, 2.2, z, 'mal'); Som.efeito('cai') }
  if (k === 'evento') { const n = Object.keys(EVENTOS)[v]; faixa(EVENTOS[n].nome, EVENTOS[n].desc); Som.efeito('evento'); if (n === 'chuva') { Som.efeito('trovao'); cen.tremer(0.2) } if (n === 'luz') Som.efeito('apaga') }
  if (k === 'voltou') { Som.efeito('acende'); voar($t('A luz voltou!'), 0.6, 2.8, mapa.D - 1.2, 'bom') }
  if (k === 'novo') { cartao(FOTOS[v], FREGUESES[v].nome, FREGUESES[v].desc); Som.efeito('novo') } if (k === 'chegou') { cartao(FOTOS[v], FREGUESES[v].nome, $t('Voltou! Capricha.')); Som.efeito('sino') }
  if (k === 'anotou') { voar($t`Fiado: ${reais(v)}`, x, 2.5, z); Som.efeito('risca') } if (k === 'naofiado') voar($t('Deixa pra lá'), x, 2.5, z)
  if (k === 'fiadopago') voar($t`${NOMES[x]} pagou o fiado`, mapa.L / 2, 2.4, mapa.D, 'bom'); if (k === 'calote') voar($t`${NOMES[x]} sumiu com ${reais(v)}`, mapa.L / 2, 2.4, mapa.D, 'mal')
  if (k === 'multa') voar($t('Chão sujo! Não pagou.'), x, 3, z, 'mal'); if (k === 'premio') voar($t`Chão limpo: ${reais(45)}`, x, 3, z, 'bom'); if (k === 'fama') faixa($t('A loja bombou!'), $t('A blogueira postou. Vem gente.'))
  if (k === 'gato') { cen.solta(x, 0.9, z, 12, ['#ff5f8a', '#ff9ab8'], 1.6, 0.1, -1.5, 1.2); voar($t('Prrr! Fila mais calma'), x + 0.5, 1.9, z, 'bom'); Som.efeito('gato') }
  if (k === 'derramou') { const p = fregueses.get(v); if (p) p.b.pulso(1.3); cen.jogar(1, [x, 1, z], [x, 0.05, z], { t: 0.3, alto: 0.2, s: 0.7 }); voar($t('Ops!'), x, 2.4, z, 'mal') }
  if (k === 'derramou') { if (E.dia < 5) cartao(RODO, $t('O freguês derrubou o leite!'), $t('Toque na poça pra passar o rodo.')); else voar($t('Derramou leite!'), x, 1.2, z); Som.efeito('evento') }
  if (k === 'pos') { Som.efeito('compra'); cen.solta(x, 0.4, z, 22, ['#ffffff', '#ffce2e', '#ff9ac0', '#8fdcf5'], 3.4, 0.11, 5, 0.9) } if (k === 'mexeu') { Som.efeito('larga'); cen.solta(x, 0.1, z, 10, PO, 2, 0.11, 2, 0.5) } if (k === 'vendeu') { Som.efeito('dinheiro', 1); cen.moedas(x, 0.8, z, 7) }
  if (k === 'comprou') { Som.efeito('compra'); cen.solta(x, 2.5, z, 40, ['#ffce2e', '#e2453b', '#2467bb', '#ffffff'], 8, 0.12, 9, 1.3) }
}

/* ---------- tocar, andar e trabalhar ---------- */
let fila = [], passos = [], faz = null, espera = 0
const maisPerto = (l) => l.slice().sort((a, b) => Math.hypot(a[0] - eu.x, a[1] - eu.z) - Math.hypot(b[0] - eu.x, b[1] - eu.z))[0]
function lugares() {
  const l = []; for (const i of mapa.itens) { const d = i.def; if (d.e !== undefined) l.push({ ...i, id: 'e' + d.e, e: d.e, topo: PRODUTOS[d.e].maq ? cen.moveis.get(d.e)?.ficha.y : d.alt + 0.4 }); else if (d.cx !== undefined) l.push({ ...i, id: i.k, cx: d.cx }); else if (i.k === 'dep' || i.k === 'gato') l.push({ ...i, id: i.k }) }
  for (const c of E.cl) if (c.f === F.AJUDA || c.f === F.LEVA) l.push({ id: 'a' + c.i, ajuda: c.i, q: [c.x - 0.5, c.z - 0.5, c.x + 0.5, c.z + 0.5], alt: 1.9, x: c.x, z: c.z, ac: [[c.x - 0.8, c.z], [c.x + 0.8, c.z], [c.x, c.z - 0.8], [c.x, c.z + 0.8], [c.x, c.z]].filter((p) => mapa.chega(...p)) })
  l.push({ id: 'luz', q: mapa.quadro.q, y0: 1.1, alt: 2.4, ac: mapa.quadro.ac, x: 0.1, z: mapa.D - 1.2 })
  for (const [i, x, z] of E.poc) l.push({ id: 'p' + i, p: i, q: [x - 0.85, z - 0.8, x + 0.85, z + 0.8], alt: 0.5, ac: [[x, z + 0.8], [x + 0.8, z], [x - 0.8, z], [x, z - 0.8], [x, z]].filter((p, i) => mapa.chega(...p)).slice(0, 4), x, z }); return l.filter((i) => i.ac.length)
}
const lugar = (id) => lugares().find((l) => l.id === id)
const noForno = (q) => q.n + (q.b || 0)
let receita = 0     // o que vai pro forno: 0 pão, 1 bolo
function escolher(l) {
  const f = $('forno'); f.hidden = false
  ;[FORNO, BOLO].forEach((p, r) => { const b = f.querySelectorAll('button')[r], P = PRODUTOS[p]; b.querySelector('img').src = ICO[p]; b.querySelector('b').textContent = P.nome; escreve(b.querySelector('small'), $t`${P.rende} de ${reais(P.preco)}, ${P.maq}s`); b.onclick = () => { f.hidden = true; receita = r; Som.ligar(); pedir(l, true) } })
}
const ir = (x, z) => { eu.cam = mapa.caminho(eu.x, eu.z, x, z) }
function sairDoCaixa() { if (eu.caixa >= 0) { eu.caixa = -1; agir({ a: 'cx', i: -1 }) } $('painel').hidden = true; $('caderno').hidden = true }
// um móvel pode ter ido parar em cima de mim: saio pro chão livre mais perto
function desencaixar() {
  if (mapa.pode(eu.x, eu.z)) return
  for (let d = 0.25; d < 12; d += 0.25) for (let i = 0; i < 16; i++) { const x = eu.x + Math.cos(i * 0.393) * d, z = eu.z + Math.sin(i * 0.393) * d; if (mapa.pode(x, z) && mapa.chega(x, z)) { eu.x = x; eu.z = z; return } }
}
function largarTudo() { eu.ajuda = null; fila = []; passos = []; faz = null; espera = 0; eu.cam = [] }
function pedir(l, escolhido) {
  if (!E || E.fase !== 'dia' || !l) return; if (l.cx === eu.caixa && eu.caixa >= 0) return
  $('forno').hidden = true
  if (!escolhido && l.e === FORNO && E.est[FORNO].m === 0 && noForno(E.est[FORNO]) < cap()) { Som.efeito('toque'); return escolher(l) }
  if (fila.includes(l.id) && fila.length) return; if (fila.length > 4) fila.length = 4; if (!passos.length && !faz) fila = []
  if (l.e !== undefined) cen.pulsar(l.e); else if (l.k) cen.pulsarId(l.p === undefined ? mapa.de(l.k)?.id : -1); Som.efeito('toque'); fila.push(l.id); if (fila.length === 1) comecar()
}
function comecar() {
  const l = fila.length ? lugar(fila[0]) : null; faz = null; passos = []; if (!l) { if (fila.length) { fila.shift(); comecar() } return } if (eu.caixa >= 0 && l.cx !== eu.caixa) sairDoCaixa()
  const mx = l.x, mz = l.z, a = maisPerto(l.ac), ate = (p) => passos.push({ go: p }), fazer = (t, fn, foco = [mx, mz]) => passos.push({ t, fn, foco })
  eu.ajuda = null
  if (l.ajuda !== undefined) { const id = l.ajuda, vivo = () => E.cl.some((c) => c.i === id && (c.f === F.AJUDA || c.f === F.LEVA)), carro = carroDe(mapa)
    ate(a); fazer(0.35, () => { if (!vivo()) return; agir({ a: 'leva', c: id }); eu.ajuda = 'garrafao'; Som.efeito('pega'); eu.b.pulso(0.7) }); ate(carro); fazer(0.35, () => { if (eu.ajuda !== 'garrafao') return; agir({ a: 'entrega', c: id }); eu.ajuda = null; eu.b.pulso(1.3) }, [carro[0], carro[1] + 1]) }
  else if (l.e === GELO) {
    if (!E.cl.some((c) => c.ped && c.l[0] === GELO)) { voar($t('Ninguém pediu gelo'), mx, 2.4, mz); Som.efeito('cheio'); return proxima() }
    ate(a); fazer(0, () => { eu.ajuda = 'balde' }); fazer(1.3, () => { agir({ a: 'balde' }); eu.ajuda = null; eu.b.pulso(0.7); cen.solta(mx, 1.3, mz, 12, ['#ffffff', '#c9f2ff', '#8fe0ff'], 2.6, 0.1, 6, 0.6); Som.efeito('repor') }) }
  else if (l.e !== undefined && !PRODUTOS[l.e].maq) {
    if (E.est[l.e].n >= cap()) { voar($t('Tá cheia'), mx, l.alt + 0.4, mz); Som.efeito('cheio'); return proxima() }
    if (eu.leva !== l.e) buscar(l.e, ate, fazer); ate(a); fazer(0.16, () => { agir({ a: 'repor', e: l.e }); eu.leva = -1; eu.b.pulso(0.7) })
  } else if (l.e !== undefined) { ate(a); fazer(0.12, () => { const q = E.est[l.e]; if (q.m === 1) { voar(l.e === 5 ? $t('Ainda assando') : $t('Ainda batendo'), mx, 2.9, mz); Som.efeito('cheio') } else if (q.m === 0 && noForno(q) >= cap()) { voar($t('Tá cheia'), mx, 2.9, mz); Som.efeito('cheio') } else { agir({ a: 'maq', e: l.e, r: receita }); eu.b.pulso(0.7) } }) }
  else if (l.id === 'dep') { const v = abertos().filter((e) => !PRODUTOS[e].maq && e !== GELO).sort((p, q) => E.est[p].n - E.est[q].n)[0]; if (E.est[v].n >= cap()) { voar($t('Tudo cheio'), mx, 2.8, mz); return proxima() } fila[0] = 'e' + v; return comecar() }
  else if (l.cx !== undefined) { if (E.cxs[l.cx] && E.cxs[l.cx] !== sala.eu) { voar($t('Já tem gente aí'), mx, 2.4, mz); Som.efeito('cheio'); return proxima() } ate(l.ac[0]); fazer(0, () => { eu.caixa = l.cx; agir({ a: 'cx', i: l.cx }); $('painel').hidden = false; cx.medir() }) }
  else if (l.p !== undefined) { ate(a); fazer(0.95, () => { agir({ a: 'limpa', p: l.p }); voar($t('Brilhando!'), mx, 1.4, mz, 'bom') }); passos.at(-1).esfrega = l.p }
  else if (l.id === 'luz') { ate(a); if (E.ev?.k === 'luz') fazer(1, () => { agir({ a: 'luz' }); eu.b.pulso(1.3) }) }
  else if (l.id === 'gato') { ate(a); fazer(0.4, () => { if (E.carinho <= -20) agir({ a: 'gato' }); else voar($t('Zzz'), mx, 1.5, mz) }) }
}
function buscar(e, ate, fazer) { const dp = mapa.de('dep'); ate(maisPerto(dp.ac)); fazer(0.2, () => { eu.leva = e; Som.efeito('pega'); eu.b.pulso(0.7); cen.solta(dp.x, 0.8, dp.z, 6, PO, 1.8, 0.1, 2) }, [dp.x, dp.z]) }
function proxima() { passos = []; faz = null; fila.shift(); if (fila.length) comecar() }
const teclas = new Set(), MAPA = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 't', KeyS: 't', ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd' }
const noCaixa = () => eu.caixa >= 0 && !$('painel').hidden
addEventListener('keydown', (e) => {
  Som.ligar(); if (!$('como').hidden) { if (['Escape', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); comoJogar(false) } return }
  const um = { Digit1: 0, Numpad1: 0, Digit2: 1, Numpad2: 1 }[e.code]; if (um !== undefined) for (const k of ['forno', 'caderno']) if (!$(k).hidden) { $(k).querySelectorAll('button')[um].click(); return }
  if (e.code === 'Escape') $('forno').hidden = $('album').hidden = true
  if (arruma.ed.on) { if (e.code === 'Escape') arruma.fechar(); return } if (MAPA[e.code]) { teclas.add(MAPA[e.code]); e.preventDefault(); return } if (e.target.closest?.('button')) return
  if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); if (e.repeat || !E) return; if (noCaixa()) { cx.tocar(); return } let m = null, md = 2.3; for (const l of lugares()) for (const a of l.ac) { const d = Math.hypot(a[0] - eu.x, a[1] - eu.z); if (d < md) { md = d; m = l } } if (m) pedir(m) }
})
addEventListener('keyup', (e) => teclas.delete(MAPA[e.code])); addEventListener('blur', () => teclas.clear()); aoVirar(() => teclas.clear())
$('c').addEventListener('pointerdown', (e) => {
  e.preventDefault(); Som.ligar(); focus(); if (!E) return; if (arruma.ed.on) { $('c').setPointerCapture(e.pointerId); return arruma.baixo(e.clientX, e.clientY) } 
  // poça ganha de tudo que estiver por perto do dedo: é pequena e os móveis altos ficam na frente do toque
  if (E.fase === 'dia' && E.poc.length) { const q = E.poc.map((p) => { const [x, y] = cen.projetar(p[1], 0.02, p[2]); return [Math.hypot(x - e.clientX, (y - e.clientY) * 1.2), p] }).sort((a, b) => a[0] - b[0])[0]; if (q[0] < 42) { cen.marcar(q[1][1], q[1][2]); return pedir(lugar('p' + q[1][0])) } }
  const o = cen.apontar(e.clientX, e.clientY, E.fase === 'dia' ? lugares() : []); if (!o) return
  $('forno').hidden = true
  if (o.chao) { const w = E.poc.find((p) => Math.hypot(p[1] - o.chao[0], p[2] - o.chao[1]) < 1.15); if (w && E.fase === 'dia') { cen.marcar(w[1], w[2]); return pedir(lugar('p' + w[0])) } const c = mapa.caminho(eu.x, eu.z, ...o.chao); if (!c.length) return; largarTudo(); sairDoCaixa(); eu.cam = c; const [x, z] = c.at(-1); cen.marcar(x, z) } else { const [x, z] = maisPerto(o.ac); cen.marcar(x, z); pedir(o) }
})
$('c').addEventListener('pointermove', (e) => { if (arruma.ed.on) arruma.move(e.clientX, e.clientY) }); for (const n of ['pointerup', 'pointercancel']) $('c').addEventListener(n, () => { if (arruma.ed.on) arruma.cima() })
function passoEu(dt) {
  // sai devagar, embala e freia antes de chegar; no tombo o corpo segue deslizando
  const topo = 4.7 * (1 + 0.16 * (E?.tem.pressa || 0)), x0 = eu.x, z0 = eu.z; eu.tonto = Math.max(0, eu.tonto - dt)
  if (eu.tonto > 0) { const px = eu.dx * dt, pz = eu.dz * dt; if (mapa.pode(eu.x + px, eu.z)) eu.x += px; else eu.dx *= -0.4; if (mapa.pode(eu.x, eu.z + pz)) eu.z += pz; else eu.dz *= -0.4; const f = Math.exp(-dt * 3.6); eu.dx *= f; eu.dz *= f; eu.vel = eu.kx = eu.kz = 0 }
  let falta = 0, ax = eu.x, az = eu.z; for (const [x, z] of eu.cam) { falta += Math.hypot(x - ax, z - az); ax = x; az = z }
  eu.vel += ((falta ? topo * lim(falta / 0.75, 0.42, 1) : 0) - eu.vel) * (1 - Math.exp(-dt * 11)); const v = Math.max(eu.vel, topo * 0.2)
  let dx = (teclas.has('d') ? 1 : 0) - (teclas.has('e') ? 1 : 0), dz = (teclas.has('t') ? 1 : 0) - (teclas.has('f') ? 1 : 0)
  if (eu.tonto <= 0 && (dx || dz || Math.hypot(eu.kx, eu.kz) > 0.35 && !eu.cam.length && !passos.length)) { // na tela, pra cima é pro fundo da loja; a câmera é torta, então gira junto
    if (dx || dz) { if (passos.length || fila.length || eu.cam.length) largarTudo(); sairDoCaixa() } const g = 0.5, X = dx * Math.cos(g) + dz * Math.sin(g), Z = dz * Math.cos(g) - dx * Math.sin(g), l = Math.hypot(X, Z) || 1, k = 1 - Math.exp(-dt * (dx || dz ? 11 : 9)); eu.kx += (X / l * topo - eu.kx) * k; eu.kz += (Z / l * topo - eu.kz) * k; const px = eu.kx * dt, pz = eu.kz * dt; if (mapa.pode(eu.x + px, eu.z)) eu.x += px; else eu.kx = 0; if (mapa.pode(eu.x, eu.z + pz)) eu.z += pz; else eu.kz = 0; if (dx || dz) eu.a = Math.atan2(X, -Z)
  } else if (eu.tonto <= 0) {
    eu.kx = eu.kz = 0
    if (passos.length) { const p = passos[0]; if (p.go) { if (!p.ini) { p.ini = 1; ir(...p.go) } if (andar(eu, v * dt)) passos.shift() } else { if (!p.ini) { p.ini = 1; espera = p.t } const [fx, fz] = p.foco; if (Math.hypot(fx - eu.x, fz - eu.z) > 0.2) eu.a = Math.atan2(fx - eu.x, -(fz - eu.z)); if (p.esfrega) { eu.a += Math.sin(agora() / 45) * 0.7; if (Math.random() < dt * 22) cen.solta(fx, 0.15, fz, 1, ['#ffffff', '#c9f2ff'], 1.4, 0.1, 1, 0.5) } espera -= dt; if (espera <= 0) { passos.shift(); p.fn(); if (!passos.length) proxima() } } } else andar(eu, v * dt)
    if (eu.caixa >= 0) eu.a = [Math.PI, Math.PI / 2, 0, -Math.PI / 2][mapa.de('cx' + eu.caixa)?.r || 0]
  }
  if (E?.fase === 'dia' && !passos.some((p) => p.esfrega !== undefined) && Math.hypot(eu.x - x0, eu.z - z0) > 0.01 && eu.tonto <= 0 && E.dia > 2 && !(eu.imune > agora())) { const q = E.poc.find((p) => Math.hypot(p[1] - eu.x, p[2] - eu.z) < 0.42 && !fila.includes('p' + p[0])); if (q) { eu.tonto = 0.95; eu.imune = agora() + 2600; eu.dx = Math.sin(eu.a) * 5.2; eu.dz = -Math.cos(eu.a) * 5.2; agir({ a: 'limpa', p: q[0], tombo: 1 }); Som.efeito('cai'); cen.tremer(0.18); voar($t('Escorregou e secou!'), eu.x, 2.2, eu.z, 'mal'); cen.solta(eu.x, 0.2, eu.z, 12, ['#ffffff', '#8fd8f5'], 3, 0.1) } }
  mexer(eu, x0, z0, dt); eu.ang = eu.a
}
function mexer(p, x0, z0, dt) { const k = Math.min(1, dt * 16), c = (v) => lim(v / dt, -6, 6); p.vx += (c(p.x - x0) - p.vx) * k; p.vs += (-c(p.z - z0) - p.vs) * k; p.s = -p.z }
function seguir(p, tx, tz, ta, dt, r = 9) { const x0 = p.x, z0 = p.z, k = 1 - Math.exp(-dt * r); if (Math.hypot(tx - p.x, tz - p.z) > 5) { p.x = tx; p.z = tz } p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; p.a = ta; p.ang = ta; mexer(p, p.x === tx ? p.x : x0, p.z === tz ? p.z : z0, dt) }

/* ---------- caixa ---------- */
const cx = criarCaixa($('painel').querySelector('canvas'), { icones: cen.icones, aoPassar(c, q) { agir({ a: 'passa', c, q }); eu.b.pulso(q ? 0.8 : 0.93); cen.pulsarId(mapa.de('cx' + eu.caixa)?.id); if (q === 2) { bater($('visor')); cen.socar(0.25) } } })
$('painel').addEventListener('pointerdown', (e) => { e.preventDefault(); Som.ligar(); cx.tocar() })
let pagando = null; $('fia').onclick = () => { if (pagando) agir({ a: 'fiado', c: pagando.i, sim: 1 }) }; $('nfia').onclick = () => { if (pagando) agir({ a: 'fiado', c: pagando.i, sim: 0 }) }
function painel(dt) {
  if (eu.caixa < 0 || !E) return; pagando = E.cl.find((c) => c.cx === eu.caixa && (c.f === F.PAGA || c.f === F.FIADO)) || null; const fi = pagando?.f === F.FIADO; $('caderno').hidden = !fi; $('painel').hidden = fi
  if (fi) { const v = pagando.m.reduce((s, e) => s + PRODUTOS[e].preco, 0), s = $t`${NOMES[pagando.nm]} esqueceu a carteira. São ${reais(v)}. Se anotar, volta amanhã com juros. Ou some.`; escreve($('caderno').firstChild, s); return }
  cx.quadro(dt, pagando, false); const s = pagando ? reais(pagando.m.reduce((s, e) => s + PRODUTOS[e].preco, 0)) : $t('Livre'); escreve($('visor'), s)
}

/* ---------- balões em cima da cena ---------- */
const baloes = new Map(); let vistos = new Set()
function balao(k, cls, x, y, z, monta, muda) { let e = baloes.get(k); if (!e) { e = document.createElement('div'); $('tags').append(e); baloes.set(k, e); e.onpointerdown = (v) => { v.preventDefault(); v.stopPropagation(); Som.ligar(); const c = k[0] === 'c' && E.cl.find((q) => 'c' + q.i === k), alvo = k === 'seta' ? e.dataset.alvo : c ? (c.f === F.AJUDA || c.f === F.LEVA ? 'a' + c.i : c.ped ? 'e' + c.l[0] : 'cx' + c.cx) : k; pedir(lugar(alvo)) } } if (e.dataset.c !== cls) { e.dataset.c = cls; const d = document.createElement('div'); d.className = cls; monta?.(d); e.replaceChildren(d) } muda?.(e.firstChild); const [px, py] = cen.projetar(x, y, z); e.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`; vistos.add(k) }
const foto = (e) => (d) => { const i = new Image(); i.src = ICO[e]; i.alt = ''; d.append(i) }, calor = (p) => `hsl(${lim(p, 0, 1) * 130},62%,43%)`
function desenharBaloes() {
  vistos = new Set(); if (E && E.fase === 'dia') {
    for (const c of E.cl) { const p = fregueses.get(c.i); if (!p) continue; const y = (p.alto + 0.3) * (c.mini ? 0.74 : 1)
      if (c.f === F.AJUDA) balao('c' + c.i, 'pede ajuda', p.x, y, p.z, foto(AGUA), (d) => { d.style.setProperty('--p', c.p); d.style.setProperty('--cor', '#2f78d0') })
      else if (c.f === F.PEGA && c.t < -0.8) balao('c' + c.i, 'pede mini olha', p.x, y, p.z, (d) => { const b = document.createElement('b'); b.textContent = '?'; d.append(b) }, (d) => { d.style.setProperty('--p', 1); d.style.setProperty('--cor', '#d9d2c4') })
      else if (c.ped) balao('c' + c.i, 'pede' + (c.p < 0.45 ? ' grita' : '') + ' q' + c.l[0], p.x, y, p.z, foto(c.l[0]), (d) => { d.style.setProperty('--p', c.p); d.style.setProperty('--cor', calor(c.p)) })
      else if ((c.f === F.FILA || c.f === F.PAGA) && c.p < 0.62) balao('c' + c.i, 'pede mini' + (c.p < 0.3 ? ' grita' : ''), p.x, y, p.z, (d) => { d.append(document.createElement('b')) }, (d) => { d.style.setProperty('--p', c.p); d.style.setProperty('--cor', calor(c.p)); d.firstChild.textContent = c.p < 0.3 ? '!' : '…' })
      else if (c.k >= 0 && c.f !== F.SAI) balao('c' + c.i, 'vip', p.x, y, p.z, (d) => { d.textContent = FREGUESES[c.k].nome }) }
    for (const e of abertos()) { const q = E.est[e], m = cen.moveis.get(e); if (!m) continue; const { x, y, z } = m.ficha, P = PRODUTOS[e]
      if (q.m === 1) balao('e' + e, q.r ? 'maq bolo' : 'maq', x, y, z, foto(q.r ? BOLO : e), (d) => d.style.setProperty('--p', (q.t + (agora() - chegou) / 1000) / ((q.r ? PRODUTOS[BOLO] : P).maq * (E.tem.turbo ? 0.65 : 1)))); else if (q.m === 2) balao('e' + e, (q.t < PONTO ? 'maq ok' : 'maq') + (q.r ? ' bolo' : ''), x, y, z, foto(q.r ? BOLO : e), (d) => d.style.setProperty('--p', 1 - q.t / PASSOU)); else if (q.m === 3) balao('e' + e, 'maq ruim' + (q.r ? ' bolo' : ''), x, y, z, foto(q.r ? BOLO : e))
      else if (noForno(q) < 2) balao('e' + e, 'falta' + (noForno(q) ? ' pouco' : ''), x, y, z, (d) => { foto(e)(d); d.append(noForno(q) ? '1' : '0') }) }
    for (const [i, x, z] of E.poc) if (!fila.includes('p' + i)) balao('p' + i, 'limpar', x, 0.35, z, (d) => { const m = new Image(); m.src = RODO; m.alt = $t('Limpar'); d.append(m) })
    fila.forEach((id, i) => { const l = lugar(id); if (l && (i || passos.length)) { balao('f' + i, 'vez', l.x, 0.05, l.z + 0.6, null, (d) => { d.textContent = i + 1 }) } })
    const s = ensino(); if (s) { const l = lugar(s); if (l) { balao('seta', 'seta', l.x, (l.topo || l.alt + 0.5) + (l.e !== undefined ? 0.75 : l.p !== undefined ? 1 : 0.1), l.z); baloes.get('seta').dataset.alvo = s } }
  }
  for (const [k, e] of baloes) if (!vistos.has(k)) { e.remove(); baloes.delete(k) }
}
// nos dois primeiros dias a loja ensina: uma coisa por vez, a mais urgente
function ensino() {
  const d = $('dica'); let id = null, s = ''
  $('b-porta').hidden = !E.aquece
  if (E.aquece) { const f = abertos().filter((e) => !PRODUTOS[e].maq && E.est[e].n < cap()); if (!passos.length && f.length) id = 'e' + f[0]; s = f.length > 2 || !f.length ? $t('A porta ainda está fechada. Toque na prateleira da seta pra repor.') : $t`Boa! Falta repor: ${f.map((e) => PRODUTOS[e].nome).join(', ')}.` }
  else if (E.dia < 4 || E.ev?.k === 'luz') {
    const fila0 = E.cl.filter((c) => c.cx === 0 && c.f !== F.SAI).length, q = E.cl.some((c) => c.f === F.PAGA && !E.cxs[c.cx] && !(c.cx ? mapa.de('cx1') : E.tem.atend && fila0 < 3)), pede = E.cl.find((c) => c.ped), vazia = abertos().filter((e) => noForno(E.est[e]) < 2).sort((a, b) => noForno(E.est[a]) - noForno(E.est[b]))[0], maq = abertos().find((e) => E.est[e].m > 1)
    if (E.ev?.k === 'luz') { id = 'luz'; s = $t('Sem luz a batedeira para. Religue no quadro.') } else if (eu.caixa >= 0 && !pede && E.cl.some((c) => c.cx === eu.caixa)) s = E.dia === 1 ? $t('Toque quando a cesta passar na luz vermelha.') : ''
    else if (passos.length) s = '' ; else if (E.poc.length && !E.cl.some((c) => c.p < 0.4)) { id = 'p' + E.poc[0][0]; s = $t('Tem poça no chão. Toque nela pra passar o rodo.') } else if (maq !== undefined) { id = 'e' + maq; s = E.est[maq].m === 3 ? $t('Passou do ponto. Limpe a máquina e faça outra.') : $t('Tá no ponto! Toque pra tirar.') } else if (q && !pede) { id = 'cx0'; s = E.tem.atend ? $t('Fila grande. Toque no caixa pra assumir.') : $t('Tem gente pra pagar. Toque no caixa.') }
    else { const e = pede ? pede.l[0] : vazia; if (e !== undefined && !E.est[e].m) { id = 'e' + e; s = PRODUTOS[e].maq ? $t`Acabou: ${PRODUTOS[e].nome}. Toque pra fazer mais.` : $t`Acabando: ${PRODUTOS[e].nome}. Toque ali pra repor.` } else if (!E.cl.length) s = $t('Tudo em ordem. Dá um passeio pela loja.') }
  }
  const aj = E.cl.find((c) => c.f === F.AJUDA), ice = E.cl.find((c) => c.ped && c.l[0] === GELO)
  if (!E.aquece && !passos.length && eu.caixa < 0) { if (aj) { id = 'a' + aj.i; s = $t('Toque no freguês pra levar o garrafão até o carro.') } else if (ice) { id = 'e' + GELO; s = $t('Querem gelo. Toque no freezer pra tirar com o balde.') } }
  if (d.textContent !== s) d.textContent = s; d.hidden = !s || eu.caixa >= 0 || !$('forno').hidden; if (s && eu.caixa >= 0 && E.dia === 1) { $('painel').title = s } return id
}

/* ---------- placar, fim do dia e melhorias ---------- */
let dinTxt = '', serieTxt = -1, horaTxt = ''
function placar(dt) {
  mostraDin += (E.din - mostraDin) * Math.min(1, dt * 7); if (Math.abs(E.din - mostraDin) < 0.6) mostraDin = E.din; const s = reais(mostraDin) + '|' + E.hoje; if (s !== dinTxt) { dinTxt = s; escreve($('din'), reais(mostraDin)); $('dia').textContent = $t`Dia ${E.dia}`; escreve($('hoje'), $t`Hoje ${reais(E.hoje)} de ${reais(E.meta)}`); const m = $('meta'); m.firstChild.style.width = lim(E.hoje / (E.meta * 1.6), 0, 1) * 100 + '%'; [1, 1.3, 1.6].forEach((k, i) => { const u = m.children[i + 1]; u.style.left = k / 1.6 * 100 + '%'; u.classList.toggle('v', E.hoje >= E.meta * k) }) }
  if (E.comb !== serieTxt) { const sobe = E.comb > serieTxt; serieTxt = E.comb; const b = $('serie'); b.hidden = E.comb < 2; b.innerHTML = ''; const n = document.createElement('small'); n.textContent = $t('em série'); b.append(String(E.comb), n); if (sobe) bater(b) }
  const h = 8 + Math.min(1, hora() / DUR) * 11, u = hora() > DUR ? $t('Fechando') : String(Math.floor(h)).padStart(2, '0') + ':' + (Math.floor(h * 6) % 6) + '0'; if (u !== horaTxt) { horaTxt = u; $('hora').textContent = u; $('hora').className = h > 17.5 ? 'fim' : '' }
}
const TITULOS = { cx: [$t('Dedo de ouro no caixa'), $t('Fui o dedo de ouro no caixa')], rep: [$t('Braço do depósito'), $t('Fui o braço do depósito')], maq: [$t('Mestre do ponto'), $t('Fui mestre do ponto')], lim: [$t('Fera do rodo'), $t('Fui fera no rodo')] }
let ofeSig = '', contando = 0
function fechamento() {
  const k = E.hoje / (E.meta || 1), n = k >= 1.6 ? 3 : k >= 1.3 ? 2 : k >= 1 ? 1 : 0, g = E.g[sala.eu] || { cx: 0, rep: 0, lim: 0, maq: 0 }, peso = { cx: g.cx, rep: g.rep * 1.2, maq: g.maq * 1.6, lim: g.lim * 1.5 }, t = Object.keys(peso).sort((a, b) => peso[b] - peso[a])[0]
  $('titulo').textContent = n ? $t`Fechou o dia ${E.dia}!` : $t`Fim do dia ${E.dia}`; $('fim').hidden = false; $('fim').querySelector('.folha').scrollTop = 0; ofeSig = ''; const es = [...$('estrelas').children]; es.forEach((e) => { e.className = '' })
  const falta = (E.meta - E.hoje); escreve($('frase'), n === 3 ? $t('Três estrelas! Melhor impossível.') : n ? $t`Meta batida! Pra próxima estrela: ${reais(E.meta * (n === 1 ? 1.3 : 1.6))}` : $t`Faltaram ${reais(falta)} pra bater a meta.`)
  $('resumo').textContent = ''; for (const [a, v, cls] of [[$t('Fregueses atendidos'), E.ok, ''], [$t('Desistiram'), E.foi, E.foi ? 'mal' : ''], [$t('Meta do dia'), reais(E.meta), '']]) { const d = document.createElement('span'), b = document.createElement('b'); d.className = cls; d.textContent = a; escreve(b, v); d.append(b); $('resumo').append(d) }
  $('amanha').textContent = EVENTOS[E.prev]?.amanha || ''; $('outro').textContent = $t`Abrir o dia ${E.dia + 1}`
  const id = ++contando, t0 = agora(), total = E.hoje; let bipe = 0; const conta = () => { if (id !== contando || $('fim').hidden) return; const u = Math.min(1, (agora() - t0 - 350) / 1100), v = Math.max(0, 1 - (1 - u) ** 3) * total; escreve($('ganho'), reais(v)); if (u > 0 && u < 1 && agora() - bipe > 70) { bipe = agora(); Som.efeito('conta', u * 20) } if (u < 1) return requestAnimationFrame(conta); for (let i = 0; i < n; i++) setTimeout(() => { if (id === contando) { es[i].className = 'v'; Som.efeito('carimbo', i); cen.tremer(0.12) } }, 200 + i * 330) }; conta()
  avisar({ tipo: 'recreio:resultado', venceu: n > 0, texto: $t`${TITULOS[t][1]} no dia ${E.dia} do Minibox` })
}
function desenharLoja() {
  const s = E.ofe + '|' + E.din + '|' + JSON.stringify(E.tem) + E.mov.length; if (s === ofeSig || E.fase !== 'fim') return; ofeSig = s; escreve($('saldo'), $t`${reais(E.din)} no cofre`); $('encarte').textContent = ''
  for (const k of E.ofe) { const D = COISAS[k], m = D || MELHORIAS[k], n = E.tem[k] || 0, v = D ? D.preco : m?.preco[n]; if (!v || (D && !D.charme && E.mov.some((i) => i[1] === k))) continue; const cedo = (m.dia || 1) > E.dia, b = document.createElement('button'), t = document.createElement('b'), d = document.createElement('small'), i = new Image(), p = document.createElement('span'); b.className = 'vaga'; t.textContent = m.nome + (!D && m.preco.length > 1 && n ? ' ' + (n + 1) : ''); escreve(d, cedo ? $t('Chega amanhã') : E.din < v ? $t`Faltam ${reais(v - E.din)}` : m.desc || $t`Charme +${m.charme}`); i.src = cen.retratos[k].toDataURL(); i.alt = ''; escreve(p, reais(v)); b.disabled = cedo || E.din < v; const et = document.createElement('div'); et.className = 'etiqueta'; et.append(t, d, p); b.append(i, et); b.onclick = () => { Som.ligar(); if (D) arrumar(k); else agir({ a: 'compra', k }) }; $('encarte').append(b) }
  if (!$('encarte').children.length) $('encarte').textContent = $t('Por hoje é só. Dá pra arrumar a loja do seu jeito.')
}
const arruma = criarArruma({ $, cen, agir, estado: () => E, escreve, aoFechar() { if (E.fase === 'fim') $('fim').hidden = false; if (E.fase === 'espera') $('espera').hidden = false } })
function arrumar(k) { Som.ligar(); contando++; escreve($('ganho'), reais(E.hoje)); $('fim').hidden = $('espera').hidden = $('album').hidden = true; arruma.abrir(k) }
document.body.classList.toggle('teclado', matchMedia('(any-pointer:fine)').matches)
const VISTO = 'recreioMinibox_como2'
function comoJogar(abre) {
  $('como').hidden = !abre; document.body.classList.toggle('lendo', abre)
  if (!abre) { try { localStorage[VISTO] = 1 } catch {} return }
}
$('b-como').onclick = () => { Som.ligar(); $('b-como').blur(); comoJogar($('como').hidden) }; $('entendi').onclick = () => { Som.ligar(); comoJogar(false) }
$('b-arruma').onclick = $('b-arruma2').onclick = () => arrumar()
$('b-porta').onclick = () => { Som.ligar(); agir({ a: 'porta' }) }
$('abrir').onclick = $('outro').onclick = (e) => { Som.ligar(); e.currentTarget.blur(); contando++; agir({ a: 'abrir' }) }
$('som').onclick = () => { Som.ligar(); const l = Som.alternar(); $('som').setAttribute('aria-pressed', l); $('som').blur() }
$('zero').onclick = (e) => { const b = e.currentTarget; if (b.dataset.certo) { doZero(); delete b.dataset.certo; b.textContent = $t('Começar outra loja do zero'); setTimeout(textoEspera, 120) } else { b.dataset.certo = 1; b.textContent = $t('Apagar esta loja mesmo?') } }
$('b-album').onclick = () => { Som.ligar(); $('b-album').blur(); const g = $('fregueses'); g.textContent = ''; FREGUESES.forEach((f, i) => { const d = document.createElement('div'), v = E?.alb >> i & 1, m = new Image(), b = document.createElement('b'); m.src = FOTOS[i] || ''; m.alt = ''; b.textContent = v ? f.nome : $t('Quem será?'); d.className = v ? '' : 'falta-ver'; d.append(m, b, v ? f.desc : $t`Aparece a partir do dia ${f.dia || 1}`); g.append(d) }); $('album').hidden = !$('album').hidden }
$('fecha').onclick = () => { $('album').hidden = true }; $('album').onclick = (e) => { if (e.target.id === 'album') $('album').hidden = true }

/* ---------- gente da sala ---------- */
const cumprimentar = (para, eco = 0) => mandar({ t: 'oi', eco, nome: NOME, cor: COR, ch: CHAPEU }, para)
sala.aoMudar = () => {
  for (const [id, o] of outras) if (!sala.gente.includes(id)) { o.b.tirar(); o.pilha.tirar(); outras.delete(id) }
  const n = sala.gente.filter((id) => id !== sala.eu && !outras.has(id)); for (const id of n) { const o = { ...corpo(4 + Math.random() * 2, 7), leva: -1, tx: 5, tz: 7, ta: 0 }; vestir(o, '…', '#ffffff', 0); outras.set(id, o) } if (n.length) cumprimentar(n); textoEspera()
}
sala.aoRecado = (de, d) => {
  const o = outras.get(de); if (!o) return
  if (d.t === 'oi') { if (!d.eco) cumprimentar([de], 1); vestir(o, curto(d.nome, 14) || $t('Alguém'), /^#[0-9a-f]{6}$/i.test(d.cor) ? d.cor : '#ffffff', lim(d.ch | 0, 0, 17)); textoEspera() }
  if (Array.isArray(d.p) && d.p.length === 7 && d.p.every(Number.isFinite)) { [o.tx, o.tz, o.ta] = d.p; o.leva = d.p[3]; o.tonto = d.p[4] ? 0.3 : 0; o.limpa = d.p[5]; o.mao = d.p[6] === 1 ? 'balde' : d.p[6] === 2 ? 'garrafao' : '' }
}
const n2 = (v) => Math.round(v * 100) / 100
setInterval(() => mandar({ p: [n2(eu.x), n2(eu.z), n2(eu.a), eu.leva, eu.tonto > 0 ? 1 : 0, eu.limpa ? 1 : 0, eu.ajuda === 'balde' ? 1 : eu.ajuda === 'garrafao' ? 2 : 0] }), 100)

/* ---------- quadro a quadro ---------- */
let antes = agora(), passada = 0
function quadro() {
  requestAnimationFrame(quadro); const n = agora(), dt = Math.min(0.08, Math.max(0.001, (n - antes) / 1000)), t = n / 1000; antes = n; if (!E) return
  passoEu(dt); eu.limpa = passos[0]?.esfrega !== undefined && !!passos[0].ini; const ps = [eu]
  for (const o of outras.values()) { seguir(o, o.tx, o.tz, o.ta, dt); ps.push(o) } eu.mao = eu.ajuda || ''
  for (const o of ps) { const m = o.limpa ? 'rodo' : o.mao || (PRODUTOS[o.leva] ? 'caixa' : ''); o.pilha.por(m, m === 'caixa' ? [o.leva, o.leva] : []) }
  if (E.aj) { if (!ajudante) { ajudante = corpo(E.aj.x, E.aj.z); vestir(ajudante, $t('Ajudante'), '#7fe0c3', 1) } seguir(ajudante, E.aj.x, E.aj.z, E.aj.a, dt); ajudante.pilha.por(E.aj.e >= 0 ? 'caixa' : '', E.aj.e >= 0 ? [E.aj.e, E.aj.e] : []); ps.push(ajudante) } else if (ajudante) { ajudante.b.tirar(); ajudante.pilha.tirar(); ajudante = null }
  atender(dt, t, ps)
  const radio = E.mov.some((m) => m[1] === 'radio'), vivos = new Set(); for (const c of E.cl) { vivos.add(c.i); let p = fregueses.get(c.i); if (!p) { p = pegarFregues(c); fregueses.set(c.i, p) } p.tonto = Math.max(0, p.tonto - dt); seguir(p, c.x, c.z, c.a, dt, conduz() ? 16 : 7); const sai = c.f >= F.SAI; p.pilha.por(!sai ? 'cesta' : c.t ? 'sacola' : '', sai ? [] : c.m); p.f = 0; if (c.f === F.PEGA && c.t < 0) p.a += Math.sin(t * 2.3 + c.i) * 0.75 /* procurando */; if (radio && c.f === F.FILA && p.b) p.a += Math.sin(t * 7.6 + c.i) * 0.3; p.ang = p.a; ps.push(p) }
  // corpos têm volume: quem passa correndo empurra, e a pessoa volta pro lugar dela
  { const l = [...fregueses].filter(([i]) => vivos.has(i)).map(([, p]) => p), empurra = (a, b, d0, k) => { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > d0 || d < 0.01) return 0; const f = (d0 - d) / d * k; b.x += dx * f; b.z += dz * f; return f }
    for (const q of [eu, ...outras.values()]) for (const p of l) { const f = empurra(q, p, 0.86, 0.55); p.bat = Math.max(0, (p.bat || 0) - dt); if (f && !p.bat && Math.hypot(q.vx, q.vs) > 2) { p.bat = 0.7; p.b.pulso(0.8) } }
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) empurra(l[i], l[j], 0.66, 0.35) }
  for (const [i, p] of fregueses) if (!vivos.has(i)) { fregueses.delete(i); devolver(p) }
  for (const p of ps) { p.b.mover(p, dt, t); const k = p.mini ? 0.74 : 1; p.pilha.mover(p, t, dt, k); if (p.k) { p.b.g.position.y *= k } else { const [x, y] = cen.projetar(p.x, -0.12, p.z); p.b.tag.style.transform = `translate(-50%,0) translate(${x}px,${y}px)` } }
  if (eu.vx ** 2 + eu.vs ** 2 > 12 && (passada -= dt) < 0) { passada = 0.16; cen.solta(eu.x, 0.08, eu.z, 1, PO, 0.7, 0.1, 0.5, 0.45) }
  passear(dt, t); const dia = E.fase === 'dia', luz = E.ev?.k === 'luz'; cen.atualizar(dt, t, { u: dia ? lim(hora() / DUR, 0, 1) : E.fase === 'fim' ? 1 : 0.1, est: E.est, poc: E.poc, luz, arruma: arruma.ed.on, parada: arruma.arrastando, chuva: E.ev?.k === 'chuva', carinho: E.carinho > 0, carro: E.cl.some((c) => c.f === F.AJUDA || c.f === F.LEVA), limpando: eu.limpa ? passos[0].esfrega : -1, eu, baixo: eu.caixa >= 0 ? 1.6 : 0 })
  Object.assign(Som.ritmo, { guitarra: radio, aperto: dia && hora() > DUR * 0.78, abafa: luz, bpm: dia ? 112 : 96 }); if (dia) { placar(dt); painel(dt) } desenharBaloes(); if (arruma.ed.on) { for (const p of ps) { p.b.g.position.y = -60; p.b.tag.style.transform = 'translate(-999px,0)' } arruma.quadro() } cen.desenhar()
}
sala.aoMudar(); requestAnimationFrame(quadro)
if (!COM_GENTE) window.__minibox = { eu, cen, arruma, arrumar, get mapa() { return mapa }, get E() { return E }, pedir: (id) => pedir(lugar(id)), cx, get fila() { return fila }, info: cen.info }
