// Arrumar a loja: comprar, arrastar, girar, vender e pintar. Só com a loja fechada.
// Soltou, está salvo. A coisa sempre encaixa no lugar livre mais perto do dedo; se não tem nenhum, volta pra onde estava.
import { COISAS, MELHORIAS, PAREDES, PISOS, TAMANHOS, TINTA_PRECO, PISO_PRECO, ENFEITES, encaixar, chaoDe, lados, criarPlanta, charmeDe } from './loja.js'
import * as Som from './som.js'
export function criarArruma({ $, cen, agir, estado, escreve, aoFechar }) {
  const ed = { on: false, sel: null, ok: false }, pend = new Map(), voltas = []; let aba = 'moveis', sig = '', arrasta = null, avisoT = 0, demo = null, serve = new Map(), serveK = ''
  const E = () => estado(), tam = () => E().tem.espaco || 0
  // a planta já com o que acabou de ser mudado aqui e ainda não voltou de quem conduz a sala
  const mov = () => E().mov.map((m) => { const p = pend.get(m[0]); return p ? [m[0], m[1], p.x, p.z, p.r] : m })
  const avisar = (s, cls = '', ms = 0) => { escreve($('aviso'), s); $('aviso').className = cls; avisoT = ms ? performance.now() + ms : 0 }
  const dizer = () => { const s = ed.sel; avisar(!s ? $t('Segure uma coisa da loja e arraste. Soltou, está salvo.') : s.id ? $t`${COISAS[s.k].nome}: arraste, gire ou toque fora pra terminar` : E().din < COISAS[s.k].preco ? $t`Faltam ${'¤' + (COISAS[s.k].preco - E().din)}` : $t('Arraste até o lugar e confirme')) }

  /* ---------- onde cabe ---------- */
  function cabeAqui(s, x, z, r) {
    const base = mov().filter((m) => m[0] !== s.id), k = [s.id || s.k, JSON.stringify(base), tam()].join('|'); if (k !== serveK) { serveK = k; serve = new Map() }
    const c = x + ',' + z + ',' + r; if (serve.has(c)) return serve.get(c); const q = chaoDe(s.k, x, z, r), plano = !!COISAS[s.k].plano
    const bate = base.some(([, k2, a, b, r2]) => { if (!!COISAS[k2].plano !== plano) return false; const o = chaoDe(k2, a, b, r2); return q[0] < o[2] - 0.01 && o[0] < q[2] - 0.01 && q[1] < o[3] - 0.01 && o[1] < q[3] - 0.01 })
    const v = !bate && !criarPlanta([...base, [s.id || -1, s.k, x, z, r]], tam()).problema(); serve.set(c, v); return v
  }
  // o lugar livre mais perto de (x, z), até onde o dedo ainda parece estar em cima
  function perto(s, x, z, r, alcance) {
    const [L, D] = TAMANHOS[tam()], [w, d] = lados(s.k, r), l = []; for (let a = w / 2; a <= L - w / 2 + 0.01; a += 0.5) for (let b = d / 2; b <= D - d / 2 + 0.01; b += 0.5) { const q = Math.hypot(a - x, b - z); if (q <= alcance) l.push([a, b, q]) }
    l.sort((a, b) => a[2] - b[2]); for (const [a, b] of l) if (cabeAqui(s, a, b, r)) return [a, b]; return null
  }
  function mostrar(alto = 0) { const s = ed.sel; if (s) cen.segurar(s, ed.ok, alto); else cen.segurar(null) }
  function botoes() {
    const s = ed.sel; $('mao').hidden = !s; if (!s) return; const d = COISAS[s.k]; $('b-larga').hidden = !!s.id; $('b-por').hidden = !!s.id; $('b-vender').hidden = !s.id || !d.charme
    if (s.id && d.charme) escreve($('b-vender'), $t`Vender ${'¤' + Math.round(d.preco / 2)}`); if (!s.id) { escreve($('b-por'), $t`Comprar ${'¤' + d.preco}`); $('b-por').disabled = !ed.ok || d.preco > E().din }
  }
  function soltarSel() { ed.sel = null; arrasta = null; document.body.classList.remove('arrastando'); mostrar(); botoes(); dizer() }
  function guardar(s, desfaz) {
    const de = mov().find((m) => m[0] === s.id); if (!de || (de[2] === s.x && de[3] === s.z && de[4] === s.r)) return false
    if (!desfaz) { voltas.push([s.id, de[2], de[3], de[4]]); if (voltas.length > 20) voltas.shift() } $('b-volta').hidden = !voltas.length
    pend.set(s.id, { x: s.x, z: s.z, r: s.r, t: performance.now() }); agir({ a: 'mover', id: s.id, x: s.x, z: s.z, r: s.r }); return true
  }
  function pegar(id) { const m = mov().find((q) => q[0] === id); if (!m) return; ed.sel = { id, k: m[1], x: m[2], z: m[3], r: m[4] }; ed.ok = true; Som.efeito('pega'); botoes(); dizer() }
  function novo(k) {
    soltarSel(); const s = { k }, [L, D] = TAMANHOS[tam()], meio = COISAS[k].charme && !COISAS[k].uma; let p = null, r = 0; for (r of [0, 1, 3, 2]) if ((p = perto(s, meio ? L / 2 : L / 2, meio ? D / 2 : 0, r, 99))) break
    if (!p) { avisar($t('Não cabe em lugar nenhum. Junte as coisas ou aumente a loja.'), 'ruim', 3600); Som.efeito('cheio'); return } ed.sel = { k, x: p[0], z: p[1], r }; ed.ok = true; Som.efeito('toque'); mostrar(); botoes(); dizer()
  }
  $('b-gira').onclick = () => {
    const s = ed.sel; if (!s) return; for (let i = 1; i < 4; i++) { const r = (s.r + i) % 4, [x, z] = encaixar(s.k, s.x, s.z, r, tam()), p = perto(s, x, z, r, 2.2); if (p) { Object.assign(s, { x: p[0], z: p[1], r }); ed.ok = true; mostrar(); Som.efeito('larga'); if (s.id) { guardar(s); avisar($t('Salvo'), 'bom', 1300) } return } }
    avisar($t('Sem espaço pra girar aqui'), 'ruim', 2200); Som.efeito('cheio')
  }
  $('b-por').onclick = () => { const s = ed.sel; if (!s || !ed.ok) return; agir({ a: 'por', k: s.k, x: s.x, z: s.z, r: s.r }); soltarSel(); avisar($t`${COISAS[s.k].nome} na loja!`, 'bom', 1800) }
  $('b-larga').onclick = () => { Som.efeito('toque'); soltarSel() }
  $('b-vender').onclick = () => { const s = ed.sel; if (!s?.id) return; agir({ a: 'vender', id: s.id }); for (let i = voltas.length - 1; i >= 0; i--) if (voltas[i][0] === s.id) voltas.splice(i, 1); $('b-volta').hidden = !voltas.length; soltarSel(); avisar($t('Vendido'), 'bom', 1300) }
  $('b-volta').onclick = () => { const v = voltas.pop(); $('b-volta').hidden = !voltas.length; if (!v) return; soltarSel(); const m = mov().find((q) => q[0] === v[0]); if (!m) return; const s = { id: v[0], k: m[1], x: v[1], z: v[2], r: v[3] }; if (!cabeAqui(s, s.x, s.z, s.r)) { avisar($t('Já tem outra coisa nesse lugar'), 'ruim', 2200); return } guardar(s, true); cen.conferir(mov()); Som.efeito('larga'); avisar($t('Voltou pro lugar de antes'), 'bom', 1500) }

  /* ---------- gaveta ---------- */
  const cartao = (nome, desc, preco, img, clique, extra = '') => { const b = document.createElement('button'), t = document.createElement('b'), d = document.createElement('small'), falta = preco > E().din; const et = document.createElement('div'); et.className = 'etiqueta'; b.className = 'vaga ' + extra; escreve(t, nome); escreve(d, desc); if (img) { const i = new Image(); i.src = img; i.alt = ''; b.append(i) } et.append(t, d); b.append(et); if (preco) { const p = document.createElement('span'); escreve(p, '¤' + preco); p.className = falta ? 'nao' : ''; et.append(p) } b.onclick = () => { Som.ligar(); clique() }; return b }
  const FOTO = {}; const foto = (k) => (FOTO[k] ||= cen.retratos[k].toDataURL())
  function listar() {
    if (!E()) return; for (const [id, p] of pend) { const m = E().mov.find((q) => q[0] === id); if (!m || (m[2] === p.x && m[3] === p.z && m[4] === p.r)) pend.delete(id); else if (performance.now() - p.t > 9000) { pend.delete(id); cen.conferir(E().mov); if (ed.on) avisar($t('Não deu pra salvar. Tente de novo.'), 'ruim', 2600) } }
    if (!ed.on) return; const e = E(), s = [aba, e.din, e.dia, JSON.stringify(e.tem), e.mov.map((m) => m[1]).join(), e.par, e.pis, e.cors].join('|'); if (s === sig) return; const troca = !sig.startsWith(aba + '|'); sig = s; if (ed.sel?.id && !e.mov.some((m) => m[0] === ed.sel.id)) soltarSel(); botoes()
    escreve($('a-cofre'), '¤' + e.din); $('a-charme').textContent = $t`Charme ${charmeDe(e.mov, e.tem)}`; const l = $('pecas'), rol = l.scrollLeft; l.textContent = ''; for (const b of document.querySelectorAll('#abas button')) b.setAttribute('aria-pressed', b.dataset.a === aba)
    const cedo = (dia) => dia > e.dia, tem = (k) => e.mov.some((m) => m[1] === k)
    if (aba === 'moveis' || aba === 'enfeites') for (const k of Object.keys(COISAS).filter((k) => COISAS[k].preco && ENFEITES.includes(k) === (aba === 'enfeites')).sort((a, b) => (aba === 'moveis' ? tem(a) - tem(b) : 0) || COISAS[a].preco - COISAS[b].preco)) { const d = COISAS[k], ja = aba === 'moveis' && tem(k), c = cedo(d.dia || 1); const b = cartao(d.nome, ja ? $t('Já está na loja') : c ? $t`Chega no dia ${d.dia}` : aba === 'enfeites' ? $t`Charme +${d.charme}` : d.desc, ja ? 0 : d.preco, foto(k), () => novo(k), ja || c ? 'fora' : ''); b.disabled = ja || c; l.append(b) }
    if (aba === 'cores') for (const [t, C, v] of [[0, PAREDES, TINTA_PRECO], [1, PISOS, PISO_PRECO]]) C.forEach(([a, b2], i) => { const meu = e.cors[t] >> i & 1, usa = (t ? e.pis : e.par) === i, b = cartao(t ? $t('Piso') : $t('Parede'), usa ? $t('Em uso') : meu ? $t('Já é seu') : '', meu ? 0 : v, '', () => agir({ a: 'cor', t, i }), 'cor' + (usa ? ' usa' : '')), q = document.createElement('i'); q.style.background = t ? `conic-gradient(${a} 25%,${b2} 0 50%,${a} 0 75%,${b2} 0) 0 0/24px 24px` : `linear-gradient(${a} 62%,#fffaf0 0 67%,${b2} 0)`; b.prepend(q); b.disabled = !meu && v > e.din; l.append(b) })
    if (aba === 'extras') for (const k in MELHORIAS) { const m = MELHORIAS[k], n = e.tem[k] || 0, v = m.preco[n], c = cedo(m.dia), b = cartao(m.nome + (n && v ? ' ' + (n + 1) : ''), !v ? $t('Já é seu') : c ? $t`Chega no dia ${m.dia}` : m.desc, v || 0, foto(k), () => { soltarSel(); agir({ a: 'compra', k }) }, !v || c ? 'fora' : ''); b.disabled = !v || c || v > e.din; l.append(b) }
    l.scrollLeft = troca ? 0 : rol
  }
  $('abas').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; aba = b.dataset.a; Som.efeito('toque'); listar() }
  $('pecas').addEventListener('wheel', (e) => { if (!e.deltaX) { $('pecas').scrollLeft += e.deltaY; e.preventDefault() } }, { passive: false })
  // no tela deitada a gaveta fica do lado; em pé, embaixo
  const deitado = () => innerWidth > innerHeight, rodape = () => { const g = $('gaveta'), d = deitado(); cen.vao(innerHeight <= 480 ? 48 : 74, d ? g.offsetWidth + 10 : 10, d ? 12 : g.offsetHeight + 12, 10) }; addEventListener('resize', rodape)
  const visto = () => { try { return localStorage.recreioMiniboxArruma } catch { return 1 } }, fimDemo = () => { if (!demo) return; demo = null; $('dedo').hidden = true; try { localStorage.recreioMiniboxArruma = 1 } catch {} }

  const api = {
    ed, listar, get arrastando() { return !!arrasta },
    abrir(k) { if (E()?.fase === 'dia') return; ed.on = true; sig = ''; voltas.length = 0; $('b-volta').hidden = true; if (k) aba = MELHORIAS[k] ? 'extras' : ENFEITES.includes(k) ? 'enfeites' : 'moveis'; $('arruma').hidden = false; document.body.classList.add('arrumando'); listar(); soltarSel(); rodape(); cen.acenar(); if (COISAS[k]) novo(k); else if (!visto()) { const m = mov().find((q) => q[1] === 'e1') || mov()[1], p = m && perto({ id: m[0], k: m[1] }, m[2], m[3] + 3, m[4], 3); if (p) demo = { m, p, t0: performance.now() } } },
    fechar() { if (!ed.on) return; fimDemo(); soltarSel(); ed.on = false; $('arruma').hidden = true; document.body.classList.remove('arrumando'); rodape(); aoFechar() },
    baixo(x, y) {
      fimDemo(); const p = cen.chao(x, y); if (!p) return; const s = ed.sel
      if (s && !s.id) { const o = cen.apontar(x, y, [{ q: chaoDe(s.k, s.x, s.z, s.r), alt: COISAS[s.k].alt }]); arrasta = { dx: o.chao ? 0 : s.x - p[0], dz: o.chao ? 0 : s.z - p[1], de: [s.x, s.z], px: x, py: y, moveu: !!o.chao }; if (o.chao) api.move(x, y); return }
      const l = mov().map(([id, k, a, b, r]) => ({ id, q: chaoDe(k, a, b, r), alt: COISAS[k].alt })), id = cen.tocar(x, y) || cen.apontar(x, y, l)?.id; if (!id) return soltarSel(); if (s?.id !== id) { soltarSel(); pegar(id) }
      arrasta = { dx: ed.sel.x - p[0], dz: ed.sel.z - p[1], de: [ed.sel.x, ed.sel.z], px: x, py: y, moveu: false }; mostrar(0.12)
    },
    move(x, y) {
      const s = ed.sel, a = arrasta; if (!s || !a) return; if (!a.moveu && Math.hypot(x - a.px, y - a.py) < 7) return; a.moveu = true; document.body.classList.add('arrastando'); const p = cen.chao(x, y); if (!p) return
      const qx = p[0] + a.dx, qz = p[1] + a.dz, b = perto(s, qx, qz, s.r, 2.6), [nx, nz] = b || encaixar(s.k, qx, qz, s.r, tam()), era = ed.ok; ed.ok = !!b; if (nx !== s.x || nz !== s.z || era !== ed.ok) { s.x = nx; s.z = nz; Som.efeito('grade') } mostrar(0.32); if (!b) avisar($t('Aqui não cabe'), 'ruim'); else if (!era) dizer()
    },
    cima() {
      const s = ed.sel, a = arrasta; if (!a) return; arrasta = null; document.body.classList.remove('arrastando'); if (!s) return
      if (!ed.ok) { [s.x, s.z] = a.de; ed.ok = true; avisar($t('Não coube. Voltou pro lugar de antes.'), 'ruim', 2600); Som.efeito('cheio') } else if (a.moveu && s.id) { if (guardar(s)) avisar($t('Salvo'), 'bom', 1300) } else if (a.moveu) Som.efeito('larga'); mostrar(); botoes()
    },
    // todo quadro: os botões ficam colados na coisa escolhida
    quadro() {
      if (!ed.on) return; if (avisoT && performance.now() > avisoT) dizer(); const s = ed.sel
      if (s) { const m = $('mao'), [x, y] = cen.projetar(s.x, COISAS[s.k].alt + 0.35, s.z), w = m.offsetWidth, h = m.offsetHeight, dt = deitado(), g = $('gaveta'), teto = dt ? 46 : 62, dir = innerWidth - w - 8 - (dt ? g.offsetWidth : 0), chao = innerHeight - (dt ? 0 : g.offsetHeight) - h - 6; m.style.transform = `translate(${Math.max(8, Math.min(dir, x - w / 2)).toFixed(0)}px,${Math.max(teto, Math.min(chao, y - h)).toFixed(0)}px)` }
      if (demo) { const u = ((performance.now() - demo.t0) / 2600) % 1, k = u < 0.2 ? 0 : u > 0.75 ? 1 : (u - 0.2) / 0.55, e = k * k * (3 - 2 * k), [, , ax, az] = demo.m, [bx, bz] = demo.p, [x, y] = cen.projetar(ax + (bx - ax) * e, 0.9, az + (bz - az) * e); $('dedo').hidden = false; $('dedo').style.transform = `translate(${x}px,${y}px) scale(${u < 0.1 || u > 0.88 ? 1.12 : 0.94})`; $('dedo').style.opacity = u > 0.94 ? 0 : 1; cen.levar(demo.m[0], ax + (bx - ax) * e, az + (bz - az) * e, u > 0.12 && u < 0.86 ? 0.25 : 0) } else if (api.demoAntes) cen.conferir(mov(), true); api.demoAntes = !!demo
    },
  }
  $('a-pronto').onclick = () => { Som.efeito('toque'); api.fechar() }
  return api
}
