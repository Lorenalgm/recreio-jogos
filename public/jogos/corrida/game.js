import { rendererForGame } from './render.js'
import { cars, paints, createPrediction, seguir, drive, L, M, grid, limite, percursos } from './course.js'
import { Tomada, COM_GENTE, NOME, COR, avisar, aoVirar } from './sala.js'
const guardar = (v) => { try { v === undefined || localStorage.setItem('corrida-graficos', v); return localStorage.getItem('corrida-graficos') } catch { return null } }
const $ = (id) => document.getElementById(id),
  ui = $('ui'),
  net = $('net')
const ranking = (a, b) => b.d - a.d || a.f - b.f || a.id - b.id
const clock = (ms) =>
  Math.floor(ms / 60000) +
  ':' +
  (Math.floor(ms / 1000) % 60).toString().padStart(2, '0') +
  '.' +
  Math.floor((ms % 1000) / 100)
const tracado = (q) => {
  const xs = q.pontos.map((p) => -p[0]),
    zs = q.pontos.map((p) => -p[2]),
    k = 88 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)),
    cx = (Math.max(...xs) + Math.min(...xs)) / 2,
    cz = (Math.max(...zs) + Math.min(...zs)) / 2,
    p = xs.map((x, i) => [(x - cx) * k, (zs[i] - cz) * k]),
    n = p.length,
    f = (v) => v.map((a) => a.toFixed(1)).join(' ')
  let d = 'M' + f(p[0])
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]]
    d += 'C' + f([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c])
  }
  return d + 'Z'
}
export async function start() {
  const world = await rendererForGame()
  const prediction = createPrediction(),
    outros = seguir()
  let mapa = 0
  $('quality').hidden = false
  $('quality').value = guardar() || 'auto'
  $('quality').onchange = () => {
    world.quality($('quality').value)
    guardar($('quality').value)
    $('quality').blur()
  }
  world.quality($('quality').value)
  let choice = 0,
    paint = Math.max(0, paints.findIndex((p) => p[1] === COR)),
    avisei = false,
    ws,
    id,
    state,
    prior,
    received = 0,
    screen = '',
    keys = 0,
    teclado = 0,
    meu = null, // o meu carro nesta prova
    quando = 0,
    antes = false,
    tempo = 0,
    join,
    lag = 0,
    lastState = 0
  let pisou = null // quando apertou o acelerador, pra largada com turbo
  const dedos = new Map() // cada dedo na tela e o botão em que ele está
  const chegadas = new Map() // quem já cruzou a linha segue andando um pouco
  let lastHUD = 0,
    retryStart = 0,
    retries = 0,
    stopped = false,
    watchId,
    locked = false,
    phase = 'garage',
    joined = false
  const send = (data) => {
    if (ws?.readyState === 1) ws.send(JSON.stringify(data))
  }
  const garage = () => {
    ui.innerHTML =
      $t('<section class="card"><h1>Corrida</h1><p>Escolha o carro e a cor.</p><div class="picker"><button id="prev" aria-label="Carro anterior">‹</button><div><strong id="car"></strong><div id="info" class="muted"></div></div><button id="next" aria-label="Próximo carro">›</button></div><div class="line"><small>Pintura</small><b id="brand"></b></div><div class="swatches" id="colors"></div><form id="join">') +
      (NOME ? '' : $t('<input required maxlength="16" id="nick" autocomplete="nickname" placeholder="Seu apelido" aria-label="Apelido">')) +
      $t('<button class="primary" id="enter">Ir pro grid</button></form><p class="muted" id="hint">Até 12 pilotos. Se a prova já começou, você larga atrás do último.</p></section>')
    function choose(change = 0) {
      choice = (choice + change + 3) % 3
      $('car').textContent = cars[choice].name
      $('info').textContent = cars[choice].info
      $('brand').textContent = paints[paint][0]
      Array.from($('colors').children).forEach((b, i) => b.setAttribute('aria-pressed', i === paint))
    }
    paints.forEach(([name, c], i) => {
      const b = document.createElement('button')
      b.title = name
      b.setAttribute('aria-label', name)
      b.style.background = c
      b.onclick = () => {
        paint = i
        choose()
      }
      $('colors').append(b)
    })
    $('prev').onclick = () => choose(-1)
    $('next').onclick = () => choose(1)
    choose()
    $('join').onsubmit = (e) => {
      e.preventDefault()
      const name = NOME || $('nick').value.trim()
      if (locked || !name) return
      locked = true
      $('enter').disabled = true
      $('enter').textContent = $t('Conectando…')
      join = { entrar: 1, name, paint, car: choice }
      connect()
    }
  }
  function fail(reason) {
    stopped = true
    net.textContent = ''
    $('tags').hidden = true
    ui.innerHTML =
      $t('<section class="card"><h2>Sala indisponível</h2><p id="reason"></p><button id="again" class="primary">Tentar de novo</button></section>')
    $('reason').textContent = reason
    $('again').onclick = () => {
      location.reload()
    }
  }
  function connect() {
    if (stopped) return
    const socket = new Tomada()
    ws = socket
    lastState = performance.now()
    joined = false
    socket.onopen = () => {
      send(join)
    }
    socket.onmessage = (e) => {
      if (socket !== ws) return
      const m = JSON.parse(e.data)
      lastState = performance.now()
      if (m.pong) {
        lag = Math.min(1000, Math.max(0, performance.now() - m.pong))
        prediction.ping(lag)
        return
      }
      if (m.id != null) {
        prediction.reset()
        id = m.id
        if (state) state.seq = -1
        joined = true
        retries = retryStart = 0
        net.textContent = ''
        send({ ping: performance.now() })
        return
      }
      if (!m.ps || (state && Number.isFinite(m.seq) && state.seq >= m.seq) || !m.ps.some((p) => p.id === id))
        return
      prior = state
      state = m
      received = performance.now()
      if (percursos[m.mapa] && m.mapa !== mapa) {
        mapa = m.mapa
        world.mapa(mapa)
        outros.limpar()
      }
      if (m.t !== null && !m.end) {
        prediction.packet(received, m.t)
        for (const p of m.ps) if (p.id !== id) outros.chegou(p, received)
      } else {
        prediction.reset()
        outros.limpar()
        chegadas.clear()
      }
      if (m.t === null || m.end || (prior && m.t < prior.t - 2000)) meu = null
      if (
        m.t === null ||
        m.end ||
        phase !== 'race' ||
        m.t < 1000 ||
        received - lastHUD >= 100 ||
        prior?.host !== m.host
      ) {
        lastHUD = received
        renderUI()
      }
    }
    socket.onclose = (e) => {
      if (socket !== ws || stopped) return
      joined = false
      soltarTudo()
      if (e.code === 4001) return fail($t('O grid está cheio.'))
      if (e.code === 4002) return fail($t('Confira seu nome e seu carro.'))
      retryStart ||= Date.now()
      if (Date.now() - retryStart > 45000)
        return fail($t('Não conseguimos recuperar a conexão. Volte pro pátio e entre de novo.'))
      net.textContent = $t('Reconectando…')
      setTimeout(connect, Math.min(4000, 400 * 2 ** retries++))
    }
  }
  function list(ps, result) {
    const node = $('list')
    const sig = JSON.stringify(ps.map((p) => [p.id, p.name, p.online, p.watch, p.car, p.paint, p.f, p.out, p.id === state.host]))
    if (node.dataset.sig === sig) return
    node.dataset.sig = sig
    node.replaceChildren()
    for (const [i, p] of ps.entries()) {
      const row = document.createElement('div'),
        dot = document.createElement('i'),
        title = document.createElement('span'),
        right = document.createElement('b')
      row.className = 'row'
      dot.className = 'dot'
      dot.style.background = paints[p.paint][1]
      title.textContent = (result ? $ord(i + 1) + '  ' : '') + (p.id === id ? $t`${p.name} · você` : p.name)
      right.textContent = result
        ? p.f
          ? clock(p.f) + ' · ' + p.n + ' ★'
          : p.out
            ? $t('Desconectou')
            : $t('Tempo esgotado')
        : !p.online
          ? $t('Reconectando')
          : p.watch
            ? $t('Assistindo')
            : p.id === state.host
              ? $t('Dá a largada')
              : cars[p.car].name
      row.append(dot, title, right)
      node.append(row)
    }
  }
  function renderUI() {
    const { ps, t, end, host, laps } = state,
      admin = id === host,
      me = ps.find((p) => p.id === id)
    const drivers = ps.filter((p) => !p.watch).sort(ranking)
    phase = end ? 'result' : t === null ? 'lobby' : 'race'
    const next = phase + '-' + admin + '-' + me.watch
    if (next !== screen) {
      // virar anfitriã no meio da prova não pode soltar o acelerador
      if (phase !== 'race' || !screen.startsWith('race')) soltarTudo()
      screen = next
      if (phase !== 'race') {
        ui.innerHTML = end
          ? $t('<section class="card"><h2>Bandeirada!</h2><div id="list"></div><p id="summary" class="muted"></p><p class="muted" id="fora"></p><button class="primary" id="go">Correr de novo</button></section>')
          : '<section class="card espera"><div id="aviso" class="' + (admin ? 'pode' : '') + $t('"><i></i><b></b><span></span></div><div id="mapas"></div><div id="laps"><b>Voltas</b></div><div id="list"></div>') +
            (admin ? $t('<button class="primary" id="go">Dar a largada</button>') : '') +
            $t('<p class="muted dica">Segure a curva até as faíscas ficarem laranja e solte: sai com turbo. Atrás de outro carro, o vácuo te puxa.</p></section>')
        if ($('go')) $('go').onclick = () => send(end ? { reset: true } : { start: true })
        if (!end) {
          for (let i = 1; i <= 5; i++) {
            const b = document.createElement('button')
            b.textContent = i
            b.disabled = !admin
            b.onclick = () => send({ laps: i })
            $('laps').append(b)
          }
          percursos.forEach((q, i) => {
            const b = document.createElement('button')
            b.disabled = !admin
            b.innerHTML = '<svg viewBox="-52 -52 104 104" aria-hidden="true"><path d="' + tracado(q) + '"/></svg><b></b><small></small>'
            b.querySelector('b').textContent = q.nome
            b.querySelector('small').textContent = q.info
            b.onclick = () => send({ mapa: i })
            $('mapas').append(b)
          })
        }
      } else {
        ui.innerHTML =
          '<div class="hud"><small id="lap"></small><strong id="pos"></strong><div id="stats"></div><div id="place"></div></div><div class="hud right"><small id="time"></small><canvas id="mini" width="220" height="220"></canvas><div id="first"></div>' +
          (admin ? $t('<button id="stop">Reiniciar</button>') : '') +
          '</div><div id="farol" hidden><div><i></i><i></i><i></i></div><b></b><span></span></div><div class="center" id="count"></div>' +
          (me.watch
            ? $t('<div class="keybar"><button id="switch">Trocar câmera →</button></div>')
            : $t('<div class="keybar guia"><div><button data-k="1" aria-label="Virar pra esquerda"><svg viewBox="0 0 24 24"><path d="M17 3.5v17L4 12z"/></svg></button><button data-k="2" aria-label="Virar pra direita"><svg viewBox="0 0 24 24"><path d="M7 3.5v17L20 12z"/></svg></button></div><div><button data-k="8">Frear</button><button data-k="4">Acelerar</button></div></div>'))
        if (me.watch)
          $('switch').onclick = () => {
            watchId = drivers[(drivers.findIndex((q) => q.id === watchId) + 1) % drivers.length]?.id
          }
        if (admin)
          $('stop').onclick = () => {
            if ($('stop').dataset.certeza) return send({ reset: true })
            $('stop').dataset.certeza = 1
            $('stop').textContent = $t('Reiniciar pra todos?')
          }
        somar()
      }
    }
    if (end || t === null) {
      list(end ? drivers : ps, end)
      if (!end) avisei = false
      else if (!avisei && !me.watch) {
        avisei = true
        avisar({ tipo: 'recreio:resultado', lugar: me.f ? drivers.indexOf(me) + 1 : 0, texto: me.f ? $t`Cheguei em ${drivers.indexOf(me) + 1}º na Corrida, em ${clock(me.f)}` : $t('Não terminei a Corrida') })
      }
      if (!end) {
        for (const b of $('laps').querySelectorAll('button'))
          b.setAttribute('aria-pressed', String(+b.textContent === laps))
        Array.from($('mapas').children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === state.mapa)))
        const fora = state.fora || 0,
          prontos = ps.filter((p) => p.online && !p.watch).length,
          quem = ps.find((p) => p.id === host)?.name || $t('alguém'),
          falta = !fora ? '' : fora === 1 ? $t('1 pessoa ainda está escolhendo o carro.') : $t`${fora} pessoas ainda estão escolhendo o carro.`
        $('aviso').querySelector('b').textContent = admin ? $t('A largada é com você') : $t`Esperando ${quem} dar a largada`
        $('aviso').querySelector('span').textContent = admin
          ? falta || (prontos > 1 ? $t`Todo mundo no grid: ${prontos} pilotos.` : COM_GENTE ? $t('Por enquanto só você no grid.') : $t('Treino solo.'))
          : $t('A prova ainda não começou.') + ' ' + (falta || $t`${prontos} pilotos no grid.`)
      }
      else
        $('summary').textContent =
          (laps > 1 ? $t`${laps} voltas` : $t('1 volta')) + ' · ' + $t`${drivers.filter((p) => p.f).length} de ${drivers.length} concluíram`
      return
    }
    const p = me.watch ? drivers.find((q) => q.id === watchId) || drivers[0] : meu ? { ...me, d: meu.d, x: meu.x, v: meu.v, b: meu.b, hit: meu.hit, n: meu.n, vacuo: meu.vacuo, f: me.f || meu.f } : me
    if (!p) return
    if (me.watch) watchId = p.id
    $('lap').textContent = $t`Volta ${Math.min(laps, Math.max(1, 1 + Math.floor(p.d / L)))} de ${laps}`
    $('pos').textContent = $t`${drivers.findIndex((q) => q.id === p.id) + 1}º de ${drivers.length}`
    $('place').textContent = me.watch ? $t`Assistindo ${p.name}. Você corre na próxima` : ''
    $('stats').textContent = p.hit
      ? $t('Bateu!')
      : p.n + ' ★　' + (p.b ? $t('Turbo!') : p.vacuo ? $t('No vácuo') : Math.round(p.v * 3.6) + ' km/h')
    const resta = limite(laps) - t
    $('time').textContent = resta < 20000 && !p.f ? $t`Acaba em ${Math.max(0, Math.ceil(resta / 1000))} s` : clock(Math.max(0, p.f || t))
    $('first').textContent = $ord(1) + ' ' + drivers[0].name
    const farol = $('farol')
    farol.hidden = t >= 0
    if (t < 0) {
      const n = Math.min(3, Math.ceil(-t / 1000))
      Array.from(farol.querySelectorAll('i')).forEach((x, i) => (x.className = -t <= (3 - i) * 1000 ? 'on' : ''))
      farol.querySelector('b').textContent = -t > 3000 ? $t('Preparar') : n
      farol.querySelector('span').textContent = me.watch ? '' : $t('Acelere quando aparecer o 1 e saia com turbo')
    }
    $('count').textContent = t >= 0 && t < 900 ? $t('VAI!') : p.f ? $t('Chegou!') : ''
  }
  // desenho do percurso visto de cima, com um ponto por carro
  let fundoMini = null,
    ultimoMini = 0
  function miniMapa(ps, now) {
    const c = $('mini')
    if (!c || now - ultimoMini < 66) return
    ultimoMini = now
    const g = c.getContext('2d')
    if (fundoMini?.mapa !== mapa) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9
      for (const p of M.nodes) (x0 = Math.min(x0, -p.x)), (x1 = Math.max(x1, -p.x)), (z0 = Math.min(z0, -p.z)), (z1 = Math.max(z1, -p.z))
      const k = 184 / Math.max(x1 - x0, z1 - z0)
      fundoMini = { mapa, em: (p) => [110 + (-p.x - (x0 + x1) / 2) * k, 110 + (-p.z - (z0 + z1) / 2) * k] }
      const o = (fundoMini.tela = document.createElement('canvas'))
      o.width = o.height = 220
      const f = o.getContext('2d')
      f.lineJoin = 'round'
      for (const [cor, w] of [['#0b1c30', 17], ['#ffffff', 9]]) {
        f.strokeStyle = cor
        f.lineWidth = w
        f.beginPath()
        for (let s = 0; s < L; s += 8) f.lineTo(...fundoMini.em(M.nodes[s]))
        f.closePath()
        f.stroke()
      }
      f.fillStyle = '#ef4b3a'
      const [x, y] = fundoMini.em(M.nodes[0])
      f.fillRect(x - 9, y - 3, 18, 6)
    }
    g.clearRect(0, 0, 220, 220)
    g.drawImage(fundoMini.tela, 0, 0)
    for (const p of [...ps].sort((a, b) => (a.id === id) - (b.id === id))) {
      const [x, y] = fundoMini.em(M.nodes[((Math.floor(p.d) % L) + L) % L])
      g.beginPath()
      g.arc(x, y, p.id === id ? 13 : 9, 0, 7)
      g.fillStyle = paints[p.paint][1]
      g.fill()
      g.lineWidth = p.id === id ? 5 : 3
      g.strokeStyle = '#0b1c30'
      g.stroke()
    }
  }
  // O meu carro é simulado aqui, a cada quadro, sem esperar a rede. Os outros só recebem onde ele está.
  function dirigir(p, now, rivais) {
    if (!meu) {
      if (p.f || p.out) return p
      meu = { ...p, vh: 0 }
      quando = now
      tempo = state.t
    }
    const dt = Math.min(250, Math.max(0, now - quando))
    quando = now
    tempo = prediction.clock(now) ?? tempo + dt
    meu.k = keys
    if (tempo <= 0) antes = true
    else if (antes) {
      antes = false
      if (keys & 4 && pisou > -1050) meu.b = 1.2 // largou no tempo certo
    }
    meu.vacuo = meu.v > 24 && rivais.some((q) => q.d - meu.d > 3.5 && q.d - meu.d < 17 && Math.abs(q.x - meu.x) < 1.7 && !q.f)
    if (tempo > 0)
      for (let falta = Math.min(dt, tempo); falta > 0 && !meu.f; falta -= 25) {
        drive(meu, Math.min(falta, 25) / 1000, state.laps, tempo - falta)
        if (meu.d >= L * state.laps) meu.f = Math.max(1, Math.round(tempo - falta))
      }
    return { ...p, d: meu.d, x: meu.x, v: meu.v, dx: meu.dx, b: meu.b, hit: meu.hit, h: meu.h, c: meu.c, vacuo: meu.vacuo, n: meu.n, f: p.f || meu.f }
  }
  setInterval(() => {
    if (!joined || phase !== 'race' || !meu || !(tempo > 0)) return
    const a = (v) => +v.toFixed(2)
    send({ eu: { d: a(meu.d), x: a(meu.x), v: a(meu.v), dx: a(meu.dx), b: a(meu.b), hit: a(meu.hit), h: a(meu.h), c: a(meu.c), n: meu.n, f: meu.f, s: Math.round(quando) } })
  }, 50)
  // o que está apertado é a soma do teclado com os dedos na tela
  function somar() {
    let agora = teclado
    for (const bit of dedos.values()) agora |= bit
    if (agora & 4 && !(keys & 4)) pisou = tempo
    keys = agora
    for (const b of document.querySelectorAll('[data-k]')) b.classList.toggle('held', !!(keys & b.dataset.k))
  }
  function soltarTudo() {
    teclado = 0
    dedos.clear()
    somar()
  }
  // Os toques são ouvidos na página, não em cada botão: assim nada fica preso quando os botões são
  // redesenhados, e dá pra escorregar o dedo de uma seta pra outra sem levantar.
  const botaoEm = (e) => {
    let perto = 0,
      dist = 30 // folga em volta do botão, em pixels
    for (const b of document.querySelectorAll('[data-k]')) {
      const r = b.getBoundingClientRect(),
        d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) - r.width / 2
      if (d < dist) (dist = d), (perto = +b.dataset.k)
    }
    return perto
  }
  const livre = (e) => phase === 'race' && !e.target.closest?.('button:not([data-k]), select, input')
  addEventListener('pointerdown', (e) => {
    if (!livre(e) || e.button > 0) return
    const bit = botaoEm(e)
    if (!bit) return
    dedos.set(e.pointerId, bit)
    somar()
  })
  addEventListener('pointermove', (e) => {
    if (!dedos.has(e.pointerId)) return
    // saiu um pouco do botão: continua valendo o último
    const bit = botaoEm(e)
    if (!bit || bit === dedos.get(e.pointerId)) return
    dedos.set(e.pointerId, bit)
    somar()
  })
  for (const n of ['pointerup', 'pointercancel'])
    addEventListener(n, (e) => {
      if (dedos.delete(e.pointerId)) somar()
    })
  // sem isto o navegador do celular entende o dedo parado como "copiar texto" e corta o toque
  for (const n of ['touchstart', 'touchmove'])
    addEventListener(n, (e) => { if (livre(e) && e.cancelable) e.preventDefault() }, { passive: false })
  for (const n of ['touchend', 'touchcancel'])
    addEventListener(n, (e) => { if (!e.touches.length && dedos.size) { dedos.clear(); somar() } })
  for (const n of ['contextmenu', 'selectstart', 'dragstart'])
    addEventListener(n, (e) => { if (e.target.tagName !== 'INPUT') e.preventDefault() })
  function keyboard(e) {
    if (e.target.tagName === 'SELECT') return
    const b = { ArrowLeft: 1, ArrowRight: 2, ArrowUp: 4, ArrowDown: 8, KeyA: 1, KeyD: 2, KeyW: 4, KeyS: 8 }[
      e.code
    ]
    if (b && phase === 'race' && !e.repeat) {
      e.preventDefault()
      teclado = e.type === 'keydown' ? teclado | b : teclado & ~b
      somar()
    }
  }
  onkeydown = onkeyup = keyboard
  onblur = soltarTudo
  aoVirar(soltarTudo)
  document.addEventListener('visibilitychange', () => document.hidden && soltarTudo())
  setInterval(() => {
    if (ws && performance.now() - lastState > 6000 && ws.readyState < 2) ws.close()
  }, 300)
  setInterval(() => {
    if (joined) {
      send({ ping: performance.now() })
      net.textContent = lag > 260 ? $t`Conexão lenta · ${Math.round(lag)} ms` : ''
    }
  }, 2500)
  let lastLobbyFrame = 0
  function draw(now) {
    if (stopped) return
    if (document.hidden || ((phase === 'garage' || phase === 'lobby') && now - lastLobbyFrame < 32)) {
      requestAnimationFrame(draw)
      return
    }
    lastLobbyFrame = now
    let ps = [{ ...grid(0), id: 0, name: '', car: choice, paint }],
      focus = 0
    if (state) {
      focus = state.ps.find((p) => p.id === id)?.watch ? watchId : id
      const corre = phase === 'race'
      // primeiro os outros, pra saber se tem alguém na frente fazendo vácuo
      const vistos = new Map()
      if (corre) for (const p of state.ps) if (p.id !== id && !p.watch) vistos.set(p.id, outros.ver(p, now))
      ps = state.ps
        .filter((p) => !p.watch)
        .sort(ranking)
        .map((p) => {
          const q = !corre ? p : p.id === id ? dirigir(p, now, [...vistos.values()]) : vistos.get(p.id)
          if (!corre || !q.f) return q
          // cruzou a linha: vai parando mais à frente em vez de estancar em cima dela
          if (!chegadas.has(p.id)) chegadas.set(p.id, now)
          const desde = now - chegadas.get(p.id)
          return { ...q, h: 0, b: 0, c: 0, hit: 0, desde, d: L * state.laps + (16 + ((p.id * 7) % 4) * 6) * (1 - Math.exp(-desde / 900)) }
        })
      if (corre) miniMapa(ps, now)
    }
    const eu = ps.find((p) => p.id === focus)
    world.render(now, {
      ps,
      focus,
      phase,
      network: joined ? prediction.metrics() : null,
      t: phase === 'race' ? (prediction.clock(now) ?? state.t) : null,
      desde: eu?.desde,
      laps: state?.laps || 2,
    })
    requestAnimationFrame(draw)
  }
  garage()
  requestAnimationFrame(draw)
}
