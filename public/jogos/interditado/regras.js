// As regras, sem tela e sem rede: quem conduz a sala roda isto, e as outras pessoas recebem o retrato().
// Dois placares disputam: consertos da cozinha contra multas da vigilância. Quem encher o seu primeiro ganha.
import { LUGARES, FOGOES, QUADRO, LIXEIRAS, SINETA, SALAS, MAO, andar, enxerga, longe, atalho, salaEm, lixeiraPerto, sortearLugares, sortearTrancas, trancar, avulsos, emVolta } from './mapa.js'

export const FOTO = 1800          // quanto tempo a foto leva
const DESCANSO = 22000, DESCANSO_APRONTA = 30000, SINO_ESPERA = 20000
const ALERTA = 2600, DEBATE = 45000, REVELA = 5500, PAPEL = 7500, SUMIU = 8000
const FOGO_VIDA = 6000, FOGO_PRAZO = 20000   // vida: quanto tempo uma dupla leva pra apagar
export const VISAO = 3.5, VISAO_FISCAL = 4.2, VISAO_ESCURO = 1.7, VISAO_FUMACA = 2.1, PASSO = 4.7, CAFE = 1.25
export const MINIMO = 4, MAXIMO = 12
// Imprevistos: dois por partida, em hora sorteada, com aviso antes. O que vale pra um vale pra todo mundo.
// salas: onde pode cair (a ordem é a de SALAS). dura: quanto tempo o efeito fica, ou só o cartaz quando o que muda é aparecer mais bagunça
const AVISO = 4000
const IMPREVISTOS = {
  cafe: { dura: 18000 }, patroa: { dura: 12000 },
  cano: { dura: 18000, salas: [4, 5, 6] }, fumaca: { dura: 16000, salas: [5] }, critico: { dura: 20000, salas: [1, 5, 7, 8] },
  excursao: { dura: 6000, salas: [7], nasce: 'louca' }, entrega: { dura: 6000, salas: [0, 1], nasce: 'podre' }, ratos: { dura: 6000, salas: [3], nasce: 'rato' },
}
// O truque da vigilância: um por partida, e só ela sabe qual. Divide o descanso com o apagão
const TRUQUES = ['ratos', 'oleo', 'alarme', 'atraso'], ATRASO = 8000
export const CORES = ['#ffce2e', '#ff8fb1', '#7fe0c3', '#ffffff', '#ff9a3d', '#b59cff', '#8ed0ff', '#3b4a6b', '#e5432d', '#3f9b57', '#a0633c', '#c3d94e']
const BOTS = ['Caju', 'Jambu', 'Farofa', 'Tucupi', 'Dendê', 'Pimenta', 'Maniva']
const sorte = (l) => l[(Math.random() * l.length) | 0]
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const mistura = (l) => l.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1])
const sala = (p) => { const s = salaEm(p.x, p.y); return s ? SALAS.indexOf(s) : -1 }

export class Partida {
  constructor() {
    Object.assign(this, { fase: 'espera', ate: 0, gente: [], probs: [], feitos: 0, meta: 40, multas: 0, limite: 4, escuro: false, apronta: 0, descSino: 0, brota: 0, chama: 0, tp: 1, seq: 0, n: 1, reun: null, fim: null, agora: 0, lugares: [], fogoes: [], ultimos: [], trancas: [], agenda: [], ev: null, truque: '', antes: [], vindo: [], descanso: DESCANSO })
  }
  achar(id) { return this.gente.find((p) => p.id === id) }
  get vivos() { return this.gente.filter((p) => p.vivo) }

  entrar(id, nome, cor, bot) {
    let p = this.achar(id)
    if (p) return p
    p = !bot && this.gente.find((q) => q.off && q.nome === nome) // caiu e voltou
    if (p) {
      const v = this.reun?.votos
      if (v) { if (p.id in v) { v[id] = v[p.id]; delete v[p.id] } for (const k in v) if (v[k] === p.id) v[k] = id }
      for (const q of this.probs) { if (q.por === p.id) q.por = id; if (q.quem === p.id) q.quem = id }
      for (const v of this.vindo) if (v.id === p.id) v.id = id
      p.id = id; p.off = 0
      return p
    }
    if (this.gente.length >= MAXIMO) { // gente tem preferência sobre bot
      const b = this.fase === 'espera' && !bot ? this.gente.findIndex((q) => q.bot) : -1
      if (b < 0) return null
      this.gente.splice(b, 1)
    }
    if (this.gente.some((q) => q.cor === cor) || !CORES.includes(cor)) cor = CORES.find((c) => !this.gente.some((q) => q.cor === c)) || CORES[0]
    const a = Math.random() * 7
    p = { id, nome, cor, x: SINETA.x + Math.cos(a) * 1.7, y: SINETA.y + Math.sin(a) * 1.7, vivo: this.fase === 'espera', fiscal: false, bot: !!bot, w: 0, t: 0, desc: 0, sino: 1, off: 0, fez: 0, sq: 0 }
    this.gente.push(p)
    return p
  }
  sair(id) { const p = this.achar(id); if (p && !p.off) { p.off = this.agora || 1; p.w = 0; this.soltar(p) } }
  bots(liga) {
    if (this.fase !== 'espera') return
    this.gente = this.gente.filter((p) => !p.bot)
    if (liga) for (const n of BOTS) { if (this.gente.length >= 6) break; this.entrar('bot-' + n, n, '', true) }
  }
  soltar(p) { const q = this.probs.find((q) => q.por === p.id); if (q) { q.por = null; q.x = p.x; q.y = p.y } }
  roda() { // todo mundo volta pra volta da sineta
    this.gente.forEach((p) => { this.soltar(p); p.w = 0; p.ia = null })
    const v = this.vivos
    v.forEach((p, i) => { const a = (i / v.length) * Math.PI * 2; p.x = SINETA.x + Math.cos(a) * 1.75; p.y = SINETA.y + Math.sin(a) * 1.75 })
    this.tp++
  }
  comecar() {
    if (this.fase !== 'espera' || this.gente.length < MINIMO) return
    this.gente = this.gente.filter((p) => !p.off)
    for (const p of this.gente) Object.assign(p, { vivo: true, fiscal: false, sino: 1, desc: 14000, ia: null, sus: {}, viu: null, vistos: {}, foto: null, t: 0, fez: 0, arma: 0 })
    const n = this.gente.length >= 8 ? 2 : 1, saco = [...this.gente]
    for (let i = 0; i < n; i++) saco.splice((Math.random() * saco.length) | 0, 1)[0].fiscal = true
    Object.assign(this, { fase: 'papel', ate: this.agora + PAPEL, probs: [], feitos: 0, meta: Math.round((this.gente.length - n) * (this.gente.length > 8 ? 14 : this.gente.length > 4 ? 13.5 : 13.3)), multas: 0, limite: this.gente.length >= 8 ? 7 : 4, escuro: false, apronta: 15000, descSino: SINO_ESPERA, brota: 0, descanso: DESCANSO - 1000 * Math.max(0, this.gente.length - 10), chama: 40000 + Math.random() * 20000, fim: null, reun: null })
    this.sortear()
    this.roda()
    for (let i = 0; i < this.gente.length; i++) this.brotar()
    this.distribuir()
  }
  sortear() { // o que muda de uma partida pra outra, sem repetir o que saiu na anterior
    this.trancas = sortearTrancas(); trancar(this.trancas)
    this.lugares = sortearLugares(this.lugares)
    this.fogoes = mistura(FOGOES.map((_, i) => i)).slice(0, 5)
    this.ultimos = []; this.vindo = []; this.ev = null
    const l = mistura(Object.keys(IMPREVISTOS).filter((t) => !this.antes.includes(t))).slice(0, 2), h = 14000 + Math.random() * 18000
    this.antes = l
    this.agenda = l.map((t, i) => ({ t, s: sorte(IMPREVISTOS[t].salas || [-1]), em: h + i * (34000 + Math.random() * 18000) }))
    this.truque = sorte(TRUQUES.filter((t) => t !== this.truque))
  }
  imprevisto(ms) {
    for (const a of this.agenda) a.em -= ms
    const e = this.ev, calmo = !this.escuro && !this.probs.some((q) => q.tipo === 'fogo')
    if (!e) {
      if (this.agenda.length && this.agenda[0].em <= 0 && calmo) { const { t, s } = this.agenda.shift(); this.ev = { t, s, a: AVISO, f: IMPREVISTOS[t].dura } }
      return
    }
    this.chama = Math.max(this.chama, 7000) // um susto de cada vez
    if (e.a > 0) {
      if ((e.a -= ms) > 0) return
      const { nasce } = IMPREVISTOS[e.t]
      if (nasce) for (const p of avulsos(4, nasce, e.s, [...this.probs, ...this.vivos])) this.por(nasce, p.x, p.y, nasce === 'rato' ? { solto: this.agora } : {})
    } else if ((e.f -= ms) <= 0) this.ev = null
  }
  vale(t, s) { const e = this.ev; return !!e && e.t === t && e.a <= 0 && (e.s < 0 || e.s === s) } // o imprevisto t está valendo na sala s?
  por(tipo, x, y, mais) { const q = { n: this.n++, tipo, x, y, m: 0, por: null, de: sala({ x, y }), ...mais }; this.probs.push(q); return q }
  brotar() {
    const l = this.lugares.map((i) => LUGARES[i]).filter((p, i) => !this.ultimos.includes(i) && !this.probs.some((q) => dist(p, q) < 1.2) && !this.vivos.some((v) => dist(v, p) < 2.5)), conta = {}
    for (const q of this.probs) conta[q.tipo] = (conta[q.tipo] || 0) + 1
    const tipos = [...new Set(l.map((p) => p.tipo))].map((t) => [(conta[t] || 0) + Math.random() * 1.5 + (t === this.ultimo ? 1 : 0), t]).sort((a, b) => a[0] - b[0])
    if (!tipos.length) return
    this.ultimo = tipos[0][1]
    const p = sorte(l.filter((p) => p.tipo === this.ultimo))
    this.ultimos = [this.lugares.findIndex((i) => LUGARES[i] === p), ...this.ultimos].slice(0, 8) // quem acabou de sair espera a vez
    this.por(p.tipo, p.x, p.y)
  }
  distribuir() { // cada pessoa tem sempre uma tarefa apontada, sem mandar todo mundo pro mesmo lugar
    const abertos = this.probs.filter((q) => !q.m && q.tipo !== 'fogo'), tem = (q) => this.gente.filter((p) => p.vivo && p.t === q.n).length
    for (const p of this.vivos) {
      const leva = abertos.find((q) => q.por === p.id)
      if (leva) { p.t = leva.n; continue }
      const a = abertos.find((q) => q.n === p.t)
      if (a && !a.por && !(p.bot && p.w !== a.n && this.ocupada(a, p))) continue
      const o = abertos.filter((q) => !q.por && !(p.bot && this.ocupada(q, p))).map((q) => [Math.max(0, longe(p, q)) + 18 * tem(q) - (this.vale('critico', q.de) ? 9 : 0), q.n]).sort((a, b) => a[0] - b[0])[0]
      p.t = o ? o[1] : 0
    }
  }
  ocupada(q, p) { return this.vivos.some((o) => o !== p && o.w === q.n) }
  alerta(p, papel) {
    this.ditos = {}
    this.reun = { sino: !papel, por: p.id, tipo: papel?.tipo, sala: papel ? papel.sala : -1, votos: {}, sai: null, falas: {} }
    for (const b of this.vivos) if (b.bot) {
      if (papel) for (const i in b.vistos) { // só o que o bot viu com os próprios olhos
        const l = b.vistos[i], la = Math.min(...l.filter((v) => v.s === papel.sala).map((v) => Math.abs(v.t - papel.t))), fora = l.some((v) => v.s !== papel.sala && Math.abs(v.t - papel.t) < 2500)
        if (fora) b.sus[i] = (b.sus[i] || 0) - 1; else if (la < 9000) b.sus[i] = (b.sus[i] || 0) + (la < 3500 ? 2.4 : 1.3)
      }
    }
    for (const b of this.vivos) if (b.bot) this.reun.falas[b.id] = this.falaDoBot(b, papel)
    this.probs = this.probs.filter((q) => !q.m && q.tipo !== 'fogo')
    this.escuro = false; this.apronta = Math.max(this.apronta, 12000)
    this.fase = 'alerta'; this.ate = this.agora + ALERTA
    this.roda()
  }
  acabar(ganhou, porque) { this.fim = { ganhou, porque, fiscais: this.gente.filter((p) => p.fiscal).map((p) => p.id), top: [...this.gente].filter((p) => !p.fiscal).sort((a, b) => b.fez - a.fez).slice(0, 1).map((p) => [p.id, p.fez]) }; this.fase = 'fim'; this.gente.forEach((p) => (p.w = 0)) }
  conferir() {
    const f = this.vivos.filter((p) => p.fiscal).length, c = this.vivos.length - f
    if (this.multas >= this.limite) this.acabar('fiscal', 'multas')
    else if (!f) this.acabar('cozinha', this.gente.some((p) => p.fiscal) ? 'pegou' : 'fugiu')
    else if (this.feitos >= this.meta) this.acabar('cozinha', 'limpa')
    else if (c <= f) this.acabar('fiscal', 'vazia')
    return this.fase === 'fim'
  }
  resolver(q, p) {
    this.probs.splice(this.probs.indexOf(q), 1); this.feitos += this.vale('critico', q.tipo === 'rato' ? sala(q) : q.de) ? 2 : 1; if (p) p.fez++
    this.conferir()
  }

  receber(id, m) {
    const p = this.achar(id)
    if (!p || !m) return
    if (Array.isArray(m.pos) && m.pos.length === 2 && m.tp === this.tp && m.pos.every(Number.isFinite)) { p.x = m.pos[0]; p.y = m.pos[1] }
    if (m.comecar) return this.comecar()
    if ('bots' in m) return this.bots(m.bots)
    if (m.denovo && this.fase === 'fim') {
      Object.assign(this, { fase: 'espera', fim: null, probs: [], escuro: false, ev: null, agenda: [], trancas: [] }); trancar(); this.gente = this.gente.filter((q) => !q.off); this.gente.forEach((q) => (q.vivo = true))
      return this.roda()
    }
    if (this.fase === 'espera') { const q = this.probs.find((q) => q.n === m.fez); if (q && dist(p, q) < 2.6) this.probs.splice(this.probs.indexOf(q), 1); return }
    if (m.guincho && !p.vivo && this.fase === 'jogo' && this.agora - (p.guin || -9e9) > 2500) { p.guin = this.agora; p.sq++ }
    if (!p.vivo) return
    if (this.fase === 'reuniao') { // dá pra trocar de voto até acabar
      if ('voto' in m && !this.reun.sai && (m.voto === null || (m.voto !== id && this.achar(m.voto)?.vivo))) { this.reun.votos[id] = m.voto; this.reun.mexeu = this.agora }
      return
    }
    if (this.fase !== 'jogo') return
    if (Number.isInteger(m.w)) p.w = m.w
    const alvo = (n) => { const q = this.probs.find((q) => q.n === n); return q && dist(p, q) < 2.6 ? q : null }
    if (m.fez) { p.w = 0; const q = alvo(m.fez); if (q && !q.m && q.tipo !== 'lixo' && q.tipo !== 'fogo') this.resolver(q, p) }
    if (m.pegou) { const q = alvo(m.pegou); if (q?.tipo === 'lixo' && !q.m && !q.por && !this.probs.some((o) => o.por === id)) q.por = id }
    if (m.jogou) { const q = this.probs.find((q) => q.por === id); if (q && LIXEIRAS.some((l) => dist(l, p) < 2.4)) this.resolver(q, p) }
    if (m.religou) { p.w = 0; if (this.escuro && dist(p, QUADRO) < 2.6) this.escuro = false }
    if (m.foto) {
      p.w = 0
      const q = alvo(m.foto)
      if (p.fiscal && this.podeFoto(p) && q && !q.m && !q.vai && !q.por && q.tipo !== 'fogo') {
        p.desc = this.descanso
        if (p.arma) { p.arma = 0; q.vai = 1; this.vindo.push({ n: q.n, tipo: q.tipo, x: q.x, y: q.y, id, ms: ATRASO, s: sala(p) }) } else this.multar(q, id, sala(p))
        for (const b of this.vivos) if (b.bot && b !== p && !b.fiscal && this.ve(b, p)) { b.sus[id] = (b.sus[id] || 0) + 6; b.foto = id }
        this.conferir()
      }
    }
    if (m.achou) { const q = alvo(m.achou); if (q?.m) this.alerta(p, q) }
    if (m.sino && p.sino > 0 && this.descSino <= 0 && !this.escuro && dist(p, SINETA) < 2.6) { p.sino--; this.alerta(p, null) }
    if (m.apronta && p.fiscal && this.apronta <= 0) {
      this.apronta = DESCANSO_APRONTA
      if (m.apronta === 'luz') this.escuro = true
      else if (this.truque === 'ratos') for (let i = 0; i < 3; i++) this.por('rato', p.x, p.y, { solto: this.agora })
      else if (this.truque === 'oleo') for (const c of emVolta(p, 3, this.probs)) this.por('gordura', c.x, c.y)
      else if (this.truque === 'atraso') p.arma = 1
      else if (this.probs.some((q) => q.tipo === 'fogo')) this.apronta = 0 // já tem fogo: não gasta o truque
      else { const f = this.fogoes.map((i) => FOGOES[i]).sort((a, b) => dist(b, p) - dist(a, p))[0]; this.por('fogo', f.x, f.y, { vida: FOGO_VIDA, prazo: FOGO_PRAZO, falso: 1 }) }
    }
  }
  podeFoto(p) { return p.desc <= 0 && !this.vale('patroa', -1) }
  multar(q, id, s) { Object.assign(q, { m: 1, quem: id, t: this.agora, sala: sala(q) < 0 ? s : sala(q), vai: 0 }); this.multas++ }

  tique(ms) {
    this.agora += ms
    for (const p of [...this.gente]) if (p.off && this.agora - p.off > SUMIU) { this.gente.splice(this.gente.indexOf(p), 1); if (p.vivo && this.fase !== 'espera' && this.fase !== 'fim') this.conferir() }
    if (this.fase === 'papel' && this.agora >= this.ate) this.fase = 'jogo'
    if (this.fase === 'alerta' && this.agora >= this.ate) { this.fase = 'reuniao'; this.ate = this.agora + DEBATE; for (const b of this.vivos) if (b.bot) b.vota = this.agora + 6000 + Math.random() * 9000 }
    if (this.fase === 'reuniao') this.votar()
    if (this.fase === 'espera') {
      for (const b of this.gente) if (b.bot) this.passear(b, ms)
      if (!this.probs.length && this.gente.length && (this.brota += ms) > 1500) { this.brota = 0; this.por('rato', 10.5, 20.5) } // um rato pra treinar
      for (const q of this.probs) this.correr(q, ms)
    }
    if (this.fase !== 'jogo') return
    this.descSino -= ms
    if (!this.escuro) this.apronta -= ms
    for (const p of this.vivos) p.desc -= ms
    for (const q of this.probs) {
      if (q.por) { const p = this.achar(q.por); if (p) { q.x = p.x; q.y = p.y } else q.por = null }
      else if (q.tipo === 'rato' && !q.m) this.correr(q, ms)
    }
    for (const v of [...this.vindo]) { // a multa atrasada cai onde a bagunça estava, mesmo que já tenham arrumado
      const q = this.probs.find((q) => q.n === v.n)
      if (q) { v.x = q.x; v.y = q.y; if (q.por) v.n = q.vai = 0 }
      if ((v.ms -= ms) > 0) continue
      this.vindo.splice(this.vindo.indexOf(v), 1); this.multar(v.n && q ? q : this.por(v.tipo, v.x, v.y), v.id, v.s)
      if (this.conferir()) return
    }
    this.imprevisto(ms)
    const fogo = this.probs.find((q) => q.tipo === 'fogo')
    if (fogo?.falso && ((fogo.prazo -= ms) <= 0 || this.vivos.some((p) => !p.fiscal && dist(p, fogo) < 1.8))) this.probs.splice(this.probs.indexOf(fogo), 1) // alarme falso: some quando a cozinha chega perto
    else if (fogo?.falso) { fogo.junto = this.vivos.filter((p) => dist(p, fogo) < 2.1).length; fogo.precisa = Math.min(2, this.vivos.filter((p) => !p.fiscal).length) }
    else if (fogo) {
      // fogo é de dupla: sozinho só segura, e o prazo corre mais devagar. Quem é da vigilância conta como gente, mas joga metade da água
      const perto = this.vivos.filter((p) => dist(p, fogo) < 2.1), precisa = Math.min(2, this.vivos.filter((p) => !p.fiscal).length)
      fogo.junto = perto.length; fogo.precisa = precisa
      const apagando = perto.length >= precisa
      if (apagando) fogo.vida -= (ms * Math.min(3, perto.reduce((n, p) => n + (p.fiscal ? 0.5 : 1), 0))) / 2
      if (fogo.vida <= 0) this.resolver(fogo, null)
      else if ((fogo.prazo -= ms * (apagando ? 0 : perto.length ? 0.4 : 1)) <= 0) { this.probs.splice(this.probs.indexOf(fogo), 1); this.multas++; this.conferir() }
      if (this.fase !== 'jogo') return
    } else if ((this.chama -= ms) <= 0) { this.chama = 75000 + Math.random() * 30000; const f = FOGOES[this.fogoes[0]]; this.fogoes.push(this.fogoes.shift()); this.por('fogo', f.x, f.y, { vida: FOGO_VIDA, prazo: FOGO_PRAZO }) }
    this.brota += ms
    if (this.brota > 700 && this.probs.filter((q) => !q.m && q.tipo !== 'fogo').length < this.vivos.length + 2) { this.brota = 0; this.brotar() }
    this.distribuir()
    for (const b of this.vivos) if (b.bot && this.fase === 'jogo') this.pensar(b, ms)
  }
  correr(q, ms) { // o rato passeia, e dispara quando alguém chega perto. Cansa, então sempre dá pra pegar
    if (q.tipo !== 'rato') return
    q.casa ??= sala(q)
    const p = this.vivos.map((p) => [dist(p, q), p]).sort((a, b) => a[0] - b[0])[0], medo = p && p[0] < 2.3 && !(q.solto && this.agora - q.solto < 900)
    q.gas = Math.max(0, Math.min(1, (q.gas ?? 1) + (medo ? -ms / 3500 : ms / 5000)))
    if (medo || q.solto) {
      if (medo && !(this.agora < q.vira)) { q.ang = Math.atan2(q.y - p[1].y, q.x - p[1].x) + (Math.random() - 0.5) * 1.6; q.vira = this.agora + 350 }
      if (q.solto && this.agora - q.solto > 900) q.solto = 0
      q.ang ??= Math.random() * 7
    } else if (!(this.agora < q.vira)) { q.vira = this.agora + 500 + Math.random() * 1200; q.ang = Math.random() < 0.35 ? null : Math.random() * 7 }
    if (q.ang == null) return
    const v = ((medo ? 2 + 2.6 * q.gas : q.solto ? 5 : 1.3) * ms) / 1000, x = q.x, y = q.y
    andar(q, Math.cos(q.ang) * v, Math.sin(q.ang) * v)
    if (!q.solto && sala(q) !== q.casa) { q.x = x; q.y = y }
    if (Math.hypot(q.x - x, q.y - y) < v * 0.5) { q.ang += 1.6 + Math.random() * 1.6; q.vira = this.agora + 300 }
    if (q.solto) q.casa = undefined
  }
  votar() {
    const r = this.reun, v = this.vivos
    if (r.sai) { if (this.agora >= this.ate) { this.fase = 'jogo'; this.reun = null; this.descSino = SINO_ESPERA; this.chama = Math.max(this.chama, 12000); for (const p of v) p.desc = Math.max(p.desc, 10000); this.conferir() } return }
    for (const b of v) if (b.bot && !(b.id in r.votos) && this.agora > b.vota) { r.votos[b.id] = this.votoDoBot(b); r.mexeu = this.agora }
    if (this.agora < this.ate && !(v.every((p) => p.id in r.votos || p.off) && this.agora - r.mexeu > 2500)) return
    const conta = {}
    for (const p of v) { const a = r.votos[p.id] ?? 'pular'; conta[a] = (conta[a] || 0) + 1 }
    const o = Object.entries(conta).sort((a, b) => b[1] - a[1]), p = o[0][0] !== 'pular' && o[0][1] !== o[1]?.[1] && this.achar(o[0][0])
    r.sai = p ? { id: p.id, fiscal: p.fiscal } : { id: null, empate: o[0][1] === o[1]?.[1] }
    if (p) this.aprender(p)
    if (p) { p.vivo = false; p.t = 0; if (!p.fiscal) this.multas++ } // quem é demitido à toa denuncia o lugar
    this.ate = this.agora + REVELA
  }

  // ---- bots ----
  ve(a, b) { return enxerga(a, b, Math.min(a.fiscal ? VISAO_FISCAL : this.escuro ? VISAO_ESCURO : VISAO, this.vale('fumaca', sala(a)) ? VISAO_FUMACA : 9)) }
  mover(b, alvo, ms, colado = 0.55) {
    const r = atalho(b, alvo), dx = r.x - b.x, dy = r.y - b.y, d = Math.hypot(dx, dy), s = Math.min(d, (PASSO * 0.9 * (this.vale('cafe', -1) ? CAFE : this.vale('cano', sala(b)) ? 0.8 : 1) * ms) / 1000)
    if (d > 0.01) andar(b, (dx / d) * s, (dy / d) * s)
    return dist(b, alvo) <= colado
  }
  passear(b, ms) {
    b.ia ||= { x: 9.5 + Math.random() * 9, y: 17.5 + Math.random() * 6, para: 1000 + Math.random() * 4000 }
    if (longe(b, b.ia) < 0 || (this.mover(b, b.ia, ms * 0.6) && (b.ia.para -= ms) < 0)) b.ia = null
  }
  pensar(b, ms) {
    b.vistos ||= {}; b.sus ||= {}
    for (const p of this.vivos) if (p !== b && this.ve(b, p)) { // lembra por onde cada pessoa andou no último minuto
      const l = (b.vistos[p.id] ||= []), s = sala(p), u = l.at(-1)
      if (s >= 0 && (!u || u.s !== s || this.agora - u.t > 1000)) { l.push({ s, t: this.agora }); while (this.agora - l[0].t > 60000) l.shift() }
      b.viu = { id: p.id, onde: (salaEm(p.x, p.y) || SALAS[7]).onde }
    }
    const papel = this.probs.find((q) => q.m && this.ve(b, q))
    if (papel && !b.fiscal) { // achou uma multa: chega perto e chama todo mundo
      b.w = 0; b.ia = null
      if (this.mover(b, papel, ms, 1)) this.receber(b.id, { achou: papel.n })
      return
    }
    // a luz cai quando a câmera está quase pronta; os ratos servem pra ocupar a equipe
    if (b.fiscal && this.apronta <= 0 && Math.random() < ms / 5000) {
      const pronta = b.desc < 4000, truque = pronta ? ['alarme', 'atraso'].includes(this.truque) && Math.random() < 0.5 : ['ratos', 'oleo'].includes(this.truque) && Math.random() < 0.3
      if (pronta || truque) this.receber(b.id, { apronta: truque ? 'truque' : 'luz' })
    }
    const fogo = this.probs.find((q) => q.tipo === 'fogo')
    if (fogo && this.vaiNoFogo(b, fogo)) { b.w = 0; this.mover(b, fogo, ms, 1.6); return }
    if (this.escuro && !b.fiscal && this.vivos.filter((p) => p.bot && !p.fiscal).sort((x, y) => longe(x, QUADRO) - longe(y, QUADRO))[0] === b) { if (this.mover(b, QUADRO, ms)) { if ((b.luz = (b.luz || 0) + ms) > 3000) { b.luz = 0; this.receber(b.id, { religou: 1 }) } } else b.w = 0; return }
    if (b.pausa > 0) { b.pausa -= ms; return }
    const q = this.probs.find((q) => q.n === b.t)
    if (!q) { b.w = 0; return }
    if (b.ia?.n !== q.n) { b.ia = { n: q.n, t: 0, dura: 4000 + Math.random() * 3500, espera: 0 }; b.w = 0 }
    if (q.por === b.id) { if (this.mover(b, lixeiraPerto(b), ms, 1)) { this.receber(b.id, { jogou: 1 }); b.pausa = 800 } return }
    if (!this.mover(b, q, ms, q.tipo === 'rato' && !b.fiscal ? 0.6 : 0.9)) { b.w = 0; return }
    const olhando = b.fiscal && this.vivos.some((p) => !p.fiscal && enxerga(b, p, this.escuro ? VISAO_ESCURO + 0.6 : VISAO + 0.3))
    if (b.fiscal && !b.ia.modo) {
      if (!olhando && !this.podeFoto(b)) { b.w = 0; if ((b.ia.espera += ms) > 4500) b.ia.modo = 'arruma'; return } // sem plateia, enrola em vez de ajudar a cozinha
      if (this.podeFoto(b) && !olhando && !q.vai) { b.ia.modo = 'foto'; b.ia.dura = FOTO; b.ia.esperto = Math.random() < 0.45 }
      else if (b.desc > 5000 || (b.ia.espera += ms) > 2500) b.ia.modo = 'arruma'
      else return
    }
    if (b.ia.modo === 'foto' && olhando && b.ia.esperto) { b.ia.modo = 'arruma'; b.ia.t = 0; b.ia.dura = 4000 + Math.random() * 3500 } // chegou gente: às vezes percebe a tempo e disfarça
    if (b.ia.modo !== 'foto' && !MAO.includes(q.tipo)) { this.receber(b.id, q.tipo === 'lixo' ? { pegou: q.n } : { fez: q.n }); b.pausa = 900; return }
    b.w = q.n
    if ((b.ia.t += ms) >= b.ia.dura) { const foto = b.ia.modo === 'foto'; b.ia = null; b.pausa = 300 + Math.random() * 600; this.receber(b.id, foto ? { foto: q.n } : { fez: q.n }) }
  }
  vaiNoFogo(b, fogo) { // vão dois bots e o resto segue trabalhando. Com gente na cozinha, vai um só, e o segundo espera um pouco pra ver se alguém ajuda
    const l = this.vivos.filter((p) => p.bot && longe(p, fogo) >= 0).sort((x, y) => longe(x, fogo) - longe(y, fogo)), i = l.indexOf(b)
    if (b.fiscal) return i >= 0 && i < 2 && b.desc > 0 // vai junto pra não dar na vista
    const k = l.filter((p) => !p.fiscal).indexOf(b), gente = this.vivos.filter((p) => !p.bot && !p.off), ajudando = gente.some((p) => dist(p, fogo) < 2.1)
    return k < (fogo.prazo < 7000 ? 3 : gente.length && (ajudando || fogo.prazo > 15000) ? 1 : 2)
  }
  // Na reunião cada bot diz uma coisa só. Os outros bots escutam o que foi dito (this.ditos), nunca o que ele sabe por dentro
  falaDoBot(b, papel) {
    const vivo = (i) => i && this.achar(i)?.vivo, nomeDe = (i) => this.achar(i).nome, diz = (tipo, quem, frase) => { this.ditos[b.id] = { tipo, quem }; return frase }
    const o = salaEm(b.x, b.y), onde = o ? $t`Eu tava ${o.onde}.` : $t('Não vi nada.')
    if (b.fiscal) { // mente de vez em quando, jogando a culpa em alguém da cozinha
      const alvo = sorte(this.vivos.filter((p) => !p.fiscal))
      if (papel && alvo && Math.random() < 0.45) return diz('perto', alvo.id, $t`Vi ${alvo.nome} saindo de lá.`)
      return onde
    }
    if (vivo(b.foto)) return diz('foto', b.foto, $t`Eu vi ${nomeDe(b.foto)} tirando foto!`)
    if (papel) {
      const na = Object.entries(b.vistos).filter(([i, l]) => vivo(i) && l.some((v) => v.s === papel.sala && Math.abs(v.t - papel.t) < 9000)).map(([i]) => i)
      const fora = Object.entries(b.vistos).filter(([i, l]) => vivo(i) && !na.includes(i) && l.some((v) => v.s !== papel.sala && Math.abs(v.t - papel.t) < 2500)).map(([i, l]) => [i, l.find((v) => Math.abs(v.t - papel.t) < 2500).s])
      if (na.length) { const i = na.sort((x, y) => (b.sus[y] || 0) - (b.sus[x] || 0))[0]; return diz('perto', i, $t`Vi ${nomeDe(i)} ${SALAS[papel.sala]?.onde || $t('ali perto')}.`) }
      if (fora.length) { const [i, s] = sorte(fora); return diz('longe', i, $t`${nomeDe(i)} tava comigo ${SALAS[s].onde}.`) }
    }
    const s = Object.entries(b.sus).filter(([i, n]) => n >= 2.5 && vivo(i)).sort((x, y) => y[1] - x[1])[0]
    if (s) return diz('acha', s[0], $t`Tô desconfiando de ${nomeDe(s[0])}.`)
    if (b.viu && vivo(b.viu.id) && Math.random() < 0.5) return $t`Vi ${nomeDe(b.viu.id)} ${b.viu.onde}.`
    return onde
  }
  suspeita(b, p) { // o que o bot viu, mais o que os outros disseram, descontando quem já acusou à toa
    let n = b.sus[p.id] || 0
    for (const i in this.ditos) {
      const d = this.ditos[i]
      if (i === b.id) continue
      const fe = Math.max(0, 1 - Math.max(0, b.sus[i] || 0) / 4)
      if (d.quem === p.id) n += { foto: 4, perto: 1.6, acha: 1, longe: -2 }[d.tipo] * fe
      else if (i === p.id && d.tipo === 'foto' && d.quem === b.id) n += 5 // me acusou, e eu sei que não fui eu
      else if (i === p.id && d.tipo === 'perto' && d.quem === b.id) n += 0.7
    }
    return n
  }
  votoDoBot(b) {
    const aperto = this.multas / this.limite // quanto mais perto de fechar, menos dá pra esperar por certeza
    if (b.fiscal) { // acompanha a suspeita que já existe, e pula se ninguém for alvo fácil
      const t = this.vivos.filter((p) => !p.fiscal).map((p) => [Object.values(this.ditos).filter((d) => d.quem === p.id && d.tipo !== 'longe').length + Math.random() * 0.8, p.id]).sort((x, y) => y[0] - x[0])[0]
      return t && (t[0] >= 1 || Math.random() < 0.3) ? t[1] : null
    }
    const l = this.vivos.filter((p) => p !== b).map((p) => [this.suspeita(b, p) + Math.random() * 0.6, p.id]).sort((x, y) => y[0] - x[0])
    return l.length && l[0][0] >= 2.3 - 0.9 * aperto && l[0][0] - (l[1]?.[0] ?? 0) > 0.3 ? l[0][1] : null
  }
  aprender(p) { // o resultado da votação mostra quem falou a verdade
    for (const b of this.vivos) if (b.bot && !b.fiscal && b !== p) for (const i in this.ditos) {
      const d = this.ditos[i]
      if (i === b.id || d.quem !== p.id) continue
      const culpa = p.fiscal ? (d.tipo === 'longe' ? 1.5 : -1.5) : { foto: 6, perto: 1, acha: 0.3, longe: -1 }[d.tipo]
      b.sus ||= {}; b.sus[i] = (b.sus[i] || 0) + culpa
    }
  }

  // ---- o que as outras pessoas recebem ----
  retrato() {
    const f = (n) => Math.round(n * 100) / 100
    return {
      seq: ++this.seq, fase: this.fase, tp: this.tp, tr: this.trancas,
      ev: this.ev && this.fase === 'jogo' ? { t: this.ev.t, s: this.ev.s, a: Math.max(0, this.ev.a | 0), f: this.ev.f | 0 } : undefined, falta: Math.max(0, (this.ate - this.agora) | 0),
      feitos: this.feitos, meta: this.meta, multas: this.multas, limite: this.limite, escuro: this.escuro, sino: Math.max(0, this.descSino | 0),
      ps: this.gente.map((p) => ({ i: p.id, n: p.nome, c: p.cor, x: f(p.x), y: f(p.y), v: +p.vivo, w: p.w, t: p.t, b: +p.bot, o: +!!p.off, s: p.sq })),
      probs: this.probs.map((q) => ({ n: q.n, t: q.tipo, x: f(q.x), y: f(q.y), m: q.m, p: q.por || undefined, ...(q.tipo === 'fogo' ? { v: f(q.vida / FOGO_VIDA), r: q.prazo | 0, j: q.junto || 0, k: q.precisa || 2 } : {}) })),
      reun: this.reun && { ...this.reun, mexeu: undefined, votos: this.reun.sai ? this.reun.votos : Object.fromEntries(Object.keys(this.reun.votos).map((k) => [k, 1])) },
      fim: this.fim,
    }
  }
  segredo(id) { // só pra dona do papel
    const p = this.achar(id)
    return p && { fiscal: p.fiscal, desc: Math.max(0, p.desc | 0), apronta: Math.max(0, this.apronta | 0), sinos: p.sino, socios: p.fiscal ? this.gente.filter((q) => q.fiscal && q !== p).map((q) => q.id) : [], ...(p.fiscal ? { truque: this.truque, arma: p.arma || 0, vai: this.vindo.find((v) => v.id === id)?.n } : {}) }
  }
  copia() { return { ...this, reun: this.reun && { ...this.reun, falas: {} }, gente: this.gente.map(({ ia, viu, vistos, sus, foto, ...p }) => p) } }
  static de(c) { const p = Object.assign(new Partida(), c); p.gente.forEach((q) => (q.sus = {})); trancar(p.trancas); return p }
}
