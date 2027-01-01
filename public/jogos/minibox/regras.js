// As regras. Roda só no aparelho de quem conduz a sala; os outros recebem o retrato.
// O retrato tem a partida inteira, então quem herda a sala continua de onde parou.
import { PRODUTOS, COISAS, MELHORIAS, FREGUESES, NOMES, EVENTOS, PONTO, PASSOU, INICIO, PAREDES, PISOS, TINTA_PRECO, PISO_PRECO, criarPlanta, charmeDe, andar, FORNO, BOLO, AGUA, GELO, carroDe } from './loja.js'
export const DUR = 140, SOBRA = 28
const sorte = (n) => Math.floor(Math.random() * n), um = (l) => l[sorte(l.length)], entre = (a, b) => a + Math.random() * (b - a), n1 = (v) => Math.round(v * 100) / 100
// fase do freguês
// AJUDA: pagou e espera alguém levar o garrafão. LEVA: indo pro carro com quem ajuda
export const F = { VAI: 0, PEGA: 1, FILA: 2, PAGA: 3, FIADO: 4, SAI: 5, AJUDA: 6, LEVA: 7 }
const CAMPOS = ['i', 'k', 'cor', 'ch', 'x', 'z', 'a', 'f', 'l', 'm', 'p', 's', 'q', 'fi', 'mini', 'cx', 'o', 'nm', 'b', 't', 'ped', 'pr']
export const abrirFregues = (v) => Object.fromEntries(CAMPOS.map((c, i) => [c, v[i]]))

export class Partida {
  constructor(salvo = {}, dono = '') {
    Object.assign(this, { dono, fase: 'espera', dia: 1, din: 0, tem: {}, alb: 0, cad: [], prev: null, mov: INICIO.map((m) => [...m]), par: 0, pis: 0, cors: [1, 1] }, salvo)
    Object.assign(this, { hoje: 0, meta: 0, t: 0, comb: 0, maior: 0, ok: 0, foi: 0, est: {}, cl: [], poc: [], ev: null, evt: 0, fx: [], n: 1, prox: 0, cxs: [null, null], tcx: [2.4, 2.4], g: {}, ofe: [], aj: null, fama: 0, carinho: 0, aquece: 0, leite: 0 })
    // cada coisa da loja precisa de um número só dela, mesmo numa loja guardada que repetiu algum
    const usados = new Set(); let maior = Math.max(0, ...this.mov.map((m) => m[0])); this.mov = this.mov.map((m) => { const i = usados.has(m[0]) ? ++maior : m[0]; usados.add(i); return i === m[0] ? m : [i, ...m.slice(1)] }); this.n = maior + 1
    this.montar()
  }
  static de(r) { const p = new Partida({}, r.dono); Object.assign(p, JSON.parse(JSON.stringify(r))); p.cl = r.cl.map(abrirFregues); p.montar(); return p }
  salvar() { return { dia: this.fase === 'fim' ? this.dia + 1 : this.dia, din: this.din, tem: this.tem, alb: this.alb, cad: this.cad, prev: this.prev, mov: this.mov, par: this.par, pis: this.pis, cors: this.cors } }
  nivel(k) { return this.tem[k] || 0 }
  tenho(e) { return this.mov.some((m) => COISAS[m[1]].e === e) }
  tem1(k) { return this.mov.some((m) => m[1] === k) }
  cap() { return 6 + 3 * this.nivel('prat') }
  montar() {
    this.mapa = criarPlanta(this.mov, this.nivel('espaco')); this.abertos = PRODUTOS.map((_, e) => e).filter((e) => this.tenho(e)); this.charme = charmeDe(this.mov, this.tem); this.doisCx = this.tem1('cx1')
    for (const e of this.abertos) this.est[e] ||= { n: this.cap(), m: 0, t: 0 }
    if (this.nivel('ajud') && !this.aj) { const [x, z] = this.mapa.de('dep').ac[0]; this.aj = { x, z, a: 0, e: -1, f: 0, t: 1 } }
  }
  meio(e) { const m = this.mapa.de('e' + e); return [m.x, m.z] }
  marca(k, x = 0, z = 0, v = 0) { this.fx.push([this.n++, k, n1(x), n1(z), v]); if (this.fx.length > 14) this.fx.shift() }
  pessoas() { return Math.max(1, Math.min(8, this.quantos || 1)) }
  pessoa(id) { return (this.g[id] ||= { cx: 0, rep: 0, lim: 0, maq: 0 }) }
  fator() { return 1 + 0.45 * (this.pessoas() - 1) }
  // os três primeiros dias são de aprender: menos gente, compra pequena e freguês com mais calma
  manso(a, b, c) { return [0, a, b, c][this.dia] || 1 }
  intervalo() { return 8.6 * this.manso(1.75, 1.35, 1.1) / (1 + Math.min(1.5, (this.dia - 1) * 0.17)) / this.fator() / (1 + Math.min(0.5, this.charme * 0.008)) }

  abrir() {
    if (this.fase === 'dia') return
    if (this.fase === 'fim') this.dia++
    Object.assign(this, { fase: 'dia', t: 0, hoje: 0, comb: 0, maior: 0, ok: 0, foi: 0, cl: [], poc: [], ev: null, prox: this.dia < 3 ? 8 : 4.5, g: {}, ofe: [], carinho: 0, fx: [] })
    this.montar()
    for (const e of this.abertos) { const m = PRODUTOS[e].maq; this.est[e] = { n: m ? 0 : this.cap(), m: 0, t: 0 }; if (e === FORNO) Object.assign(this.est[e], { b: 0, r: 0 }) }
    // no primeiro dia a porta só abre depois que as prateleiras forem repostas. Sem relógio e sem freguês até lá
    this.aquece = this.dia === 1 ? 1 : 0; if (this.aquece) for (const e of this.abertos) if (!PRODUTOS[e].maq) this.est[e].n = 1
    const media = this.abertos.reduce((s, e) => s + PRODUTOS[e].preco, 0) / this.abertos.length
    let vem = DUR / this.intervalo(); if (vem > 46) vem = 46 + (vem - 46) * 0.12       // turma grande: a loja não atende mais que isso
    this.meta = Math.round(vem * this.tamanho() * media * (1.02 + Math.min(0.26, this.dia * 0.04)) * this.manso(0.75, 0.9) * (this.nivel('atend') ? 1.1 : 1) / 5) * 5
    this.evt = this.dia > 2 ? entre(38, 80) : 0; this.leite = this.dia === 2 ? entre(24, 40) : 0
    this.fixo = this.prev; this.prev = null
    this.nobre = this.dia === 1 ? entre(55, 85) : entre(18, 70); this.nobre2 = this.dia > 2 ? entre(80, 120) : 0
    this.volta = this.cad.length ? entre(12, 22) : 0
  }
  tamanho() { return this.dia === 1 ? 1 : this.dia === 2 ? 1.6 : Math.min(3.4, 1.45 + this.dia * 0.27) }

  /* ---------- fregueses ---------- */
  chegar(k = -1, extra = {}) {
    if (this.cl.length > (this.dia === 1 ? 2 + this.pessoas() : this.dia === 2 ? 5 + this.pessoas() : 13)) return
    const tipo = FREGUESES[k], lado = Math.random() < 0.5 ? -5 : this.mapa.L + 5, l = []
    if (tipo) l.push(...(tipo.quer === 'tudo' ? this.abertos : tipo.quer.filter((e) => this.tenho(e))))
    else { const n = Math.max(1, Math.min(4, Math.round(this.tamanho() + (this.dia === 1 ? 0 : entre(-1, 0.9))))); for (let i = 0; i < n; i++) l.push(um(this.abertos)) }
    l.sort((a, b) => a - b)
    const c = { i: this.n++, k, cor: tipo ? tipo.cor : sorte(8), ch: tipo ? tipo.ch : um([0, 0, 1, 2, 3, 5, 6, 8, 9, 10, 11, 14, 15]), x: lado, z: this.mapa.D + 0.9 + Math.random(), a: 0, f: F.VAI, l, m: [], p: 1, s: 0, q: 0, fi: !tipo && this.dia > 2 && Math.random() < 0.13 ? 1 : 0, mini: tipo?.mini || 0, cx: -1, o: 0, nm: sorte(NOMES.length), b: 0, t: 0, ped: 0, pr: !tipo && !extra.l && this.dia > 1 && this.abertos.length > 1 && Math.random() < 0.22 ? 1 : 0, ...extra }
    this.cl.push(c); this.seguir(c)
    if (tipo && !(this.alb >> k & 1)) { this.alb |= 1 << k; this.marca('novo', c.x, c.z, k) } else if (tipo) this.marca('chegou', c.x, c.z, k)
  }
  ir(c, x, z) { c.cam = this.mapa.caminho(c.x, c.z, x, z) }
  seguir(c) {
    if (!c.l.length) return this.prafila(c)
    c.f = F.VAI; const m = this.mapa.de('e' + (c.pr ? um(this.abertos.filter((e) => e !== c.l[0])) : c.l[0])), [x, z] = m.ac[c.i % m.ac.length]; this.ir(c, x, z); c.b = Math.atan2(m.x - x, -(m.z - z)); if (m.ac.length > 1) c.b = Math.round(c.b / Math.PI * 2) * Math.PI / 2
  }
  fila(k) { return this.cl.filter((c) => c.cx === k && (c.f === F.FILA || c.f === F.PAGA || c.f === F.FIADO)).sort((a, b) => a.o - b.o) }
  prafila(c) {
    if (!c.m.length) return this.embora(c, false)
    c.cx = this.doisCx && this.fila(1).length + (this.cxs[1] ? 0 : 1) < this.fila(0).length + (this.cxs[0] ? 0 : 1) ? 1 : 0
    c.f = F.FILA; c.o = this.n++; c.vaga = -1
  }
  embora(c, feliz) {
    c.f = F.SAI; c.cx = -1; c.t = feliz ? 1 : 0; this.ir(c, c.i % 2 ? -5 : this.mapa.L + 5, this.mapa.D + 1.3)
    if (!feliz) { this.foi++; if (this.comb > 2) this.marca('perdeu', c.x, c.z, this.comb); this.comb = 0; this.marca('triste', c.x, c.z) }
  }
  calma(c) { return this.manso(2.2, 1.6, 1.25) * (FREGUESES[c.k]?.pac || 1) * (this.tem1('vento') ? 1.3 : 1) * (1 + Math.min(0.35, this.charme * 0.006)) * (this.carinho > 0 ? 1.5 : 1) * (this.ev?.k === 'luz' ? 0.6 : 1) }
  passoFregues(c, dt) {
    const chegou = andar(c, dt * (c.mini ? 3.6 : 2.7))
    if (c.f === F.SAI) { if (chegou) c.fim = 1; return }
    if (c.cam?.length && c.f < F.FILA && this.poc.length && !c.caiu) { const q = this.poc.find((p) => Math.hypot(p[1] - c.x, p[2] - c.z) < 0.55); if (q) { c.caiu = 1; c.trava = 1.1; c.p -= 0.25; this.marca('caiu', c.x, c.z, c.i) } }
    if (c.f === F.VAI && chegou) { c.f = F.PEGA; c.a = c.b; c.t = -this.demora(c) }
    else if (c.f === F.PEGA) {
      const e = this.est[c.l[0]]; c.t += dt
      if (c.t < 0.55) return
      if (c.pr) { c.pr = 0; return this.seguir(c) }      // olhou a prateleira errada: agora vai na certa
      if (PRODUTOS[c.l[0]].balde) { c.ped = 1; c.p -= dt / (28 * this.calma(c)); if (c.p <= 0.02) this.desistir(c); return }
      if (e.n + (e.b || 0) > 0) { let v = c.l.shift(); if (e.b > 0 && (!e.n || Math.random() < 0.5)) { e.b--; v = BOLO } else e.n--; c.m.push(v); c.ped = 0; this.marca('pegou', c.x, c.z, c.m.at(-1)); this.seguir(c) }
      else { c.ped = 1; c.p -= dt / (21 * this.calma(c)); if (c.p <= 0.02) this.desistir(c) }
    } else if (c.f === F.FILA || c.f === F.PAGA) {
      const v = this.fila(c.cx).indexOf(c), l = this.mapa.filas[c.cx], p = l[Math.min(v, l.length - 1)]
      if (v !== c.vaga) { c.vaga = v; this.ir(c, ...p) }
      else if (chegou) { const o = v ? l[Math.min(v, l.length - 1) - 1] : null, K = this.mapa.de('cx' + c.cx); c.a = o ? Math.atan2(o[0] - p[0], -(o[1] - p[1])) : [0, -Math.PI / 2, Math.PI, Math.PI / 2][K.r]; if (!v && c.f === F.FILA) c.f = F.PAGA }
      c.p -= dt / (33 * this.calma(c) * (this.tem1('radio') ? 1.35 : 1)) * (c.f === F.PAGA && (this.cxs[c.cx] || this.atendido(c.cx)) ? 0.25 : 1)
      if (c.p <= 0) this.embora(c, false)
    } else if (c.f === F.FIADO) { c.t -= dt; if (c.t <= 0) this.fiado(c, false) }
    else if (c.f === F.AJUDA) { c.p -= dt / 22; if (c.p <= 0) this.embora(c, true) }      // cansou de esperar e levou sozinho, sem gorjeta
    else if (c.f === F.LEVA) { c.t -= dt; if (c.t <= 0) this.embora(c, true) }
  }
  // tem quem pegue na hora e tem quem fique olhando até achar
  demora(c) { if (c.mini) return Math.random() * 0.4; return Math.random() < (this.dia === 1 ? 0.2 : 0.4) ? entre(2.5, 5.5) : entre(0.2, 1.4) }
  desistir(c) { c.ped = 0; if (c.m.length) { c.l = []; c.p = 0.35; this.prafila(c) } else this.embora(c, false) }
  // depois de pagar, quem leva garrafão às vezes pede ajuda até o carro
  despedir(c) {
    if (!c.m.includes(AGUA) || c.mini || Math.random() > 0.6) return this.embora(c, true)
    const [px, pz] = this.mapa.porta; c.f = F.AJUDA; c.cx = -1; c.p = 1; c.t = 1; this.ir(c, Math.min(this.mapa.L - 1, px + 1.4), Math.min(pz, this.mapa.D - 0.9)); this.marca('ajuda', c.x, c.z)
  }
  conta(c) { return c.m.reduce((s, e) => s + PRODUTOS[e].preco, 0) }
  multi() { return 1 + Math.min(10, this.comb) * 0.05 }
  // quem tem atendente: o primeiro caixa só com a melhoria, o segundo já vem com gente
  atendido(i) { return i ? this.doisCx : !!this.nivel('atend') }
  fechar(c, quem) {
    // venda do atendente é só o preço: gorjeta e série são de quem assume o caixa
    const t = FREGUESES[c.k], extra = 1 + 0.12 * c.q / Math.max(1, c.m.length)
    let v = this.conta(c) * (t?.v || 1) * extra * (quem ? this.multi() : 1)
    if (t?.fx === 'sorte') v = entre(8, 95)
    if (t?.fx === 'fiscal') { if (this.poc.length) { v = 0; this.marca('multa', c.x, c.z) } else { v += 45; this.marca('premio', c.x, c.z) } }
    if (t?.fx === 'fama') { this.fama = 5; this.marca('fama', c.x, c.z) }
    if (quem && c.p > 0.7) v += 2
    v = Math.round(v); this.ok++; if (quem) this.comb++; this.maior = Math.max(this.maior, this.comb); this.receber(v, c.x, c.z)
    if (quem) this.pessoa(quem).cx++
    this.despedir(c)
  }
  receber(v, x, z) {
    const antes = this.estrelas(); this.hoje += v; this.din += v; this.marca('pago', x, z, v)
    if (this.estrelas() > antes) this.marca('estrela', x, z, this.estrelas())
  }
  estrelas() { const k = this.hoje / (this.meta || 1); return k >= 1.6 ? 3 : k >= 1.3 ? 2 : k >= 1 ? 1 : 0 }
  passar(id, q, quem) {
    const c = this.cl.find((c) => c.i === id && c.f === F.PAGA); if (!c || c.s >= c.m.length) return
    c.s = c.m.length; c.q = q * c.m.length      // a cesta passa inteira de uma vez
    if (c.fi && quem) { c.f = F.FIADO; c.t = 9; c.quem = quem } else this.fechar(c, quem)
  }
  fiado(c, sim) {
    if (sim) { const v = this.conta(c); this.cad.push([c.nm, v]); if (this.cad.length > 6) this.cad.shift(); this.ok++; this.comb++; this.maior = Math.max(this.maior, this.comb); if (c.quem) this.pessoa(c.quem).cx++; this.marca('anotou', c.x, c.z, v); this.despedir(c) }
    else { for (const e of c.m) { if (e === BOLO) this.est[FORNO].b++; else this.est[e].n = Math.min(this.cap(), this.est[e].n + 1) } c.m = []; c.f = F.SAI; c.cx = -1; c.t = 0; this.ir(c, c.i % 2 ? -5 : this.mapa.L + 5, this.mapa.D + 1.3); this.marca('naofiado', c.x, c.z) }
  }

  /* ---------- o que cada pessoa faz ---------- */
  agir(quem, m) {
    if (m.a === 'abrir') return this.mapa.problema() ? 0 : this.abrir()
    if (this.fase !== 'dia') return this.arrumar(m)
    if (m.a === 'porta' && this.aquece) return this.porta()
    const p = this.pessoa(quem), e = this.est[m.e]
    if (m.a === 'repor' && e && !PRODUTOS[m.e].maq && e.n < this.cap()) { e.n = this.cap(); p.rep++; this.marca('repos', ...this.meio(m.e), m.e) }
    if (m.a === 'maq' && e && PRODUTOS[m.e].maq) {
      const [x, z] = this.meio(m.e), P = PRODUTOS[m.e]
      if (e.m === 0 && e.n + (e.b || 0) < this.cap()) { if (m.e === FORNO) e.r = m.r ? 1 : 0; e.m = 1; e.t = 0; this.marca('ligou', x, z, m.e) }
      else if (e.m === 2) { const bom = e.t <= PONTO; if (e.r) e.b = Math.min(this.cap(), e.b + PRODUTOS[BOLO].rende + (bom ? 1 : 0)); else e.n = Math.min(this.cap() + 4, e.n + P.rende + (bom ? 3 : 0)); e.m = 0; e.t = 0; p.maq++; this.marca(bom ? 'ponto' : 'tirou', x, z, m.e) }
      else if (e.m === 3) { e.m = 0; e.t = 0; p.lim++; this.marca('limpo', x, z) }
    }
    if (m.a === 'balde') { const c = this.cl.find((c) => c.f === F.PEGA && c.ped && c.l[0] === GELO); if (c) { c.l.shift(); c.m.push(GELO); c.ped = 0; p.rep++; this.marca('pegou', c.x, c.z, GELO); this.seguir(c) } }
    if (m.a === 'leva') { const c = this.cl.find((c) => c.i === m.c && (c.f === F.AJUDA || c.f === F.LEVA)); if (c) { c.f = F.LEVA; c.t = 18; const [x, z] = carroDe(this.mapa); this.ir(c, x - 1, z) } }
    if (m.a === 'entrega') { const c = this.cl.find((c) => c.i === m.c && c.f === F.LEVA); if (c) { p.rep++; this.receber(8, c.x, c.z); this.embora(c, true) } }
    if (m.a === 'cx') { this.cxs = this.cxs.map((v, i) => i === m.i ? v || quem : v === quem ? null : v) }
    if (m.a === 'passa' && this.cxs.includes(quem)) this.passar(m.c, m.q > 1 ? 2 : m.q > 0 ? 1 : 0, quem)
    if (m.a === 'fiado') { const c = this.cl.find((c) => c.i === m.c && c.f === F.FIADO); if (c) this.fiado(c, !!m.sim) }
    if (m.a === 'limpa') { const i = this.poc.findIndex((q) => q[0] === m.p); if (i >= 0) { const [q] = this.poc.splice(i, 1); if (!m.tombo) p.lim++; this.marca('limpo', q[1], q[2]) } }
    if (m.a === 'luz' && this.ev?.k === 'luz') { this.ev = null; this.marca('voltou'); p.lim++ }
    if (m.a === 'gato' && this.carinho <= -20) { this.carinho = 15; const g = this.mapa.de('gato'); this.marca('gato', g.x, g.z) }
  }
  sair(id) { this.cxs = this.cxs.map((v) => v === id ? null : v) }
  // comprar, colocar, mudar de lugar, pintar: só com a loja fechada
  arrumar(m) {
    const num = (v) => typeof v === 'number' && Number.isFinite(v), testa = (mov) => mov.length <= 42 && !criarPlanta(mov, this.nivel('espaco')).problema(), D = COISAS[m.k]
    if (m.a === 'compra') { const u = MELHORIAS[m.k], v = u?.preco[this.nivel(m.k)]; if (!v || v > this.din || u.dia > this.dia) return; this.din -= v; this.tem[m.k] = this.nivel(m.k) + 1; this.montar(); this.marca('comprou', this.mapa.L / 2, this.mapa.D / 2) }
    if (m.a === 'por' && D?.preco && num(m.x) && num(m.z) && D.preco <= this.din && (D.dia || 1) <= this.dia && !((D.uma || !D.charme) && this.tem1(m.k))) { const novo = [...this.mov, [this.n++, m.k, m.x, m.z, m.r & 3]]; if (!testa(novo)) return; this.mov = novo; this.din -= D.preco; this.montar(); this.marca('pos', m.x, m.z, this.charme) }
    if (m.a === 'mover' && num(m.x) && num(m.z)) { const novo = this.mov.map((i) => i[0] === m.id ? [i[0], i[1], m.x, m.z, m.r & 3] : i); if (!testa(novo)) return; this.mov = novo; this.montar(); this.marca('mexeu', m.x, m.z) }
    if (m.a === 'vender') { const i = this.mov.find((i) => i[0] === m.id); if (!i || !COISAS[i[1]].charme) return; this.mov = this.mov.filter((q) => q !== i); this.din += Math.round(COISAS[i[1]].preco / 2); this.montar(); this.marca('vendeu', i[2], i[3]) }
    if (m.a === 'cor') { const p = m.t ? 1 : 0, l = p ? PISOS : PAREDES, v = p ? PISO_PRECO : TINTA_PRECO; if (!l[m.i]) return; if (!(this.cors[p] >> m.i & 1)) { if (v > this.din) return; this.din -= v; this.cors[p] |= 1 << m.i; this.marca('comprou', this.mapa.L / 2, this.mapa.D / 2) } this[p ? 'pis' : 'par'] = m.i }
  }
  // três sugestões pra tela do fim do dia
  ofertas() {
    const l = [...Object.keys(COISAS).filter((k) => COISAS[k].preco && (COISAS[k].dia || 1) <= this.dia + 1 && (COISAS[k].charme && !COISAS[k].uma ? 1 : !this.tem1(k))), ...Object.keys(MELHORIAS).filter((k) => MELHORIAS[k].preco[this.nivel(k)] && MELHORIAS[k].dia <= this.dia + 1)], v = (k) => COISAS[k]?.preco || MELHORIAS[k].preco[this.nivel(k)]
    const prod = l.filter((k) => COISAS[k]?.e !== undefined).sort((a, b) => v(a) - v(b)).slice(0, 1), enf = l.filter((k) => COISAS[k]?.charme && v(k) <= this.din + 60).sort(() => Math.random() - 0.5).slice(0, 1), mel = l.filter((k) => !prod.includes(k) && !(COISAS[k]?.charme)).sort((a, b) => v(a) - v(b)).slice(0, 5).sort(() => Math.random() - 0.5)
    const at = this.nivel('atend') ? [] : ['atend']
    return [...at, ...prod, ...enf, ...mel.filter((k) => k !== 'atend')].slice(0, 3).sort((a, b) => v(a) - v(b))
  }

  /* ---------- o tempo ---------- */
  evento(k) {
    this.ev = { k, t: k === 'chuva' ? 26 : k === 'luz' ? 40 : 6 }; this.marca('evento', 0, 0, Object.keys(EVENTOS).indexOf(k))
  }
  // poças: água na entrada, quando chove; leite no chão só quando um freguês deixa cair
  molhar() { const { L, D } = this.mapa; for (let j = 0; j < 24 && this.poc.length < 4; j++) { const x = entre(1.5, L - 1.5), z = entre(D - 1.4, D - 0.3); if (this.mapa.chega(x, z) && !this.poc.some((p) => Math.hypot(p[1] - x, p[2] - z) < 1.6)) { this.poc.push([this.n++, n1(x), n1(z), 0]); return } } }
  derrubar() {
    if (this.poc.length >= 4) return false
    const c = this.cl.find((c) => (c.f === F.VAI || c.f === F.FILA) && c.cam?.length && c.m.includes(1) && c.x > 1.2 && c.x < this.mapa.L - 1.2 && c.z > 1.5 && c.z < this.mapa.D - 0.8 && !this.poc.some((p) => Math.hypot(p[1] - c.x, p[2] - c.z) < 1.6))
    if (!c) return false
    c.caiu = 1; c.trava = 1; this.poc.push([this.n++, n1(c.x), n1(c.z), 1]); this.marca('derramou', c.x, c.z, c.i); return true
  }
  ajudar(dt) {
    const a = this.aj; if (!a) return
    a.t -= dt; const chegou = andar(a, dt * 2.5); if (!chegou || a.t > 0) return
    if (a.f === 0) { const l = this.abertos.filter((e) => !PRODUTOS[e].maq && this.est[e].n <= this.cap() / 2).sort((p, q) => this.est[p].n - this.est[q].n); if (!l.length) { a.t = 0.6; return } a.alvo = l[0]; a.cam = this.mapa.caminho(a.x, a.z, ...this.mapa.de('dep').ac[0]); a.f = 1 }
    else if (a.f === 1) { a.e = a.alvo; a.t = 0.5; a.f = 2; a.cam = this.mapa.caminho(a.x, a.z, ...this.mapa.de('e' + a.alvo).ac[0]) }
    else { const e = this.est[a.e]; if (e) { e.n = this.cap(); this.marca('repos', ...this.meio(a.e), a.e) } a.e = -1; a.f = 0; a.t = 1.2 }
  }
  porta() { this.aquece = 0; this.prox = 2.5; this.marca('porta') }
  tique(ms) {
    const dt = ms / 1000; if (this.fase !== 'dia') return
    if (this.aquece) { if (this.abertos.every((e) => PRODUTOS[e].maq || this.est[e].n >= this.cap())) this.porta(); return }
    this.t += dt; this.carinho -= dt
    const escuro = this.ev?.k === 'luz'
    if (this.t < DUR) {
      if ((this.prox -= dt) <= 0) { this.prox = this.intervalo() * entre(0.6, 1.35) * (this.t > DUR * 0.45 && this.t < DUR * 0.75 ? 0.75 : 1); this.chegar() }
      if (this.fama > 0 && (this.tf = (this.tf || 0) - dt) <= 0) { this.fama--; this.tf = 1.3; this.chegar() }
      for (const n of ['nobre', 'nobre2']) if (this[n] && this.t > this[n]) { this[n] = 0; const l = FREGUESES.map((_, i) => i).filter((i) => (FREGUESES[i].dia || 1) <= this.dia && !this.cl.some((c) => c.k === i) && (FREGUESES[i].quer === 'tudo' || FREGUESES[i].quer.some((e) => this.tenho(e)))), novos = l.filter((i) => !(this.alb >> i & 1)); if (l.length) this.chegar(um(novos.length && Math.random() < 0.7 ? novos : l)) }
      if (this.evt && this.t > this.evt) { this.evt = 0; this.evento(this.fixo || um(Object.keys(EVENTOS))) }
      if (this.ev?.k === 'chuva') { if (Math.random() < dt / 6) this.molhar() }
      // chegou a hora: o próximo freguês que estiver andando com leite derruba
      else { if (!this.leite && this.dia > 2 && Math.random() < dt / 42) this.leite = this.t; if (this.leite && this.t >= this.leite && this.derrubar()) this.leite = 0 }
      if (this.volta && this.t > this.volta) { this.volta = 0; for (const [nm, v] of this.cad) { if (Math.random() < 0.8) { const w = Math.round(v * 1.35); this.receber(w, ...this.mapa.porta); this.marca('fiadopago', nm, 0, w) } else this.marca('calote', nm, 0, v) } this.cad = [] }
    }
    if (this.ev) { this.ev.t -= dt; if (this.ev.k === 'escola' && this.ev.t > 0 && Math.floor(this.ev.t) !== Math.floor(this.ev.t + dt)) this.chegar(-1, { mini: 1, l: [um([4, 5, 9, 1].filter((e) => this.tenho(e)))], fi: 0, ch: um([1, 2, 9, 13]) }); if (this.ev.t <= 0) { if (escuro) this.marca('voltou'); this.ev = null } }
    if (!escuro) for (const e of this.abertos) { const q = this.est[e], P = PRODUTOS[e]; if (!q.m) continue; q.t += dt; if (q.m === 1 && q.t >= (q.r ? PRODUTOS[BOLO] : P).maq * (this.nivel('turbo') ? 0.65 : 1)) { q.m = 2; q.t = 0; this.marca('pronto', ...this.meio(e), e) } else if (q.m === 2 && q.t > PASSOU) { q.m = 3; q.t = 0; this.marca('passou', ...this.meio(e), e) } }
    for (const c of this.cl) { if (c.trava > 0) { c.trava -= dt; continue } this.passoFregues(c, dt) }
    this.cl = this.cl.filter((c) => !c.fim)
    for (const i of [0, 1]) { if (!this.atendido(i) || this.cxs[i]) continue; const c = this.fila(i)[0]; if (c?.f !== F.PAGA) { this.tcx[i] = 2.4; continue } if ((this.tcx[i] -= dt) <= 0) { this.tcx[i] = 2.4; this.passar(c.i, 0, null) } }
    this.ajudar(dt)
    if (this.t > DUR && (!this.cl.some((c) => c.f !== F.SAI) || this.t > DUR + SOBRA)) this.encerrar()
  }
  encerrar() {
    this.fase = 'fim'; this.cl = []; this.poc = []; this.ev = null; this.cxs = [null, null]; this.ofe = this.ofertas()
    this.prev = this.dia >= 2 ? um(Object.keys(EVENTOS)) : null
  }
  retrato() {
    const r = {}; for (const k of ['dono', 'fase', 'dia', 'din', 'tem', 'alb', 'cad', 'prev', 'mov', 'par', 'pis', 'cors', 'hoje', 'meta', 'comb', 'maior', 'ok', 'foi', 'est', 'poc', 'ev', 'fx', 'n', 'cxs', 'g', 'ofe', 'evt', 'fixo', 'nobre', 'nobre2', 'volta', 'fama', 'aquece', 'leite']) if (this[k] !== undefined) r[k] = this[k]
    r.t = n1(this.t); r.prox = n1(this.prox); r.carinho = n1(this.carinho)
    r.est = Object.fromEntries(Object.entries(this.est).map(([k, e]) => [k, { n: e.n, m: e.m, t: n1(e.t), ...(e.b !== undefined && { b: e.b, r: e.r }) }]))
    r.aj = this.aj && { x: n1(this.aj.x), z: n1(this.aj.z), a: n1(this.aj.a), e: this.aj.e, f: 0, t: 0 }
    r.cl = this.cl.map((c) => CAMPOS.map((k) => typeof c[k] === 'number' ? n1(c[k]) : c[k])); return r
  }
}
