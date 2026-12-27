import { rendererForGame } from './render.js'
import { cars, paints, createPrediction, drive, L, grid } from './course.js'
import { Tomada, COM_GENTE, NOME, COR, avisar } from './sala.js'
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
export async function start() {
  const world = await rendererForGame()
  const prediction = createPrediction()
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
    meu = null, // o meu carro nesta prova
    quando = 0,
    tempo = 0,
    join,
    lag = 0,
    lastState = 0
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
      '<section class="card"><h1>Corrida</h1><p>Escolha o carro e a cor.</p><div class="picker"><button id="prev" aria-label="Carro anterior">‹</button><div><strong id="car"></strong><div id="info" class="muted"></div></div><button id="next" aria-label="Próximo carro">›</button></div><div class="line"><small>Pintura</small><b id="brand"></b></div><div class="swatches" id="colors"></div><form id="join">' +
      (NOME ? '' : '<input required maxlength="16" id="nick" autocomplete="nickname" placeholder="Seu apelido" aria-label="Apelido">') +
      '<button class="primary" id="enter">Ir pro grid</button></form><p class="muted" id="hint">Até 12 pilotos. Se a prova já começou, você larga atrás do último.</p></section>'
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
      $('enter').textContent = 'Conectando…'
      join = { entrar: 1, name, paint, car: choice }
      connect()
    }
  }
  function fail(reason) {
    stopped = true
    net.textContent = ''
    $('tags').hidden = true
    ui.innerHTML =
      '<section class="card"><h2>Sala indisponível</h2><p id="reason"></p><button id="again" class="primary">Tentar de novo</button></section>'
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
      if (m.t !== null && !m.end) prediction.packet(received, m.t, m.ps)
      else prediction.reset()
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
      keys = 0
      if (e.code === 4001) return fail('O grid está cheio.')
      if (e.code === 4002) return fail('Confira seu nome e seu carro.')
      retryStart ||= Date.now()
      if (Date.now() - retryStart > 45000)
        return fail('Não conseguimos recuperar a conexão. Volte pro pátio e entre de novo.')
      net.textContent = 'Reconectando…'
      setTimeout(connect, Math.min(4000, 400 * 2 ** retries++))
    }
  }
  function list(ps, result) {
    const node = $('list')
    const sig = JSON.stringify(ps.map((p) => [p.id, p.name, p.online, p.watch, p.car, p.paint, p.f, p.out]))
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
      title.textContent = (result ? i + 1 + 'º  ' : '') + p.name + (p.id === id ? ' · você' : '')
      right.textContent = result
        ? p.f
          ? clock(p.f) + ' · ' + p.n + ' ★'
          : p.out
            ? 'Desconectou'
            : 'Tempo esgotado'
        : !p.online
          ? 'Reconectando'
          : p.watch
            ? 'Assistindo'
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
      if (phase !== 'race' || !screen.startsWith('race')) {
        keys = 0
      }
      screen = next
      if (phase !== 'race') {
        ui.innerHTML =
          '<section class="card"><h2>' +
          (end ? 'Bandeirada!' : 'Grid de largada') +
          '</h2><div id="list"></div>' +
          (end
            ? '<p id="summary" class="muted"></p>'
            : '<div id="laps"><b>Voltas</b></div><p class="muted">↑ acelera · ↓ freia · ← → dirigem<br>Estrelas e setas dão turbo. Freie antes das curvas e desvie das barreiras.</p>') +
          '<p class="muted" id="fora"></p>' +
          (admin || end
            ? '<button class="primary" id="go">' + (end ? 'Correr de novo' : 'Dar a largada') + '</button>'
            : '<p class="muted" id="waiting">Aguardando a largada…</p>') +
          '</section>'
        if (admin || end) $('go').onclick = () => send(end ? { reset: true } : { start: true })
        if (!end) {
          for (let i = 1; i <= 5; i++) {
            const b = document.createElement('button')
            b.textContent = i
            b.disabled = !admin
            b.onclick = () => send({ laps: i })
            $('laps').append(b)
          }
        }
      } else {
        ui.innerHTML =
          '<div class="hud"><small id="lap"></small><strong id="pos"></strong><div id="stats"></div><progress id="track" max="1600"></progress><div id="place"></div></div><div class="hud right"><small id="time"></small><div id="first"></div>' +
          (admin ? '<button id="stop">Reiniciar</button>' : '') +
          '</div><div class="center" id="count"></div>' +
          (me.watch
            ? '<div class="keybar"><button id="switch">Trocar câmera →</button></div>'
            : '<div class="keybar"><button data-k="1">◀</button><button data-k="2">▶</button><button data-k="8">↓ Frear</button><button data-k="4">↑ Acelerar</button></div>')
        if (me.watch)
          $('switch').onclick = () => {
            watchId = drivers[(drivers.findIndex((q) => q.id === watchId) + 1) % drivers.length]?.id
          }
        if (admin)
          $('stop').onclick = () => {
            if ($('stop').dataset.certeza) return send({ reset: true })
            $('stop').dataset.certeza = 1
            $('stop').textContent = 'Reiniciar pra todos?'
          }
        for (const b of document.querySelectorAll('[data-k]')) {
          b.onpointerdown = (e) => {
            b.setPointerCapture(e.pointerId)
            key(+b.dataset.k, true)
          }
          b.onlostpointercapture = () => key(+b.dataset.k, false)
        }
      }
    }
    if (end || t === null) {
      list(end ? drivers : ps, end)
      if (!end) avisei = false
      else if (!avisei && !me.watch) {
        avisei = true
        avisar({ tipo: 'recreio:resultado', lugar: me.f ? drivers.indexOf(me) + 1 : 0, texto: me.f ? 'Cheguei em ' + (drivers.indexOf(me) + 1) + 'º na Corrida, em ' + clock(me.f) : 'Não terminei a Corrida' })
      }
      const fora = end ? 0 : state.fora || 0
      $('fora').textContent = fora ? (fora === 1 ? '1 pessoa ainda está' : fora + ' pessoas ainda estão') + ' escolhendo o carro.' : ''
      if (!end)
        for (const b of $('laps').querySelectorAll('button'))
          b.setAttribute('aria-pressed', String(+b.textContent === laps))
      else
        $('summary').textContent =
          laps +
          ' volta' +
          (laps > 1 ? 's' : '') +
          ' · ' +
          drivers.filter((p) => p.f).length +
          ' de ' +
          drivers.length +
          ' concluíram'
      return
    }
    const p = me.watch ? drivers.find((q) => q.id === watchId) || drivers[0] : meu ? { ...me, d: meu.d, x: meu.x, v: meu.v, b: meu.b, hit: meu.hit, n: meu.n, f: me.f || meu.f } : me
    if (!p) return
    if (me.watch) watchId = p.id
    const d = p.f ? L : Math.max(0, p.d) % L
    $('lap').textContent = 'Volta ' + Math.min(laps, Math.max(1, 1 + Math.floor(p.d / L))) + ' / ' + laps
    $('pos').textContent = drivers.findIndex((q) => q.id === p.id) + 1 + 'º de ' + drivers.length
    $('track').value = p.f ? L : d
    $('place').textContent = me.watch
      ? 'Assistindo · ' + p.name
      : d < 105
        ? 'Portão da escola'
        : d < 350
          ? 'Biblioteca e quadra'
          : d < 450
            ? 'Ponte do lago'
            : d < 765
              ? 'Laboratório'
              : d < 1250
                ? 'Rua dos jogos'
                : d < 1430
                  ? 'Túnel'
                  : 'Pátio da escola'
    $('stats').textContent = p.hit
      ? 'Impacto!'
      : Math.abs(p.x) > 5.72
        ? 'Fora da pista'
        : p.n + ' ★　' + (p.b ? 'TURBO' : Math.round(p.v * 3.6) + ' km/h')
    $('time').textContent = clock(Math.max(0, laps * 75000 - Math.max(0, t)))
    $('first').textContent = '1º  ' + drivers[0].name
    if (me.watch) $('place').textContent += '. Você corre na próxima'
    $('count').textContent =
      t < 0 ? Math.min(3, Math.ceil(-t / 1000)) : t < 750 ? 'VAI!' : p.f ? 'Chegou!' : ''
  }
  // O meu carro é simulado aqui, a cada quadro, sem esperar a rede. Os outros só recebem onde ele está.
  function dirigir(p, now) {
    if (!meu) {
      if (p.f || p.out) return p
      meu = { ...p, crashes: 0 }
      quando = now
      tempo = state.t
    }
    const dt = Math.min(250, Math.max(0, now - quando))
    quando = now
    tempo = prediction.clock(now) ?? tempo + dt
    meu.k = keys
    if (tempo > 0)
      for (let falta = Math.min(dt, tempo); falta > 0 && !meu.f; falta -= 25) {
        drive(meu, Math.min(falta, 25) / 1000, state.laps)
        if (meu.d >= L * state.laps) meu.f = Math.max(1, Math.round(tempo - falta))
      }
    return { ...p, d: meu.d, x: meu.x, v: meu.v, dx: meu.dx, b: meu.b, hit: meu.hit, n: meu.n, f: p.f || meu.f }
  }
  setInterval(() => {
    if (!joined || phase !== 'race' || !meu || !(tempo > 0)) return
    const a = (v) => +v.toFixed(2)
    send({ eu: { d: a(meu.d), x: a(meu.x), v: a(meu.v), dx: a(meu.dx), b: a(meu.b), hit: a(meu.hit), n: meu.n, f: meu.f } })
  }, 50)
  function key(bit, down) {
    keys = down ? keys | bit : keys & ~bit
    document.querySelector('[data-k="' + bit + '"]')?.classList.toggle('held', down)
  }
  function keyboard(e) {
    if (e.target.tagName === 'SELECT') return
    const b = { ArrowLeft: 1, ArrowRight: 2, ArrowUp: 4, ArrowDown: 8, KeyA: 1, KeyD: 2, KeyW: 4, KeyS: 8 }[
      e.code
    ]
    if (b && phase === 'race' && !e.repeat) {
      e.preventDefault()
      key(b, e.type === 'keydown')
    }
  }
  onkeydown = onkeyup = keyboard
  onblur = () => {
    keys = 0
    document.querySelectorAll('.held').forEach((b) => b.classList.remove('held'))
  }
  setInterval(() => {
    if (ws && performance.now() - lastState > 6000 && ws.readyState < 2) ws.close()
  }, 300)
  setInterval(() => {
    if (joined) {
      send({ ping: performance.now() })
      net.textContent = lag > 260 ? 'Conexão lenta · ' + lag + ' ms' : ''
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
      const sampleOpponent = prediction.opponents(now)
      ps = state.ps
        .filter((p) => !p.watch)
        .sort(ranking)
        .map((p) => {
          if (phase === 'race' && p.id === id) return dirigir(p, now)
          if (phase !== 'race' || state.t < 0 || !p.online || !joined) return p
          return sampleOpponent ? sampleOpponent(p) : p
        })
    }
    world.render(now, {
      ps,
      focus,
      phase,
      network: joined ? prediction.metrics() : null,
      t: state?.t ?? null,
      laps: state?.laps || 2,
    })
    requestAnimationFrame(draw)
  }
  garage()
  requestAnimationFrame(draw)
}
