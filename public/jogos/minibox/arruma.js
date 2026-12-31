// Arrumar a loja: comprar, escolher onde pôr, arrastar, girar, vender e pintar. Só com a loja fechada.
import { COISAS, MELHORIAS, PAREDES, PISOS, TINTA_PRECO, PISO_PRECO, ENFEITES, encaixar, chaoDe, criarPlanta, charmeDe } from './loja.js'
import * as Som from './som.js'
export function criarArruma({ $, cen, agir, estado, escreve, aoFechar }) {
  const ed = { on: false, sel: null, ok: false }; let aba = 'moveis', sig = '', arrasta = null
  const rodape = () => cen.rodape(ed.on ? $('arruma').offsetHeight : 0)
  const E = () => estado(), tam = () => E().tem.espaco || 0
  const testar = () => { const s = ed.sel; if (!s) return; const mov = s.id ? E().mov.map((m) => m[0] === s.id ? [m[0], m[1], s.x, s.z, s.r] : m) : [...E().mov, [-1, s.k, s.x, s.z, s.r]], p = criarPlanta(mov, tam()).problema(), v = s.id ? 0 : COISAS[s.k].preco; ed.ok = !p && v <= E().din; s.aviso = p || (v > E().din ? $t`Faltam ${'¤' + (v - E().din)}` : ''); cen.segurar(s, ed.ok); barra() }
  function barra() {
    const s = ed.sel; document.body.classList.toggle('segurando', !!s); rodape(); $('mao').hidden = !s; $('dica-arruma').hidden = !!s; if (!s) return; const d = COISAS[s.k]
    escreve($('mao-nome'), d.nome); escreve($('mao-aviso'), s.aviso || (s.id ? $t('Arraste pra mudar de lugar') : $t('Arraste até o lugar certo'))); $('mao-aviso').className = s.aviso ? 'ruim' : ''
    $('b-por').hidden = !!s.id; $('b-por').disabled = !ed.ok; if (!s.id) escreve($('b-por'), $t`Pôr aqui, ${'¤' + d.preco}`); $('b-vender').hidden = !s.id || !d.charme; if (s.id && d.charme) escreve($('b-vender'), $t`Vender, ${'¤' + Math.round(d.preco / 2)}`); $('b-larga').textContent = s.id ? $t('Pronto') : $t('Cancelar')
  }
  function largar() { ed.sel = null; arrasta = null; cen.segurar(null); barra() }
  function pegar(id) { const m = E().mov.find((q) => q[0] === id); if (!m) return; ed.sel = { id, k: m[1], x: m[2], z: m[3], r: m[4] }; Som.efeito('pega'); testar() }
  // acha o primeiro lugar que serve, começando pelo meio
  function novo(k) {
    const P = criarPlanta(E().mov, tam()), l = []; for (const r of [0, 1, 2, 3]) for (let z = 0; z < P.D; z += 0.5) for (let x = 0; x < P.L; x += 0.5) l.push([...encaixar(k, x, z, r, tam()), r]); const parede = !COISAS[k].charme || COISAS[k].uma; l.sort((a, b) => a[2] * 9 + (parede ? a[1] : Math.hypot(a[0] - P.L / 2, a[1] - P.D / 2)) - b[2] * 9 - (parede ? b[1] : Math.hypot(b[0] - P.L / 2, b[1] - P.D / 2)))
    const bom = l.find(([x, z, r]) => { const q = chaoDe(k, x, z, r); if (P.itens.some((i) => !!i.def.plano === !!COISAS[k].plano && q[0] < i.q[2] - 0.01 && i.q[0] < q[2] - 0.01 && q[1] < i.q[3] - 0.01 && i.q[1] < q[3] - 0.01)) return false; return !criarPlanta([...E().mov, [-1, k, x, z, r]], tam()).problema() }) || [...encaixar(k, P.L / 2, P.D / 2, 0, tam()), 0]
    largar(); ed.sel = { k, x: bom[0], z: bom[1], r: bom[2] }; Som.efeito('toque'); testar()
  }
  function confirmar() { const s = ed.sel; if (!s) return; if (!ed.ok) { Som.efeito('cheio'); return } if (s.id) { const m = E().mov.find((q) => q[0] === s.id); if (m && (m[2] !== s.x || m[3] !== s.z || m[4] !== s.r)) agir({ a: 'mover', id: s.id, x: s.x, z: s.z, r: s.r }) } else { agir({ a: 'por', k: s.k, x: s.x, z: s.z, r: s.r }); largar() } }
  $('b-gira').onclick = () => { const s = ed.sel; if (!s) return; s.r = (s.r + 1) % 4;[s.x, s.z] = encaixar(s.k, s.x, s.z, s.r, tam()); Som.efeito('toque'); testar(); if (s.id && ed.ok) confirmar() }
  $('b-por').onclick = confirmar; $('b-larga').onclick = () => { if (ed.sel?.id && ed.ok) confirmar(); largar() }; $('b-vender').onclick = () => { if (ed.sel?.id) agir({ a: 'vender', id: ed.sel.id }); largar() }

  const cartao = (nome, desc, preco, img, clique, extra = '') => { const b = document.createElement('button'), t = document.createElement('b'), d = document.createElement('small'), falta = preco > E().din; b.className = 'peca ' + extra; escreve(t, nome); escreve(d, desc); if (img) { const i = new Image(); i.src = img; i.alt = ''; b.append(i) } b.append(t, d); if (preco) { const p = document.createElement('span'); escreve(p, '¤' + preco); p.className = falta ? 'nao' : ''; b.append(p) } b.onclick = () => { Som.ligar(); clique() }; return b }
  const FOTO = {}; const foto = (k) => (FOTO[k] ||= cen.retratos[k].toDataURL())
  function listar() {
    if (!ed.on) return; const e = E(), s = [aba, e.din, e.dia, JSON.stringify(e.tem), JSON.stringify(e.mov), e.par, e.pis, e.cors].join('|'); if (s === sig) return; const troca = !sig.startsWith(aba + '|'); sig = s; if (ed.sel?.id && !e.mov.some((m) => m[0] === ed.sel.id)) largar()
    escreve($('a-cofre'), '¤' + e.din); $('a-charme').textContent = $t`Charme ${charmeDe(e.mov, e.tem)}`; const l = $('pecas'), rol = l.scrollLeft; l.textContent = ''; for (const b of document.querySelectorAll('#abas button')) b.setAttribute('aria-pressed', b.dataset.a === aba)
    const cedo = (dia) => dia > e.dia, tem = (k) => e.mov.some((m) => m[1] === k)
    if (aba === 'moveis' || aba === 'enfeites') for (const k of Object.keys(COISAS).filter((k) => COISAS[k].preco && ENFEITES.includes(k) === (aba === 'enfeites')).sort((a, b) => tem(a) - tem(b))) { const d = COISAS[k], ja = aba === 'moveis' && tem(k), c = cedo(d.dia || 1); const b = cartao(d.nome, ja ? $t('Já está na loja') : c ? $t`Chega no dia ${d.dia}` : aba === 'enfeites' ? $t`Charme +${d.charme}` : d.desc, ja ? 0 : d.preco, foto(k), () => novo(k), ja || c ? 'fora' : ''); b.disabled = ja || c; l.append(b) }
    if (aba === 'cores') for (const [t, C, v] of [[0, PAREDES, TINTA_PRECO], [1, PISOS, PISO_PRECO]]) C.forEach(([a, b2], i) => { const meu = e.cors[t] >> i & 1, usa = (t ? e.pis : e.par) === i, b = cartao(t ? $t('Piso') : $t('Parede'), usa ? $t('Em uso') : meu ? $t('Já é seu') : '', meu ? 0 : v, '', () => agir({ a: 'cor', t, i }), 'cor' + (usa ? ' usa' : '')), q = document.createElement('i'); q.style.background = t ? `conic-gradient(${a} 25%,${b2} 0 50%,${a} 0 75%,${b2} 0) 0 0/24px 24px` : `linear-gradient(${a} 66%,#fff 0 70%,${b2} 0)`; b.prepend(q); b.disabled = !meu && v > e.din; l.append(b) })
    if (aba === 'extras') for (const k in MELHORIAS) { const m = MELHORIAS[k], n = e.tem[k] || 0, v = m.preco[n], c = cedo(m.dia), b = cartao(m.nome + (n && v ? ' ' + (n + 1) : ''), !v ? $t('Já é seu') : c ? $t`Chega no dia ${m.dia}` : m.desc, v || 0, foto(k), () => { largar(); agir({ a: 'compra', k }) }, !v || c ? 'fora' : ''); b.disabled = !v || c || v > e.din; l.append(b) }
    l.scrollLeft = troca ? 0 : rol
  }
  $('abas').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; aba = b.dataset.a; Som.efeito('toque'); listar() }
  $('pecas').addEventListener('wheel', (e) => { if (!e.deltaX) { $('pecas').scrollLeft += e.deltaY; e.preventDefault() } }, { passive: false })
  addEventListener('resize', rodape)
  const api = {
    ed, listar, get arrastando() { return !!arrasta },
    abrir(k) { if (E()?.fase === 'dia') return; ed.on = true; sig = ''; if (k) aba = MELHORIAS[k] ? 'extras' : ENFEITES.includes(k) ? 'enfeites' : 'moveis'; $('arruma').hidden = false; document.body.classList.add('arrumando'); listar(); largar(); rodape(); if (COISAS[k]) novo(k) },
    fechar() { if (!ed.on) return; if (ed.sel?.id && ed.ok) confirmar(); largar(); ed.on = false; $('arruma').hidden = true; document.body.classList.remove('arrumando'); rodape(); aoFechar() },
    baixo(x, y) {
      const p = cen.chao(x, y); if (!p) return; const s = ed.sel; if (s) { const q = chaoDe(s.k, s.x, s.z, s.r), o = cen.apontar(x, y, [{ q, alt: COISAS[s.k].alt }]); if (!o.chao || !s.id) { if (o.chao) { [s.x, s.z] = encaixar(s.k, p[0], p[1], s.r, tam()); testar(); arrasta = [0, 0] } else arrasta = [s.x - p[0], s.z - p[1]]; return } if (ed.ok) confirmar(); largar() }
      const o = cen.apontar(x, y, E().mov.map(([id, k, a, b, r]) => ({ id, q: chaoDe(k, a, b, r), alt: COISAS[k].alt }))); if (o?.id) { pegar(o.id); arrasta = [ed.sel.x - p[0], ed.sel.z - p[1]] }
    },
    move(x, y) { const s = ed.sel, p = arrasta && s && cen.chao(x, y); if (!p) return; const [a, b] = encaixar(s.k, p[0] + arrasta[0], p[1] + arrasta[1], s.r, tam()); if (a !== s.x || b !== s.z) { s.x = a; s.z = b; Som.efeito('grade'); testar() } },
    cima() { if (arrasta && ed.sel?.id && ed.ok) confirmar(); arrasta = null },
  }
  $('a-pronto').onclick = () => { Som.efeito('toque'); api.fechar() }
  return api
}
