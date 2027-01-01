{
const NOME = 'Recreio Games';
const $ = id => document.getElementById(id);
const JOGOS = window.JOGOS;
const CORES = ['#ffce2e', '#ff8fb1', '#7fe0c3', '#ffffff', '#ff9a3d', '#b59cff', '#8ed0ff', '#3b4a6b'];
const CHAPEUS = ['nenhum', 'boné', 'laço', 'planta', 'coroa', 'antena', 'balde', 'cartola', 'palha', 'festa', 'gorro', 'gatinho', 'bruxo', 'hélice', 'vaqueiro', 'flor', 'chef', 'barco'];
const TINTA = '#15233f', GIZ = '#ffffff', QUADRA = '#ef5a40', SOL = '#ffce2e', PISO = '#2e78d2', PISO2 = '#2467bb';
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v, d) => Number.isFinite(v) ? v : d;
const FONTE = '"Bagel Fat One",sans-serif';

/* ---------- mundo ---------- */
const LUGARES = [[330, 500], [1670, 500], [330, 1090], [1670, 1090]];
const extras = Math.max(0, JOGOS.length - 4);
for (let i = 0; i < Math.ceil(extras / 3) * 3; i++) LUGARES.push([[330, 1000, 1670][i % 3], 1540 + Math.floor(i / 3) * 440]);
const W = 2000, H = 1400 + Math.ceil(extras / 3) * 440, PAREDE = 270;
const RX = 235, RY = 165;
const ZONAS = LUGARES.map(([x, y], i) => ({ x, y, jogo: JOGOS[i] || null }));
const Q = { x: 640, y: 420, w: 720, h: 470, gol: 170 };
const GOL1 = Q.y + (Q.h - Q.gol) / 2, GOL2 = GOL1 + Q.gol;
const CASAS = [];
[1, 2, 1, 2, 1, 2].forEach((n, c) => { for (let k = 0; k < n; k++) CASAS.push({ x: 700 + c * 88, y: n === 1 ? 1086 : 1042 + k * 88, luz: 0 }); });
CASAS.push({ x: 1228, y: 1086, ceu: true, luz: 0 });
const NOTAS = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659];

/* ---------- desenho do chão (uma vez só) ---------- */
function elipse(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); }
function sorteio(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function pintarZona(g, z) {
  const { x, y, jogo } = z;
  g.save(); g.translate(x, y);
  if (!jogo) {
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.setLineDash([26, 20]); g.lineCap = 'round';
    elipse(g, 0, 0, RX - 20, RY - 20); g.stroke();
  } else if (jogo.desenho === 'pista') {
    elipse(g, 0, 0, RX, RY); g.fillStyle = '#34415f'; g.fill();
    g.strokeStyle = GIZ; g.lineWidth = 7; g.stroke();
    g.setLineDash([16, 16]); g.strokeStyle = SOL; g.lineWidth = 5; elipse(g, 0, 0, RX - 37, RY - 34); g.stroke(); g.setLineDash([]);
    elipse(g, 0, 0, RX - 76, RY - 70); g.fillStyle = PISO; g.fill(); g.strokeStyle = GIZ; g.lineWidth = 7; g.stroke();
    for (let i = 0; i < 10; i++) for (let k = 0; k < 2; k++) { g.fillStyle = (i + k) % 2 ? GIZ : TINTA; g.fillRect(-10 + k * 10, RY - 68 + i * 6.5, 10, 6.5); }
  } else if (jogo.desenho === 'clareira') {
    elipse(g, 0, 0, RX, RY); g.fillStyle = '#1f7a5a'; g.fill();
    elipse(g, 0, 8, RX - 45, RY - 38); g.fillStyle = '#58b368'; g.fill();
    elipse(g, 0, 14, RX - 95, RY - 78); g.fillStyle = '#f4d58a'; g.fill();
    const r = sorteio(7); g.strokeStyle = '#1f7a5a'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 0; i < 40; i++) { const a = r() * 7, d = .72 + r() * .1, px = Math.cos(a) * RX * d, py = Math.sin(a) * RY * d; g.beginPath(); g.moveTo(px, py); g.lineTo(px + r() * 8 - 4, py - 11); g.stroke(); }
  } else if (jogo.desenho === 'gincana') {
    ['#8ed0ff', '#ff8fb1', '#ffce2e', '#7fe0c3', '#b59cff'].forEach((c, i) => { elipse(g, 0, 0, RX - i * 38, RY - i * 27); g.fillStyle = c; g.fill(); });
    g.strokeStyle = GIZ; g.lineWidth = 7; elipse(g, 0, 0, RX, RY); g.stroke();
  } else if (jogo.desenho === 'minibox') {               // piso de mercadinho
    elipse(g, 0, 0, RX, RY); g.save(); g.clip(); g.fillStyle = '#fff3dc'; g.fillRect(-RX, -RY, RX * 2, RY * 2); g.fillStyle = '#a9d8ee';
    for (let j = -4; j < 4; j++) for (let i = -6; i < 6; i++) if ((i + j) & 1) g.fillRect(i * 44, j * 44, 44, 44);
    g.restore(); g.strokeStyle = GIZ; g.lineWidth = 7; elipse(g, 0, 0, RX, RY); g.stroke();
  } else if (jogo.desenho === 'arvore') {                // chão de outono
    elipse(g, 0, 0, RX, RY); g.fillStyle = '#cf8430'; g.fill(); g.strokeStyle = GIZ; g.lineWidth = 7; g.stroke(); elipse(g, 0, 6, RX - 42, RY - 34); g.fillStyle = '#f0b544'; g.fill();
    const r = sorteio(11); for (let i = 0; i < 46; i++) { const a = r() * 7, d = .2 + r() * .68; g.save(); g.translate(Math.cos(a) * RX * d, Math.sin(a) * RY * d); g.rotate(r() * 7); g.fillStyle = ['#d9572f', '#96525a', '#fff0c8'][i % 3]; elipse(g, 0, 0, 9, 4.5); g.fill(); g.restore(); }
  } else if (jogo.desenho === 'cozinha') {               // tudo escuro, menos o círculo
    elipse(g, 0, 0, RX, RY); g.fillStyle = '#0d1a18'; g.fill(); g.strokeStyle = GIZ; g.lineWidth = 7; g.stroke();
    g.save(); elipse(g, 0, 0, 128, 104); g.clip(); g.fillStyle = '#f1f1ea'; g.fillRect(-130, -110, 260, 220);
    g.fillStyle = '#d5ddd3'; for (let j = -3; j < 3; j++) for (let i = -4; i < 4; i++) if ((i + j) & 1) g.fillRect(i * 38, j * 38, 38, 38);
    g.restore();
    g.fillStyle = GIZ; g.strokeStyle = TINTA; g.lineWidth = 12; g.lineJoin = 'round';
    g.beginPath(); g.roundRect(-38, -6, 76, 48, 8); g.moveTo(-8, -26); g.arc(-34, -26, 26, 0, 7); g.moveTo(30, -42); g.arc(0, -42, 30, 0, 7); g.moveTo(60, -26); g.arc(34, -26, 26, 0, 7); g.stroke(); g.fill();
    g.fillStyle = SOL; for (const [x, y] of [[-178, -10], [168, -46], [120, 104]]) g.fillRect(x - 11, y - 15, 22, 30);
  } else {
    elipse(g, 0, 0, RX, RY); g.fillStyle = jogo.cor || '#b59cff'; g.fill(); g.strokeStyle = GIZ; g.lineWidth = 7; g.stroke();
    g.fillStyle = GIZ; g.font = `190px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(jogo.nome[0], 0, 8);
  }
  g.restore();
}

const chao = document.createElement('canvas');
function pintarChao() {
  chao.width = W; chao.height = H;
  const g = chao.getContext('2d'), r = sorteio(42);
  g.fillStyle = PISO; g.fillRect(0, 0, W, H);
  g.fillStyle = PISO2;                                   // manchas do cimento pintado
  for (let i = 0; i < 260; i++) { g.globalAlpha = .1 + r() * .25; elipse(g, r() * W, PAREDE + r() * (H - PAREDE), 6 + r() * 46, 3 + r() * 14); g.fill(); }
  g.globalAlpha = 1; g.strokeStyle = PISO2; g.lineWidth = 3;
  for (let y = PAREDE + 210; y < H; y += 280) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

  // muro da escola
  g.fillStyle = SOL; g.fillRect(0, 0, W, PAREDE - 74);
  g.fillStyle = '#ff8fb1'; g.fillRect(0, PAREDE - 74, W, 60);
  g.fillStyle = GIZ; g.fillRect(0, PAREDE - 80, W, 9);
  g.fillStyle = 'rgba(21,35,63,.32)'; g.fillRect(0, PAREDE - 14, W, 26);
  for (const x of [90, 300, 1500, 1710]) {               // janelas
    g.fillStyle = GIZ; g.fillRect(x, 40, 170, 108);
    for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#8ed0ff' : '#b8e2ff'; g.fillRect(x + 9 + i * 52, 49, 47, 90); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x + 24, 139); g.lineTo(x + 70, 49); g.lineTo(x + 88, 49); g.lineTo(x + 42, 139); g.fill();
    g.fillStyle = 'rgba(21,35,63,.18)'; g.fillRect(x - 6, 148, 182, 8);
  }
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';    // letreiro, letra por letra. Cabe na largura do celular
  const [nome, resto] = NOME.split(' ');
  for (const [texto, corpo, meio, base, cor] of [[nome, 160, 1000, 146, QUADRA], [resto, 104, 1130, 238, PISO]]) {
    g.font = `${corpo}px ${FONTE}`; g.lineJoin = 'round'; g.lineWidth = corpo * .13; g.strokeStyle = GIZ;
    let x = meio - g.measureText(texto).width / 2;
    const letras = [...texto].map((l, i) => { const w = g.measureText(l).width, o = { l, w, x: x + w / 2, i }; x += w; return o; });
    for (const contorno of [true, false]) for (const { l, w, x, i } of letras) {
      g.save(); g.translate(x, base + (i % 2 ? 6 : -4)); g.rotate((i % 3 - 1) * .045);
      if (contorno) g.strokeText(l, -w / 2, 0); else { g.fillStyle = cor; g.fillText(l, -w / 2, 0); }
      g.restore();
    }
  }

  if (turma && modo !== 'sozinho') {                      // lousa com o código da sala
    g.fillStyle = GIZ; g.fillRect(494, 46, 136, 98); g.fillStyle = '#1f7a5a'; g.fillRect(502, 54, 120, 82);
    g.fillStyle = GIZ; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 20px Onest,sans-serif'; g.fillText($t('Sala'), 562, 74);
    g.font = `40px ${FONTE}`; g.fillText(turma, 562, 108, 108);
  }

  // quadra
  g.fillStyle = QUADRA; g.fillRect(Q.x - 34, Q.y - 34, Q.w + 68, Q.h + 68);
  g.fillStyle = '#e24c33'; for (let i = 0; i < 6; i += 2) g.fillRect(Q.x + i * Q.w / 6, Q.y, Q.w / 6, Q.h);
  g.strokeStyle = GIZ; g.lineWidth = 7; g.strokeRect(Q.x, Q.y, Q.w, Q.h);
  g.beginPath(); g.moveTo(Q.x + Q.w / 2, Q.y); g.lineTo(Q.x + Q.w / 2, Q.y + Q.h); g.stroke();
  g.beginPath(); g.arc(Q.x + Q.w / 2, Q.y + Q.h / 2, 74, 0, 7); g.stroke();
  for (const l of [0, 1]) { g.beginPath(); g.arc(Q.x + l * Q.w, Q.y + Q.h / 2, 130, l ? Math.PI / 2 : -Math.PI / 2, l ? Math.PI * 1.5 : Math.PI / 2); g.strokeStyle = SOL; g.stroke(); }
  g.strokeStyle = GIZ;
  for (const l of [0, 1]) {                              // gols
    const gx = l ? Q.x + Q.w : Q.x - 44;
    g.fillStyle = 'rgba(21,35,63,.25)'; g.fillRect(gx, GOL1, 44, Q.gol);
    g.lineWidth = 2; g.beginPath(); for (let i = 1; i < 11; i++) { g.moveTo(gx, GOL1 + i * Q.gol / 11); g.lineTo(gx + 44, GOL1 + i * Q.gol / 11); } for (let i = 1; i < 3; i++) { g.moveTo(gx + i * 15, GOL1); g.lineTo(gx + i * 15, GOL2); } g.stroke();
    g.lineWidth = 9; g.beginPath(); const a = l ? gx : gx + 44, b = l ? gx + 44 : gx; g.moveTo(a, GOL1); g.lineTo(b, GOL1); g.lineTo(b, GOL2); g.lineTo(a, GOL2); g.stroke();
  }

  // amarelinha
  g.lineWidth = 6; g.font = `44px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  CASAS.forEach((c, i) => {
    g.beginPath(); if (c.ceu) { g.moveTo(c.x - 44, c.y - 88); g.arc(c.x - 44, c.y, 88, -Math.PI / 2, Math.PI / 2); g.closePath(); } else g.rect(c.x - 44, c.y - 44, 88, 88);
    g.stroke(); g.fillStyle = GIZ; if (c.ceu) { g.font = `30px ${FONTE}`; g.fillText($t('céu'), c.x - 6, c.y); } else g.fillText(i + 1, c.x, c.y + 2);
  });

  for (const z of ZONAS) {
    pintarZona(g, z);
    g.fillStyle = GIZ; g.font = `42px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (z.jogo) g.fillText(z.jogo.curto || z.jogo.nome, z.x, z.y + RY + 36);
    else { g.font = `32px ${FONTE}`; g.fillText($t('Próximo jogo'), z.x, z.y); }
  }
}

/* ---------- coisas em pé, ordenadas pelo pé ---------- */
const COISAS = [];
function arvore(g, x, y, s, t, i) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(21,35,63,.25)'; elipse(g, 0, 0, 40, 13); g.fill();
  g.fillStyle = '#7a4a35'; g.fillRect(-9, -42, 18, 42);
  g.rotate(calmo ? 0 : Math.sin(t * .8 + i) * .018);
  for (const [cx, cy, r, c] of [[-26, -66, 34, '#1f7a5a'], [26, -68, 34, '#23875f'], [0, -96, 42, '#2f9e6b'], [-10, -106, 20, '#58b368']]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); }
  g.restore();
}
function cone(g, x, y) {
  g.fillStyle = 'rgba(21,35,63,.25)'; elipse(g, x, y, 24, 8); g.fill();
  g.fillStyle = QUADRA; g.beginPath(); g.moveTo(x - 17, y); g.lineTo(x - 4, y - 46); g.lineTo(x + 4, y - 46); g.lineTo(x + 17, y); g.fill();
  g.fillStyle = GIZ; g.beginPath(); g.moveTo(x - 12, y - 17); g.lineTo(x - 8, y - 31); g.lineTo(x + 8, y - 31); g.lineTo(x + 12, y - 17); g.fill();
}
function banco(g, x, y) {
  g.fillStyle = 'rgba(21,35,63,.25)'; g.fillRect(x - 74, y - 6, 148, 12);
  g.fillStyle = TINTA; g.fillRect(x - 60, y - 24, 9, 24); g.fillRect(x + 51, y - 24, 9, 24);
  g.fillStyle = SOL; g.fillRect(x - 74, y - 34, 148, 13); g.fillRect(x - 74, y - 58, 148, 10); g.fillRect(x - 74, y - 72, 148, 10);
}
ZONAS.forEach((z, k) => {
  if (!z.jogo) for (const dx of [-190, 190]) COISAS.push({ y: z.y + 30, d: g => cone(g, z.x + dx, z.y + 30) });
  else if (z.jogo.desenho === 'clareira') {
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * .12), x = z.x + Math.cos(a) * (RX - 6), y = z.y + Math.sin(a) * (RY - 14); COISAS.push({ y, d: (g, t) => arvore(g, x, y, .9 + (i % 3) * .14, t, i) }); }
    COISAS.push({ y: z.y + 16, d: (g, t) => {
      g.fillStyle = '#7a4a35'; g.save(); g.translate(z.x, z.y + 14); for (const a of [.3, -.3]) { g.save(); g.rotate(a); g.fillRect(-25, -5, 50, 10); g.restore(); }
      const f = calmo ? 0 : Math.sin(t * 9) * 4;
      for (const [c, s] of [[QUADRA, 1], [SOL, .55]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-19 * s, -4); g.quadraticCurveTo(-24 * s, -28 * s, f * s, -54 * s - f); g.quadraticCurveTo(25 * s, -26 * s, 19 * s, -4); g.fill(); }
      g.restore();
    } });
  } else if (z.jogo.desenho === 'minibox') {
    // a fachada com toldo, e a banca de frutas do lado
    COISAS.push({ y: z.y - 14, d: g => {
      g.save(); g.translate(z.x, z.y - 14); g.fillStyle = 'rgba(21,35,63,.25)'; g.fillRect(-112, -8, 232, 18);
      g.fillStyle = '#ffd651'; g.fillRect(-108, -150, 216, 150); g.fillStyle = '#f58bb0'; g.fillRect(-108, -34, 216, 34); g.fillStyle = TINTA; g.fillRect(-34, -92, 96, 92);
      g.fillStyle = '#1f8a6a'; g.fillRect(-28, -86, 84, 60); ['#f3d480', '#e2312f', '#2aa7c9'].forEach((c, i) => { g.fillStyle = c; for (let k = 0; k < 5; k++) g.fillRect(-24 + k * 16, -80 + i * 19, 11, 13); });
      g.fillStyle = '#fff4df'; g.fillRect(-34, -26, 96, 10);
      g.fillStyle = '#ffee5e'; g.save(); g.translate(-72, -66); g.rotate(-.07); g.fillRect(-25, -19, 50, 38); g.fillStyle = '#d9261c'; g.font = `25px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('oba!', 0, 1); g.restore();
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? GIZ : '#d9261c'; g.fillRect(-120 + i * 30, -122, 30, 24); g.beginPath(); g.arc(-105 + i * 30, -98, 15, 0, Math.PI); g.fill(); }
      g.fillStyle = '#d9261c'; g.beginPath(); g.roundRect(-98, -192, 196, 58, 8); g.fill(); g.fillStyle = GIZ; g.font = `40px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText($t('Minibox'), 0, -161, 180); g.restore();
    } });
    COISAS.push({ y: z.y + 58, d: g => {
      g.save(); g.translate(z.x + 128, z.y + 58); g.fillStyle = 'rgba(21,35,63,.25)'; g.fillRect(-36, -5, 76, 11); g.fillStyle = '#8a5030'; g.fillRect(-34, -36, 68, 36); g.fillStyle = '#a9683c'; g.fillRect(-38, -40, 76, 11);
      for (const [x, y, c] of [[-22, -46, 0], [-6, -48, 1], [10, -46, 2], [24, -47, 0], [-14, -59, 2], [3, -61, 0], [17, -58, 1]]) { g.fillStyle = ['#ff7a1f', '#f4511e', '#ff9b2e'][c]; g.beginPath(); g.arc(x, y, 9.5, 0, 7); g.fill(); g.fillStyle = '#4d7c2a'; g.fillRect(x - 2, y - 12, 4, 5); }
      g.restore();
    } });
  } else if (z.jogo.desenho === 'arvore') {
    // o tronco com a toca, e a noz balançando no alto
    COISAS.push({ y: z.y + 10, d: (g, t) => {
      g.save(); g.translate(z.x, z.y + 10); g.fillStyle = 'rgba(21,35,63,.25)'; elipse(g, 0, 0, 74, 20); g.fill();
      g.fillStyle = '#7b4a29'; g.beginPath(); g.moveTo(-62, 4); g.quadraticCurveTo(-40, -20, -40, -150); g.lineTo(40, -150); g.quadraticCurveTo(40, -20, 62, 4); g.fill();
      g.strokeStyle = '#9a6238'; g.lineWidth = 5; g.lineCap = 'round'; for (const x of [-24, 20]) { g.beginPath(); g.moveTo(x, -138); g.quadraticCurveTo(x + 9, -100, x - 2, -72); g.stroke(); }
      g.fillStyle = '#c99561'; elipse(g, 0, -150, 40, 12); g.fill(); g.fillStyle = '#2b160c'; elipse(g, 0, -32, 21, 27); g.fill();
      for (const [x, y, r, c] of [[-52, -112, 17, '#d9572f'], [-66, -98, 12, '#f0b544'], [52, -84, 16, '#d9572f'], [66, -72, 11, '#f0b544']]) { g.fillStyle = c; elipse(g, x, y, r, r * .8); g.fill(); }
      g.translate(0, -196 + (calmo ? 0 : Math.sin(t * 2.4) * 5)); g.fillStyle = '#e0912c'; g.beginPath(); g.moveTo(-20, -4); g.bezierCurveTo(-20, 16, -7, 22, 0, 31); g.bezierCurveTo(7, 22, 20, 16, 20, -4); g.fill();
      g.fillStyle = '#6e4020'; g.beginPath(); g.roundRect(-24, -20, 48, 18, [15, 15, 6, 6]); g.fill(); g.fillRect(-3, -30, 6, 12); g.restore();
    } });
  } else if (z.jogo.desenho === 'gincana') {
    // barra de pirulito girando no chão, com o doce no meio
    COISAS.push({ y: z.y - 60, d: (g, t) => {
      const a = calmo ? .5 : t * 1.1, dx = Math.cos(a) * 178, dy = Math.sin(a) * 122; g.lineCap = 'round';
      g.strokeStyle = 'rgba(21,35,63,.22)'; g.lineWidth = 20; g.beginPath(); g.moveTo(z.x - dx, z.y - dy + 9); g.lineTo(z.x + dx, z.y + dy + 9); g.stroke();
      g.strokeStyle = GIZ; g.lineWidth = 19; g.beginPath(); g.moveTo(z.x - dx, z.y - dy); g.lineTo(z.x + dx, z.y + dy); g.stroke();
      g.strokeStyle = QUADRA; g.setLineDash([16, 26]); g.lineCap = 'butt'; g.beginPath(); g.moveTo(z.x - dx, z.y - dy); g.lineTo(z.x + dx, z.y + dy); g.stroke(); g.setLineDash([]);
    } });
    COISAS.push({ y: z.y + 6, d: (g, t) => {
      g.fillStyle = GIZ; g.fillRect(z.x - 6, z.y - 46, 12, 52); g.fillStyle = '#e8437b'; g.beginPath(); g.arc(z.x, z.y - 66, 33, 0, 7); g.fill();
      g.strokeStyle = GIZ; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 40; i++) { const r = i * .68, b = i * .36 + (calmo ? 0 : t); g[i ? 'lineTo' : 'moveTo'](z.x + Math.cos(b) * r, z.y - 66 + Math.sin(b) * r); } g.stroke();
    } });
  } else if (z.jogo.desenho === 'pista') for (let i = 0; i < 3; i++) {
    const c = { get y() { return z.y + Math.sin(this.a || 0) * (RY - 34); }, a: i * 2.1, d(g, t) {
      this.a = i * 2.1 + (calmo ? 0 : t * (.75 + i * .06));
      const x = z.x + Math.cos(this.a) * (RX - 37 + (i - 1) * 9), y = z.y + Math.sin(this.a) * (RY - 34 + (i - 1) * 9);
      g.save(); g.translate(x, y); g.rotate(Math.atan2(Math.cos(this.a) * RY, -Math.sin(this.a) * RX));
      g.fillStyle = TINTA; for (const [a, b] of [[-15, -14], [9, -14], [-15, 10], [9, 10]]) g.fillRect(a, b, 9, 4);
      g.fillStyle = [QUADRA, SOL, '#7fe0c3'][i]; g.beginPath(); g.roundRect(-22, -11, 44, 22, 8); g.fill();
      g.fillStyle = TINTA; g.beginPath(); g.roundRect(-4, -8, 12, 16, 4); g.fill(); g.restore();
    } };
    COISAS.push(c);
  }
});
for (const [x, y] of [[760, 345], [1240, 345], [840, 990], [1160, 990]]) COISAS.push({ y, d: g => banco(g, x, y) });
for (const [x, y, s] of [[60, 350, 1.2], [1945, 345, 1.25], [560, 1330, 1.1], [1440, 1345, 1.2], [55, 1370, 1.3], [1950, 1380, 1.2]]) COISAS.push({ y, d: (g, t) => arvore(g, x, y, s, t, x) });

// barraquinha do café, ao lado da amarelinha
const CAFE = { x: 1432, y: 966 };
const pertoDoCafe = p => ((p.x - CAFE.x) / 105) ** 2 + ((p.y - CAFE.y - 26) / 62) ** 2 < 1;
COISAS.push({ y: CAFE.y, d: (g, t) => {
  g.save(); g.translate(CAFE.x, CAFE.y);
  g.fillStyle = 'rgba(21,35,63,.25)'; g.fillRect(-72, -8, 150, 16);
  g.fillStyle = TINTA; g.fillRect(-64, -150, 7, 110); g.fillRect(57, -150, 7, 110);
  g.fillStyle = '#7a4a35'; g.fillRect(-68, -56, 136, 56);
  g.fillStyle = '#f4d58a'; g.fillRect(-74, -64, 148, 13);
  g.fillStyle = GIZ; g.font = `32px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText($t('Café'), 0, -25);
  g.fillStyle = GIZ; g.beginPath(); g.roundRect(-18, -91, 32, 27, [3, 3, 10, 10]); g.fill();   // xícara
  g.strokeStyle = GIZ; g.lineWidth = 5; g.beginPath(); g.arc(16, -80, 7, -1.4, 1.4); g.stroke();
  g.fillStyle = '#7a4a35'; elipse(g, -2, -90, 13, 3.5); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3.5; g.lineCap = 'round';
  for (const k of [-8, 4]) { const s = calmo ? 0 : Math.sin(t * 2.2 + k) * 4; g.beginPath(); g.moveTo(k, -98); g.quadraticCurveTo(k + s + 5, -106, k, -113); g.quadraticCurveTo(k - s - 5, -120, k + 1, -126); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? GIZ : QUADRA; g.beginPath(); g.moveTo(-66 + i * 22, -172); g.lineTo(-44 + i * 22, -172); g.lineTo((i - 2) * 28, -138); g.arc((i - 2.5) * 28, -138, 14, 0, Math.PI); g.closePath(); g.fill(); }
  g.restore();
} });

/* ---------- boneco ---------- */
// o corpo e os detalhes de cada cor ficam em bonecos.js; em comum, o tênis e uma meia em pé com a outra caída
const LISTRA = ['#1f7a5a', '#2e78d2', '#e8437b', '#ef5a40', '#1f7a5a', '#ffce2e', '#ef5a40', '#ffce2e'];
const CORPO = (() => { const F = BONECOS[0], c = new Path2D(); c.moveTo(0, F.topo); for (const q of F.lado) c.bezierCurveTo(...q); const e = new Path2D(c); e.addPath(c, new DOMMatrix([-1, 0, 0, 1, 0, 0])); return e; })();
const estrela = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.45, q = i % 2 ? r * .5 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
// o corpo com os detalhes é pintado uma vez por cor e depois só carimbado
const prontos = [];
function corpoPronto(c) {
  if (prontos[c]) return prontos[c];
  const F = BONECOS[c], cor = F.cor, escuro = c === 7, sombra = escuro ? 'rgba(255,255,255,.08)' : 'rgba(21,35,63,.07)', tela = prontos[c] = document.createElement('canvas'), g = tela.getContext('2d');
  tela.width = 272; tela.height = 256; g.scale(4, 4); g.translate(34, 72);
  g.fillStyle = cor; g.fill(CORPO);
  g.save(); g.clip(CORPO);
  if (F.calca) { g.fillStyle = '#33415f'; g.beginPath(); g.moveTo(-34, -23.5); g.quadraticCurveTo(0, -20, 34, -23.5); g.lineTo(34, 0); g.lineTo(-34, 0); g.fill(); }
  if (F.tinta) for (const [x, y, r, q] of [[-17, -23, 5.5, '#7fe0c3'], [-9, -18, 2, '#7fe0c3'], [18, -29, 5.5, '#ff8fb1'], [21, -20, 2.4, '#ff8fb1'], [10, -21, 2, '#ffce2e']]) { g.fillStyle = q; for (const [a, b, u] of [[0, 0, .8], [.75, -.3, .5], [-.6, -.6, .45], [-.5, .65, .5], [.45, .7, .42]]) { elipse(g, x + a * r, y + b * r, u * r, u * r); g.fill(); } }
  // volume: luz de um lado, sombra na beirada
  g.lineWidth = 9; g.strokeStyle = sombra; g.save(); g.translate(-3, -3.5); g.stroke(CORPO); g.restore();
  g.fillStyle = escuro ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.4)'; g.save(); g.translate(-(F.olho + 4), F.topo + 9.5); g.rotate(-.7); elipse(g, 0, 0, 5.5, 2.4); g.fill(); g.restore();
  g.restore();
  for (const [x, y, r, q] of F.estrela || []) { if (!escuro) estrela(g, x, y, r + 1.6, 'rgba(21,35,63,.55)'); estrela(g, x, y, r, q); }
  if (F.borracha) { g.save(); g.translate(9, -22.5); g.rotate(-.4); g.beginPath(); g.roundRect(-8, -4.5, 16, 9, 2.5); g.fillStyle = '#ff8fb1'; g.fill(); g.clip(); g.fillStyle = '#2e78d2'; g.fillRect(1, -5, 9, 10); g.fillStyle = GIZ; g.fillRect(-.6, -5, 1.8, 10); g.restore(); }
  return tela;
}
function curativo(g, x, y, a, e) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(e, e);
  g.fillStyle = '#f2bd8f'; g.strokeStyle = '#c98a5a'; g.lineWidth = 1.3; g.beginPath(); g.roundRect(-9.5, -4, 19, 8, 4); g.fill(); g.stroke();
  g.fillStyle = '#ffe6cc'; g.fillRect(-3.8, -3.4, 7.6, 6.8); g.fillStyle = '#c98a5a'; for (const s of [-1, 1]) for (const [i, j] of [[5.2, -1.4], [5.2, 1.4], [7.2, 0]]) g.fillRect(s * i - .5, j - .5, 1, 1);
  g.restore();
}
function boneco(g, p, t) {
  const c = CORES[p.c] ? p.c : 0, cor = CORES[c], F = BONECOS[c], escuro = c === 7, anda = p.anda, d = p.lado || 1, f = t * 11;
  let alto = 0, giro = 0, braco = 0, riso = 0, sy = 1;      // sy: estica e amassa
  const g0 = p.gesto, gt = g0 ? t - g0.t : 9;
  if (anda) { alto = Math.abs(Math.sin(f)) * 6; giro = Math.sin(f) * .06 + d * .07; sy = .95 + Math.abs(Math.sin(f)) * .09; }
  else if (!calmo) sy = 1 + Math.sin(t * 2.4 + c) * .018;
  if (g0) {
    if (g0.k === 'pular' && gt < .75) {                     // agacha, sobe esticado, cai amassado
      const u = gt / .75, v = (u - .16) / .69;
      if (u < .16) sy = 1 - u / .16 * .24; else if (u < .85) { alto = Math.sin(v * Math.PI) * 62; sy = 1 + .14 * Math.cos(v * Math.PI) ** 2; braco = 1; } else sy = .8 + .2 * (u - .85) / .15;
    }
    else if (g0.k === 'dancar' && gt < 3.2) { giro = Math.sin(gt * 9) * .28; alto = Math.abs(Math.sin(gt * 9)) * 12; braco = 1; sy = .94 + Math.abs(Math.sin(gt * 9)) * .1; }
    else if (g0.k === 'tchau' && gt < 1.8) { braco = 2; giro = Math.sin(gt * 7) * .06; }
    else if (g0.k === 'rir' && gt < 1.8) { riso = 1; alto = Math.abs(Math.sin(gt * 18)) * 4; sy = 1 + Math.sin(gt * 36) * .03; }
  }
  g.fillStyle = 'rgba(21,35,63,.28)'; elipse(g, 0, 0, 24 - alto * .12, 8 - alto * .04); g.fill();
  g.save(); g.translate(0, -alto); g.lineCap = 'butt';
  for (const s of [-1, 1]) {                                // perna, meia e tênis
    const q = f + (s > 0 ? Math.PI : 0), sobe = anda ? Math.max(0, Math.cos(q)) * 6 : 0, px = s * 10 + (anda ? Math.sin(q) * 8 : 0), y = -4 - sobe;
    const em = u => [s * 10 + (px - s * 10) * (u + 20) / (y + 20), u];
    const tira = (de, ate, l, q) => { g.strokeStyle = q; g.lineWidth = l; g.beginPath(); g.moveTo(...em(de)); g.lineTo(...em(ate)); g.stroke(); };
    tira(-20, y, 9, escuro ? '#8fa1c9' : cor);
    tira((s < 0 ? -16 : -9) - sobe * .6, y, 11, GIZ);
    for (const k of s < 0 ? [-14, -9.5] : [-8]) tira(k - 1.5 - sobe * .6, k + 1.2 - sobe * .6, 11.5, LISTRA[c]);
    if (F.perna && s > 0) curativo(g, ...em(-13), -.5, .5);
    g.fillStyle = GIZ; g.beginPath(); g.roundRect(px - 8 + d * 2, y - 1, 18, 6, 3); g.fill();
    g.fillStyle = TINTA; g.beginPath(); g.roundRect(px - 8 + d * 2, y - 5, 17, 7, [5, 5, 1, 1]); g.fill();
  }
  g.translate(0, -12); g.rotate(giro); g.scale(1 / Math.sqrt(sy), sy); g.translate(0, 12); g.lineCap = 'round';
  // braço que nasce do corpo e engrossa até a mão
  const [bx, by] = F.braco, sombra = escuro ? 'rgba(255,255,255,.08)' : 'rgba(21,35,63,.07)';
  const mao = (x0, y0, x1, y1) => { for (const q of [cor, sombra]) { g.strokeStyle = g.fillStyle = q; g.lineWidth = 8.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + Math.sign(x0) * 2, (y0 + y1) / 2 - 3, x1, y1); g.stroke(); } };
  const b = Math.sin(gt * 14) * 7;
  if (braco === 1) for (const s of [-1, 1]) mao((bx - 4) * s, by, (bx + 10) * s + b, by - 24);
  else if (braco === 2) { mao((bx - 4) * d, by, (bx + 11) * d + b, by - 25); mao(-(bx - 3) * d, by, -(bx + 6) * d, by + 13); }
  else for (const s of [-1, 1]) { const k = anda ? Math.sin(f + (s > 0 ? 0 : Math.PI)) * 7 : 0; mao((bx - 3) * s, by + 1, (bx + 5) * s + k * .7, by + 14 - Math.abs(k) * .6); }
  g.drawImage(corpoPronto(c), -34, -72, 68, 64);
  const olho = d * (anda ? 5.5 : 4), oy = F.rosto, L = F.olho; 
  if (F.blush) { g.fillStyle = c === 1 ? 'rgba(232,67,123,.4)' : 'rgba(255,143,177,.75)'; for (const x of [-L - 5, L + 5]) { elipse(g, olho * .8 + x, oy + 8.5, 3.8, 2.4); g.fill(); } }
  g.fillStyle = g.strokeStyle = escuro ? GIZ : TINTA; g.lineWidth = 3.2;
  if (F.sardas) for (const s of [-1, 1]) for (const [x, y] of [[0, 8], [3.5, 9.5], [-3, 10]]) { g.globalAlpha *= .45; elipse(g, olho + s * (L + 1) + x, oy + y, 1, 1); g.fill(); g.globalAlpha /= .45; }
  if (riso || F.feliz) for (const x of [-L, L]) { g.beginPath(); if (riso) { g.moveTo(olho + x - 5, oy + 1); g.lineTo(olho + x, oy - 4); g.lineTo(olho + x + 5, oy + 1); } else g.arc(olho + x, oy + 1.5, 4.2, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
  else { const pisca = (t + (p.x || 0)) % 4 < .12 ? .6 : 5.6; for (const x of [-L, L]) { elipse(g, olho + x, oy, 3.9, pisca); g.fill(); } if (pisca > 1 && !escuro) { const o = g.fillStyle; g.fillStyle = GIZ; for (const x of [-L, L]) { elipse(g, olho + x - 1.1, oy - 2.4, 1.2, 1.5); g.fill(); } g.fillStyle = o; } }
  g.beginPath();
  if (riso || braco === 1 || F.boca) { const r = riso ? 7 : 5.5; g.arc(olho, oy + 6.5, r, 0, Math.PI); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#ef5a40'; elipse(g, olho, oy + 6.5 + r, r * .7, r * .5); g.fill(); g.restore(); }
  else { g.lineCap = 'round'; g.arc(olho, oy + 5.5, 5.2, .4, Math.PI - .4); g.stroke(); }
  if (F.curativo) { const [x, y] = F.curativo; curativo(g, x * (x < 0 ? d : 1), y, -.5 * (x < 0 ? d : 1), .78); }
  g.translate(0, F.chapeu[0]); g.scale(F.chapeu[1], F.chapeu[1]);
  switch (p.h) {
    case 1: g.fillStyle = QUADRA; g.beginPath(); g.arc(0, 4, 22, Math.PI, 0); g.fill(); g.beginPath(); g.roundRect(d > 0 ? 2 : -36, 0, 34, 7, 4); g.fill(); break;
    case 2: g.fillStyle = '#e8437b'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -2); g.lineTo(20 * s, -14); g.lineTo(20 * s, 10); g.fill(); } g.beginPath(); g.arc(0, -2, 6, 0, 7); g.fill(); break;
    case 3: g.strokeStyle = '#1f7a5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -15); g.stroke(); g.fillStyle = '#58b368'; for (const s of [-1, 1]) { g.save(); g.translate(0, -14); g.rotate(-.5 * s); elipse(g, 11 * s, 0, 12, 6); g.fill(); g.restore(); } break;
    case 4: g.fillStyle = SOL; g.strokeStyle = TINTA; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-17, 5); g.lineTo(-20, -17); g.lineTo(-9, -8); g.lineTo(0, -22); g.lineTo(9, -8); g.lineTo(20, -17); g.lineTo(17, 5); g.closePath(); g.fill(); g.stroke(); break;
    case 5: g.strokeStyle = TINTA; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(5, -12, 0, -22); g.stroke(); g.fillStyle = QUADRA; g.beginPath(); g.arc(0, -25, 7, 0, 7); g.fill(); break;
    case 6: g.fillStyle = '#e9f2ff'; g.strokeStyle = TINTA; g.lineWidth = 3; g.beginPath(); g.moveTo(-15, -24); g.lineTo(15, -24); g.lineTo(22, 8); g.lineTo(-22, 8); g.closePath(); g.fill(); g.stroke(); break;
    case 7: g.fillStyle = TINTA; g.beginPath(); g.roundRect(-15, -34, 30, 38, 4); g.fill(); g.beginPath(); g.roundRect(-26, 0, 52, 7, 4); g.fill(); g.fillStyle = QUADRA; g.fillRect(-15, -8, 30, 7); break;
    case 8: g.fillStyle = '#e9b949'; elipse(g, 0, 3, 33, 8); g.fill(); g.beginPath(); g.moveTo(-17, 2); g.bezierCurveTo(-15, -22, 15, -22, 17, 2); g.fill(); g.fillStyle = '#c22f63'; g.beginPath(); g.moveTo(-17.5, 3); g.quadraticCurveTo(0, 8, 17.5, 3); g.lineTo(16, -5); g.quadraticCurveTo(0, 0, -16, -5); g.fill(); break;
    case 9: g.save(); g.beginPath(); g.moveTo(-15, 5); g.lineTo(0, -34); g.lineTo(15, 5); g.quadraticCurveTo(0, 10, -15, 5); g.fillStyle = '#7fe0c3'; g.fill(); g.clip(); g.fillStyle = '#e8437b'; for (const y of [-22, -7, 8]) { g.beginPath(); g.moveTo(-20, y); g.lineTo(20, y - 9); g.lineTo(20, y - 3); g.lineTo(-20, y + 6); g.fill(); } g.restore(); g.fillStyle = SOL; g.beginPath(); g.arc(0, -35, 6, 0, 7); g.fill(); break;
    case 10: g.fillStyle = '#3f7fd6'; g.beginPath(); g.moveTo(-22, 4); g.bezierCurveTo(-22, -28, 22, -28, 22, 4); g.fill(); g.fillStyle = GIZ; g.beginPath(); g.roundRect(-25, -1, 50, 11, 5.5); g.fill(); g.beginPath(); g.arc(0, -23, 8, 0, 7); g.fill(); break;
    case 11: for (const s of [-1, 1]) { g.fillStyle = TINTA; g.beginPath(); g.moveTo(5 * s, 0); g.lineTo(19 * s, -20); g.lineTo(23 * s, 11); g.fill(); g.fillStyle = '#ff8fb1'; g.beginPath(); g.moveTo(10.5 * s, 0); g.lineTo(17.5 * s, -11); g.lineTo(19.5 * s, 5); g.fill(); } break;
    case 12: g.fillStyle = '#6a4bb8'; elipse(g, 0, 4, 31, 7); g.fill(); g.beginPath(); g.moveTo(-18, 3); g.quadraticCurveTo(-6, -18, -2, -36); g.quadraticCurveTo(8, -42, 17, -33); g.quadraticCurveTo(9, -32, 10, -22); g.quadraticCurveTo(12, -8, 18, 3); g.quadraticCurveTo(0, 9, -18, 3); g.fill(); g.fillStyle = SOL; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 7, a = i * .628 - 1.571; g.lineTo(2 + Math.cos(a) * r, -10 + Math.sin(a) * r); } g.fill(); break;
    case 13: { g.fillStyle = QUADRA; g.beginPath(); g.arc(0, 4, 22, Math.PI, 0); g.fill(); g.fillStyle = SOL; g.beginPath(); g.moveTo(-8, 4); g.quadraticCurveTo(-8, -12, 0, -18); g.quadraticCurveTo(8, -12, 8, 4); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -17); g.lineTo(0, -27); g.stroke(); const v = calmo ? 1 : Math.cos(t * (anda || alto ? 22 : 4)); g.fillStyle = '#7fe0c3'; elipse(g, 10 * v, -28, Math.abs(10 * v) + 1, 4); g.fill(); g.fillStyle = '#ff8fb1'; elipse(g, -10 * v, -28, Math.abs(10 * v) + 1, 4); g.fill(); break; }
    case 14: g.fillStyle = '#8a5330'; g.beginPath(); g.moveTo(-34, -7); g.quadraticCurveTo(-22, 5, 0, 5); g.quadraticCurveTo(22, 5, 34, -7); g.quadraticCurveTo(28, 11, 0, 11); g.quadraticCurveTo(-28, 11, -34, -7); g.fill(); g.beginPath(); g.moveTo(-18, 6); g.lineTo(-15, -20); g.quadraticCurveTo(-7, -27, 0, -19); g.quadraticCurveTo(7, -27, 15, -20); g.lineTo(18, 6); g.fill(); g.fillStyle = SOL; g.fillRect(-17.5, -4, 35, 6); break;
    case 15: g.save(); g.translate(13 * d, -1); g.fillStyle = '#ff8fb1'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.cos(i * 1.047) * 8.5, Math.sin(i * 1.047) * 8.5, 6, 0, 7); g.fill(); } g.fillStyle = SOL; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.restore(); break;
    case 16: g.fillStyle = GIZ; g.strokeStyle = TINTA; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-17, 7); g.lineTo(-17, -9); g.arc(-15, -18, 9, 2.2, 4.9); g.arc(0, -24, 11, 3.7, 5.7); g.arc(15, -18, 9, 4.5, 7.2); g.lineTo(17, 7); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-17, -1); g.lineTo(17, -1); g.stroke(); break;
    case 17: {   // barquinho de papel
      const q = (c, ...l) => { g.fillStyle = c; g.beginPath(); l.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
      q('#cfc9bb', [-31, -11], [0, -2], [31, -11], [0, -8]);
      q('#f4f0e6', [0, -30], [-19, -7], [0, 2]); q('#ddd7c9', [0, -30], [19, -7], [0, 2]);
      q('#fffdf6', [-32, -12], [0, -1], [0, 9], [-23, 6]); q('#e9e4d8', [32, -12], [0, -1], [0, 9], [23, 6]);
      g.strokeStyle = 'rgba(21,35,63,.16)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, -1); g.lineTo(-13, 7); g.moveTo(0, -1); g.lineTo(13, 7); g.moveTo(0, -30); g.lineTo(0, -1); g.stroke(); break;
    }
  }
  g.restore();
  return alto;
}

/* ---------- estado ---------- */
const eu = { c: 0, h: 17, x: 1000, y: 965, lado: 1, n: '' };
try { const s = JSON.parse(localStorage.recreio || '{}'); eu.n = String(s.n || '').slice(0, 14); eu.c = lim(s.c | 0, 0, 7); eu.h = lim(s.h ?? 17, 0, CHAPEUS.length - 1) | 0; } catch {}
const gente = new Map();      // outras pessoas
const bots = [];              // figurantes que eu coloquei; quem coloca move, e as outras telas só acompanham
const BOTS = [['Bot Juca', 1, 3], ['Bot Nina', 2, 2], ['Bot Tião', 3, 6], ['Bot Bia', 4, 4]];
const GESTOS = ['dancar', 'pular', 'tchau', 'rir'];
let turma = null;             // código da sala em que estou
let dentro = false, modo = 'conectando', alvo = null, som = true, jogando = null, contagem = null, relogio = 0;
const teclas = new Set();
const bola = { n: 0, x: 1000, y: Q.y + Q.h / 2, vx: 0, vy: 0, a: 0, b: 0, giro: 0, preso: 0, minha: false };
let festa = null, avisoT = 0;
const conversa = [];
let diario = [], placar = [];  // o diário da sala (ver diario.js) e o ranking que sai dele
const novoId = () => Math.random().toString(36).slice(2, 9);
const pessoas = () => [eu, ...[...gente.values()].filter(p => p.n)];
const botsDeOutros = () => [...gente.values()].flatMap(p => p.bots || []);
const todos = () => [...pessoas(), ...bots, ...botsDeOutros()];

/* ---------- som ---------- */
let audio;
function nota(f, dur = .18, vol = .08, tipo = 'triangle') {
  if (!som || !audio || audio.state !== 'running') return;
  const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
  o.type = tipo; o.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(v).connect(audio.destination); o.start(t); o.stop(t + dur);
}

/* ---------- rede ---------- */
let quadroJogo = null;
const vistos = new Set();
function falar(p, texto) {
  p.balao = { texto, ate: relogio + 4 + texto.length * .06 };
  conversa.push([p === eu ? $t('Você') : p.n, texto, Date.now()]); if (conversa.length > 4) conversa.shift();
  mostrarPapo();
}
let meuId = null;
function receber(mapa, id) {
  if (id !== meuId) { if (jogando && meuId) { jogando.t = Date.now(); publicar({ j: jogando }); } meuId = id; }
  for (const [id, p] of gente) if (!mapa.has(id)) { gente.delete(id); if (dentro && modo !== 'caiu' && modo !== 'cheio') passou('s', p.n); }
  for (const [id, s] of mapa) {
    if (!s || typeof s.n !== 'string') continue;
    let p = gente.get(id); const chegou = !p;
    if (chegou) gente.set(id, p = { id, x: num(s.x, 1000), y: num(s.y, 965), lado: 1 });
    p.n = s.n.slice(0, 14); if (chegou && dentro) passou('e', p.n);
    if (s.u && s.u.i !== p.ui) { p.ui = s.u.i; if (!chegou) registrar(Diario.resultado(s.u, p.n, Date.now())); }
    p.c = lim(s.c | 0, 0, 7); p.h = lim(s.h | 0, 0, CHAPEUS.length - 1);
    p.ax = lim(num(s.x, p.x), 20, W - 20); p.ay = lim(num(s.y, p.y), PAREDE + 20, H - 12);
    p.j = s.j && JOGOS.some(j => j.id === s.j.g) ? { g: s.j.g, r: Diario.curto(s.j.r, 12), t: num(s.j.t, 0) } : null;
    if (s.e && s.e.i !== p.ei) { p.ei = s.e.i; if (!chegou) p.gesto = { k: s.e.k, t: relogio }; }
    if (s.m && s.m.i !== p.mi) { p.mi = s.m.i; if (!chegou) falar(p, Diario.curto(s.m.t, 90)); }
    const bt = Array.isArray(s.bt) ? s.bt.slice(0, 4) : null;
    p.bots = bt && bt.filter(Array.isArray).map(([x, y, k, i], n) => {
      const b = p.bots?.[n] || { n: BOTS[n][0], c: BOTS[n][1], h: BOTS[n][2], x: num(x, 1000), y: num(y, 965), lado: 1, bot: true, gi: i };
      b.ax = lim(num(x, b.x), 20, W - 20); b.ay = lim(num(y, b.y), PAREDE + 20, H - 12);
      if (i !== b.gi) { b.gi = i; b.gesto = { k: GESTOS[k], t: relogio }; }
      return b;
    });
    if (s.sb && s.sb !== p.sb) { p.sb = s.sb; if (!chegou && bots.length) { tirarBots(); avisar($t`${p.n} tirou os bots.`); } }
    const v = s.s;
    if (v && typeof v.r === 'string' && !vistos.has(v.r)) {
      vistos.add(v.r);
      if (dentro && !jogando && !contagem && zonaDe(eu)?.jogo?.id === v.g) contar(v.g, v.r.slice(0, 12), p.n);
    }
    const b = s.b;
    if (b && Number.isInteger(b.n) && b.n > bola.n && [b.x, b.y, b.vx, b.vy].every(Number.isFinite)) {
      const gol = !chegou && ((b.a | 0) > bola.a || (b.b | 0) > bola.b);
      Object.assign(bola, { n: b.n, x: lim(b.x, Q.x - 40, Q.x + Q.w + 40), y: lim(b.y, Q.y, Q.y + Q.h), vx: lim(b.vx, -900, 900), vy: lim(b.vy, -900, 900), a: lim(b.a | 0, 0, 5), b: lim(b.b | 0, 0, 5), minha: false, preso: 0 });
      if (gol) comemorar();
    }
  }
  atualizarGente(); avisarSala();
}

/* ---------- diário e placar ---------- */
function registrar(e) { if (e && Diario.anotar(diario, e)) mudouDiario(); }
function passou(k, n) {
  registrar({ k, n, t: Date.now() });
  if (!contagem && avisoT < 1e8) avisar(k === 'e' ? $t`${n} entrou na sala.` : $t`${n} saiu da sala.`);
}
function receberDiario(l) {
  const meus = dentro ? diario.filter(e => e.k === 'r') : [];  // se o servidor reiniciou, o que eu vi continua valendo
  diario = l; for (const e of meus) Diario.anotar(diario, e);
  diario.sort((a, b) => a.t - b.t);
  if (dentro) Diario.anotar(diario, { k: 'e', n: eu.n, t: Date.now() });
  mudouDiario();
}
function mudouDiario() { placar = Diario.ranking(diario); if (!$('painel').hidden) mostrarDiario(); }
const hora = t => new Date(t).toLocaleTimeString($local, { hour: '2-digit', minute: '2-digit' });
const juntar = l => l.length > 1 ? $t`${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0] || '';
function criar(tag, texto, ...filhos) { const e = document.createElement(tag); if (texto != null) e.textContent = texto; e.append(...filhos); return e; }
function mostrarDiario() {
  const [, mov] = $('movimento').children;
  mov.replaceChildren(...diario.filter(e => e.k !== 'r').slice(-30).reverse().map(e => criar('li', e.k === 'e' ? $t`${e.n} entrou` : $t`${e.n} saiu`, criar('time', hora(e.t)))));
  const [nota, tabela, titulo, lista] = $('placar').children;
  tabela.hidden = titulo.hidden = !placar.length;
  nota.textContent = placar.length ? $t('Vence quem fica na frente das outras pessoas da sala. Sozinho com os bots, só vale o 1º lugar.') : $t('Ninguém terminou uma partida ainda. Quando terminar, o resultado aparece aqui.');
  tabela.tBodies[0].replaceChildren(...placar.map(x => { const tr = criar('tr', null, criar('td', x.v ? $ord(x.lugar) : ''), criar('td', x.n === eu.n ? $t`${x.n} (você)` : x.n), criar('td', x.v), criar('td', x.p)); if (x.lugar === 1 && x.v) tr.className = 'lider'; return tr; }));
  lista.replaceChildren(...Diario.partidas(diario).slice(-12).reverse().map(p => {
    const j = JOGOS.find(j => j.id === p.g), resto = p.gente.filter(x => !p.venceu.includes(x.n)).map(x => 'v' in x ? $t`${x.n} perdeu` : x.l ? $t`${x.n} ficou em ${x.l}º` : $t`${x.n} não terminou`);
    return criar('li', null, criar('b', j ? j.nome : $t('Jogo')), criar('time', hora(p.t)), criar('span', [p.venceu.length && (p.venceu.length > 1 ? $t`${juntar(p.venceu)} venceram.` : $t`${juntar(p.venceu)} venceu.`), resto.length && juntar(resto) + '.'].filter(Boolean).join(' ')));
  }));
}
const MURAL = { x: 80, y: 28, w: 400, h: 136 };               // no muro, no lugar das janelas da esquerda
function desenharMural() {
  if (!placar[0]?.v) return;
  const { x, y, w, h } = MURAL; g.fillStyle = GIZ; g.fillRect(x, y, w, h); g.fillStyle = '#1f7a5a'; g.fillRect(x + 8, y + 8, w - 16, h - 16);
  g.fillStyle = GIZ; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `34px ${FONTE}`; g.fillText($t('Placar'), x + 24, y + h / 2);
  placar.filter(p => p.v).slice(0, 3).forEach((p, i) => { const l = y + 34 + i * 35; g.fillStyle = i ? GIZ : SOL; g.font = '700 25px Onest,sans-serif'; g.textAlign = 'left'; g.fillText(`${$ord(p.lugar)} ${p.n}`, x + 156, l, 178); g.textAlign = 'right'; g.fillText(p.v, x + w - 24, l); });
}

/* A rede dos jogos passa por aqui: o jogo, dentro do iframe, só troca postMessage com esta página.
   Quem está na sala vem em ordem de chegada; a primeira pessoa é quem conduz a partida. */
let salaAntes = '';
function avisarSala(forca) {
  if (!quadroJogo || !jogando || !meuId) return;
  const l = [...gente].filter(([, p]) => p.j?.r === jogando.r).map(([id, p]) => [p.j.t, id]);
  const ids = [...l, [jogando.t, meuId]].sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).map(x => x[1]);
  if (!forca && ids.join() === salaAntes) return; salaAntes = ids.join();
  quadroJogo.contentWindow?.postMessage({ tipo: 'sala:gente', eu: meuId, gente: ids }, '*');
}
const recado = (de, d) => { if (gente.get(de)?.j?.r === jogando?.r) quadroJogo?.contentWindow?.postMessage({ tipo: 'sala:msg', de, d }, '*'); };
const publicar = conectar(receber, m => {
  modo = m;
  if (m === 'sozinho' && !meuId) meuId = 'eu';
  rotuloLink();
  if (m === 'caiu') avisar($t('A conexão caiu. Tentando voltar.'), 1e9);
  else if (m === 'cheio') avisar($t('Esta sala está cheia. Tentando de novo.'), 1e9);
  else if (avisoT > 1e8) avisar('', 0);
  atualizarGente(); avisarSala();
}, recado, receberDiario);
function avisar(texto, seg = 4) { $('aviso').textContent = texto; $('aviso').hidden = !texto; avisoT = seg > 1e8 ? seg : relogio + seg; }

/* ---------- bola ---------- */
function mandarBola() {
  bola.n++; bola.minha = true; bola.preso = 0;
  const r = Math.round; publicar({ b: { n: bola.n, x: r(bola.x), y: r(bola.y), vx: r(bola.vx), vy: r(bola.vy), a: bola.a, b: bola.b } });
}
function comemorar() { festa = { t: relogio, cor: bola.vx }; [523, 659, 784].forEach((f, i) => setTimeout(() => nota(f, .3, .09), i * 110)); }
function passoBola(dt) {
  const f = Math.exp(-1.15 * dt); bola.vx *= f; bola.vy *= f;
  if (Math.hypot(bola.vx, bola.vy) < 8) bola.vx = bola.vy = 0;
  bola.x += bola.vx * dt; bola.y += bola.vy * dt; bola.giro += bola.vx * dt / 17;
  if (bola.y < Q.y + 14) { bola.y = Q.y + 14; bola.vy = Math.abs(bola.vy) * .8; }
  if (bola.y > Q.y + Q.h - 14) { bola.y = Q.y + Q.h - 14; bola.vy = -Math.abs(bola.vy) * .8; }
  const naBoca = bola.y > GOL1 && bola.y < GOL2;
  const e = bola.x < Q.x + 14, d = bola.x > Q.x + Q.w - 14;
  if ((e || d) && !naBoca) { bola.x = e ? Q.x + 14 : Q.x + Q.w - 14; bola.vx = (e ? 1 : -1) * Math.abs(bola.vx) * .8; }
  else if (bola.x < Q.x - 14 || bola.x > Q.x + Q.w + 14) {   // passou da linha
    const direita = bola.x > Q.x; bola.x = direita ? Q.x + Q.w + 16 : Q.x - 16; bola.vx = bola.vy = 0; bola.preso += dt;
    if (bola.preso > (bola.minha ? .02 : 1.2)) {
      if (bola.a >= 5 || bola.b >= 5) bola.a = bola.b = 0;
      direita ? bola.a++ : bola.b++;
      bola.x = Q.x + Q.w / 2; bola.y = Q.y + Q.h / 2; mandarBola(); comemorar();
      if (bola.a === 5 || bola.b === 5) avisar($t('5 gols. O próximo zera o placar.'));
    }
  }
}
function chutar(p) {
  const dx = bola.x - p.x, dy = bola.y - (p.y - 8), d = Math.hypot(dx, dy);
  if (d > 36 || bola.preso || relogio < (p.chute || 0)) return;
  p.chute = relogio + .28;
  const k = (p.anda ? 470 : 260) / (d || 1); bola.vx = dx * k + (d ? 0 : 200); bola.vy = dy * k;
  nota(150, .1, .12, 'sine'); mandarBola();
}

/* ---------- pessoas ---------- */
const VEL = 250;
function rumo(p, x, y, dt, vel) {
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
  if (d < 3) { p.anda = false; return true; }
  const s = Math.min(vel * dt, d); p.x += dx / d * s; p.y += dy / d * s;
  if (Math.abs(dx) > 4) p.lado = Math.sign(dx);
  p.anda = true; return false;
}
// Leva o boneco até a roda de um jogo. onde: 'entrada' | 'fileira' | 'lista', só pra medição.
let indo = null, mexeu = false, entrouEm = 0, semFileira = false; const rodasVistas = new Set();
function irPara(id, onde) {
  const z = ZONAS.find(z => z.jogo?.id === id); if (!z) return;
  teclas.clear(); alvo = { x: z.x, y: z.y + 70 }; indo = id; mexeu = true; contarUso('jogo-escolhido', { jogo: id, onde });
}
function prender(p) { p.x = lim(p.x, 26, W - 26); p.y = lim(p.y, PAREDE + 24, H - 14); }
const zonaDe = p => ZONAS.find(z => ((p.x - z.x) / RX) ** 2 + ((p.y - z.y) / RY) ** 2 < 1);
let ultBots = 0, ultX = 0, ultY = 0, ultEnvio = 0;
function mover(dt) {
  const kx = (teclas.has('d') ? 1 : 0) - (teclas.has('a') ? 1 : 0), ky = (teclas.has('s') ? 1 : 0) - (teclas.has('w') ? 1 : 0);
  if (kx || ky) { alvo = indo = null; mexeu = true; rumo(eu, eu.x + kx * 99, eu.y + ky * 99, dt, VEL); }
  else if (alvo) { if (rumo(eu, alvo.x, alvo.y, dt, VEL)) alvo = indo = null; }
  else {
    eu.anda = false;
    for (const p of todos()) if (p !== eu) {              // ninguém fica em cima de ninguém
      const dx = eu.x - p.x || (eu.n > p.n ? 1 : -1), dy = eu.y - p.y;
      if (Math.abs(dx) < 48 && Math.abs(dy) < 30) eu.x += Math.sign(dx) * 90 * dt;
    }
  }
  prender(eu);
  const X = Math.round(eu.x), Y = Math.round(eu.y);
  if (relogio - ultEnvio > .1 && (X !== ultX || Y !== ultY)) { ultX = X; ultY = Y; ultEnvio = relogio; publicar({ x: X, y: Y }); }
}
function moverOutros(dt) {
  for (const p of [...gente.values(), ...botsDeOutros()]) {
    const d = Math.hypot(p.ax - p.x, p.ay - p.y);
    if (d > 500) { p.x = p.ax; p.y = p.ay; } else rumo(p, p.ax, p.ay, dt, VEL * (d > 60 ? 1.5 : 1.05));
  }
  for (const b of bots) {
    if (relogio > b.troca) {
      const r = Math.random(); b.troca = relogio + 2 + Math.random() * 4; b.bola = r < .5;
      if (r > .85) { b.k = Math.random() * 4 | 0; b.gi++; b.gesto = { k: GESTOS[b.k], t: relogio }; }
      const z = ZONAS[Math.random() * JOGOS.length | 0]; b.vx = r < .65 ? z.x + Math.random() * 200 - 100 : 500 + Math.random() * 1000; b.vy = r < .65 ? z.y + 60 : 950 + Math.random() * 300;
    }
    b.bola ? rumo(b, bola.x + (b.time ? 22 : -22), bola.y + 6, dt, 190) : rumo(b, b.vx, b.vy, dt, 190);
    prender(b); chutar(b);
  }
  if (bots.length && relogio - ultBots > .2) { ultBots = relogio; publicar({ bt: bots.map(b => [Math.round(b.x), Math.round(b.y), b.k, b.gi]) }); }
}
function pisarCasas(dt) {
  for (const c of CASAS) c.luz = Math.max(0, c.luz - dt * 1.6);
  for (const p of todos()) {
    const i = CASAS.findIndex(c => Math.abs(p.x - c.x) < 44 && Math.abs(p.y - c.y) < 44);
    if (i !== p.casa) { p.casa = i; if (i >= 0) { CASAS[i].luz = 1; nota(NOTAS[i], .35, p === eu ? .1 : .04); } }
  }
}

/* ---------- tela ---------- */
const tela = $('patio'), g = tela.getContext('2d');
let vw = 0, vh = 0, dpr = 1, cam = null;
function medir() { vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); tela.width = vw * dpr; tela.height = vh * dpr; }
addEventListener('resize', medir); medir();
function camera(dt) {
  let z, x, y;
  if (!dentro) { z = Math.max(vw / 2000, Math.min(vh / 1000, vw / 900)); x = 1000; y = vh / 2 / z; }
  else {
    z = Math.max(vw / W, lim(Math.min(vw / 1250, vh / 850), .72, 1.25));
    const mx = vw / 2 / z, my = vh / 2 / z;
    x = mx * 2 > W ? W / 2 : lim(eu.x, mx, W - mx); y = my * 2 > H ? H / 2 : lim(eu.y - 30, my - 60 / z, H - my + 70 / z);   // folga pros botões de cima e de baixo
  }
  if (!cam) cam = { x, y, z };
  const k = calmo ? 1 : 1 - Math.exp(-5 * dt); cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k; cam.z += (z - cam.z) * k;
}
const mundo = (px, py) => ({ x: (px - vw / 2) / cam.z + cam.x, y: (py - vh / 2) / cam.z + cam.y });

function quebrar(texto, max) {
  const linhas = []; let l = '';
  for (let p of texto.split(' ')) {
    while (g.measureText(p).width > max) { let n = p.length; while (g.measureText(p.slice(0, n)).width > max) n--; if (l) { linhas.push(l); l = ''; } linhas.push(p.slice(0, n)); p = p.slice(n); }
    const j = l ? l + ' ' + p : p; if (g.measureText(j).width > max) { linhas.push(l); l = p; } else l = j;
  }
  if (l) linhas.push(l); return linhas;
}
function etiqueta(p, alto) {
  const s = 1 / Math.max(cam.z, .8);
  g.save(); g.translate(p.x, p.y); g.scale(s, s); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 14px Onest,sans-serif';
  const nome = (p.j ? $t`${p.n} (jogando)` : p.n), w = g.measureText(nome).width + 14;
  g.fillStyle = p === eu ? SOL : 'rgba(255,255,255,.94)'; g.beginPath(); g.roundRect(-w / 2, 9, w, 21, 7); g.fill(); g.fillStyle = TINTA; g.fillText(nome, 0, 20);
  if (p.balao && relogio < p.balao.ate) {
    g.font = '600 16px Onest,sans-serif'; const ls = quebrar(p.balao.texto, 210), lw = Math.max(...ls.map(l => g.measureText(l).width)) + 26, lh = ls.length * 21 + 16, y = (-98 - alto) / s - lh;
    g.fillStyle = GIZ; g.beginPath(); g.roundRect(-lw / 2, y, lw, lh, 14); g.fill(); g.beginPath(); g.moveTo(-8, y + lh - 1); g.lineTo(9, y + lh - 1); g.lineTo(0, y + lh + 10); g.fill();
    g.fillStyle = TINTA; ls.forEach((l, i) => g.fillText(l, 0, y + 19 + i * 21));
  }
  g.restore();
}
function desenhar() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PISO2; g.fillRect(0, 0, tela.width, tela.height);
  const z = cam.z * dpr; g.setTransform(z, 0, 0, z, tela.width / 2 - cam.x * z, tela.height / 2 - cam.y * z);
  g.fillStyle = SOL; g.fillRect(-200, -200, W + 400, 202);   // o muro continua atrás dos botões
  g.drawImage(chao, 0, 0); desenharMural();

  const h = new Date(); g.save(); g.translate(1385, 92);        // relógio com a hora de verdade
  g.fillStyle = GIZ; g.strokeStyle = TINTA; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.stroke(); g.lineCap = 'round';
  for (const [a, l, w] of [[(h.getHours() % 12 + h.getMinutes() / 60) / 12, 20, 7], [h.getMinutes() / 60, 31, 5]]) { g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a * 6.283) * l, -Math.cos(a * 6.283) * l); g.stroke(); } g.restore();

  for (const c of CASAS) if (c.luz > 0) { g.globalAlpha = c.luz * .8; g.fillStyle = SOL; if (c.ceu) { g.beginPath(); g.arc(c.x - 44, c.y, 85, -Math.PI / 2, Math.PI / 2); g.fill(); } else g.fillRect(c.x - 41, c.y - 41, 82, 82); g.globalAlpha = 1; }
  g.font = `66px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.9)';
  g.fillText(bola.a, 850, Q.y + 62); g.fillText(bola.b, 1150, Q.y + 62);

  if (alvo) { g.strokeStyle = GIZ; g.lineWidth = 4; const r = 12 + Math.sin(relogio * 8) * 3; elipse(g, alvo.x, alvo.y, r, r * .6); g.stroke(); }
  const minha = dentro && zonaDe(eu);
  if (minha?.jogo) { g.strokeStyle = SOL; g.lineWidth = 9; elipse(g, minha.x, minha.y, RX + 9, RY + 9); g.stroke(); }

  const emPe = (dentro ? todos() : todos().slice(1)).map(p => ({ y: p.y, p }));
  const fila = [...COISAS, ...emPe, { y: bola.y + 6, d: () => {
    g.fillStyle = 'rgba(21,35,63,.3)'; elipse(g, bola.x, bola.y + 13, 15, 6); g.fill();
    g.save(); g.translate(bola.x, bola.y); g.rotate(bola.giro); g.fillStyle = GIZ; g.strokeStyle = TINTA; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.stroke();
    g.fillStyle = TINTA; for (let i = 0; i < 6; i++) { g.beginPath(); const a = i * 1.256; g.arc(i ? Math.cos(a) * 11.5 : 0, i ? Math.sin(a) * 11.5 : 0, i ? 3 : 4.6, 0, 7); g.fill(); } g.restore();
  } }].sort((a, b) => a.y - b.y);
  for (const f of fila) {
    if (!f.p) { f.d(g, relogio); continue; }
    g.save(); g.translate(f.p.x, f.p.y); if (f.p.j) g.globalAlpha = .55; f.p.alto = boneco(g, f.p, relogio + (f.p === eu ? 0 : f.p.c * .13)); g.restore();
  }
  for (const { p } of emPe) etiqueta(p, p.alto);

  if (festa) {
    const t = relogio - festa.t; if (t > 1.8) festa = null;
    else { if (!calmo) { const r = sorteio(99); for (let i = 0; i < 60; i++) { const a = r() * 6.28, v = 120 + r() * 380; g.fillStyle = [SOL, GIZ, '#7fe0c3', '#ff8fb1'][i % 4]; g.globalAlpha = lim(1.8 - t, 0, 1); g.fillRect(1000 + Math.cos(a) * v * t, Q.y + Q.h / 2 + Math.sin(a) * v * t * .7 + 160 * t * t, 12, 8); } g.globalAlpha = 1; }
      g.font = `150px ${FONTE}`; g.lineWidth = 20; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.fillStyle = SOL; g.strokeText($t('Gol!'), 1000, Q.y + Q.h / 2); g.fillText($t('Gol!'), 1000, Q.y + Q.h / 2); }
  }
}

/* ---------- roda e jogo ---------- */
let rodaAntes = '';
function atualizarRoda() {
  const z = dentro && !jogando ? zonaDe(eu) : null, j = z?.jogo;
  if (j && !rodasVistas.has(j.id)) { rodasVistas.add(j.id); contarUso('chegou-na-roda', { jogo: j.id }); }   // uma vez por jogo
  $('fileira').hidden = !dentro || !!jogando || !!j || !!indo || semFileira || !$('painel').hidden || pertoDoCafe(eu);
  if (contagem) {
    if (!j || j.id !== contagem.g) { contagem = null; avisar($t('Você saiu da roda antes de começar.')); }
    else if (Date.now() >= contagem.fim) { const c = contagem; contagem = null; abrirJogo(j, c.r); return; }
  }
  if (dentro && !jogando && !j && !indo && pertoDoCafe(eu)) {
    if (rodaAntes === 'cafe') return; rodaAntes = 'cafe';
    const r = $('roda'), [h, p, b] = r.children; r.hidden = false; h.textContent = $t('Café do Recreio Games'); p.textContent = $t('Ajuda a manter os jogos de graça.');
    $('b-chamar').hidden = true; b.hidden = false; b.textContent = $t('Pagar um café'); b.onclick = abrirCafe; return;
  }
  const perto = j ? todos().filter(p => p !== eu && !p.bot && !p.j && zonaDe(p) === z) : [];
  const la = j ? [...gente.values()].find(p => p.j?.g === j.id) : null;
  const falta = contagem ? Math.ceil((contagem.fim - Date.now()) / 1000) : 0;
  const chave = j ? [j.id, perto.map(p => p.n), la?.n, falta].join('|') : '';
  if (chave === rodaAntes) return; rodaAntes = chave;
  const r = $('roda'); r.hidden = !j; if (!j) return;
  r.children[0].textContent = contagem ? $t`Começa em ${falta}` : j.nome;
  r.children[1].textContent = contagem ? $t('Saia do círculo pra desistir.') : la ? $t`${la.n} já está jogando.` : perto.length ? $t`Na roda com você: ${perto.map(p => p.n).join(', ')}` : $t('Dá pra começar só ou chamar mais gente.');
  $('b-chamar').hidden = !!contagem || !!la || !!perto.length || modo === 'sozinho';
  const b = r.children[2]; b.hidden = !!contagem; b.textContent = la ? $t('Entrar na sala') : $t('Começar');
  b.onclick = () => {
    contarUso('comecar-clicado', { jogo: j.id });
    if (la) return abrirJogo(j, la.j.r);
    const sala = novoId(); vistos.add(sala); publicar({ s: { g: j.id, r: sala } }); setTimeout(() => publicar({ s: null }), 6000); contar(j.id, sala);
  };
}
function contar(id, sala, quem) { contagem = { g: id, r: sala, fim: Date.now() + (quem || rodaCheia() ? 5000 : 1000) }; if (quem) avisar($t`${quem} começou o jogo.`); nota(440, .2); }
const rodaCheia = () => [...gente.values()].some(p => p.n && !p.j && zonaDe(p) === zonaDe(eu));
function abrirJogo(j, sala) {
  const la = [...gente.values()].filter(p => p.j?.r === sala).map(p => p.j.t);
  jogando = { g: j.id, r: sala, t: Math.max(Date.now(), ...la.map(t => t + 1)) }; salaAntes = ''; teclas.clear(); alvo = indo = null; publicar({ j: jogando });
  document.body.classList.add('emjogo'); $('jogo').hidden = false; $('roda').hidden = true; rodaAntes = ''; $('painel').hidden = true;
  $('jogo').querySelector('h2').textContent = j.nome;
  const p = $('palco'); p.textContent = '';
  if (j.url) {
    const u = new URL(j.url, location.href); u.searchParams.set('sala', sala); u.searchParams.set('nome', eu.n); u.searchParams.set('cor', CORES[eu.c]); u.searchParams.set('chapeu', eu.h); u.searchParams.set('lang', $idioma);
    quadroJogo = document.createElement('iframe'); quadroJogo.title = j.nome; quadroJogo.allow = 'fullscreen; gamepad; autoplay; web-share; clipboard-write'; quadroJogo.src = u.href; quadroJogo.onload = passarBordas; p.append(quadroJogo); quadroJogo.focus();
  } else {
    const d = document.createElement('div'), t = document.createElement('h3'), x = document.createElement('p');
    t.textContent = $t`${j.nome} abre aqui`; x.textContent = $t('Este jogo ainda não foi ligado ao site. O chat continua funcionando com quem ficou no pátio.'); d.append(t, x); p.append(d);
  }
  mostrarPapo(); quadroJogo ? quadroJogo.focus() : $('volta').focus();
  sugerirVirar(j);
  comecarMedida(j.id);
}
// Medição da partida: quantas pessoas de verdade se juntaram e quanto durou. Bot não conta.
let partida = null;
function comecarMedida(jogo) { partida = { jogo, desde: Date.now(), pessoas: 1, grupo: false }; contarUso('jogo-aberto', { jogo }); medirGente(); }
function medirGente() {
  if (!partida || !jogando) return;
  const la = [...gente.values()].filter(p => p.j?.r === jogando.r); partida.pessoas = Math.max(partida.pessoas, la.length + 1);
  if (!la.length || partida.grupo) return;
  partida.grupo = true; if (la.every(p => p.j.t > jogando.t)) contarUso('jogo-em-grupo', { jogo: partida.jogo });   // só quem abriu primeiro avisa, pra contar uma vez por grupo
}
function acabarMedida() {
  if (!partida) return; medirGente();
  const { jogo, desde, pessoas } = partida; partida = null; contarUso('jogo-fechado', { jogo, minutos: Math.round((Date.now() - desde) / 60000), pessoas });
}
setInterval(medirGente, 2000);
addEventListener('pagehide', acabarMedida);
function fecharJogo() {
  if (!jogando) return;
  acabarMedida(); semFileira = false; jogando = null; quadroJogo = null; reuniao = false; abrirChat(false); $('palco').textContent = ''; $('jogo').hidden = true; $('virar').hidden = true; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('papo').hidden = true; document.body.classList.remove('emjogo');
  publicar({ j: null }); tela.focus();
}
addEventListener('message', e => {
  if (!quadroJogo || e.source !== quadroJogo.contentWindow || !e.data) return;
  if (e.data.tipo === 'recreio:sair') return fecharJogo();
  if (e.data.tipo === 'sala:oi') { passarBordas(); avisarSala(true); }
  if (e.data.tipo === 'recreio:chat') { reuniao = !!e.data.aberto; if (reuniao || document.activeElement !== $('msg')) abrirChat(reuniao); }
  if (e.data.tipo === 'sala:enviar' && jogando) publicar.jogo(jogando.r, e.data.para, e.data.d);
  if (e.data.tipo === 'recreio:resultado') {
    const { texto, lugar, venceu } = e.data;
    if (texto) dizer(String(texto).slice(0, 90));
    if (jogando && (Number.isInteger(lugar) || typeof venceu === 'boolean')) {
      const u = { i: novoId(), g: jogando.g, r: jogando.r, l: lugar || 0 }; if (typeof venceu === 'boolean') u.v = venceu;
      registrar(Diario.resultado(u, eu.n, Date.now())); publicar({ u }); contarUso('partida-terminada', { jogo: jogando.g });
    }
  }
});
$('volta').onclick = fecharJogo;

/* ---------- celular deitado ---------- */
// O jogo ocupa a tela até a borda, e só o site sabe onde fica o recorte da câmera: manda as medidas pra ele.
function passarBordas() {
  const b = getComputedStyle($('bordas'));
  try { const r = quadroJogo.contentDocument.documentElement.style; r.setProperty('--bl', b.paddingLeft); r.setProperty('--br', b.paddingRight); r.setProperty('--bb', b.paddingBottom); } catch {}   // jogo de outro site
}
addEventListener('resize', passarBordas);
// No Android o próprio site põe em tela cheia e vira. O iPhone não deixa: lá só dá pra sugerir.
const emPe = matchMedia('(orientation:portrait)'), celular = matchMedia('(hover:none) and (pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
const podeCheia = !!document.fullscreenEnabled, podeVirar = celular && podeCheia && !!screen.orientation?.lock;
const iphone = celular && !podeCheia && /iPhone|iPod/.test(navigator.userAgent), peloIcone = navigator.standalone || matchMedia('(display-mode:standalone)').matches;
let viraT;
function dizerVirar(texto, botao) { $('virar').hidden = false; $('virar').children[1].textContent = texto; $('virar').lastElementChild.textContent = botao; }
function sugerirVirar(j) {
  $('b-cheia').hidden = !podeCheia && !(iphone && !peloIcone); clearTimeout(viraT); $('virar').hidden = true;
  if (!(celular && j.deitado && emPe.matches)) return;
  dizerVirar($t('Este jogo fica melhor com o celular deitado.'), podeVirar ? $t('Virar') : $t('Entendi')); $('virar').lastElementChild.onclick = podeVirar ? telaCheia : fecharVirar;
  viraT = setTimeout(() => { $('virar').hidden = true; }, 9000);
}
function fecharVirar() { $('virar').hidden = true; quadroJogo?.focus(); }
async function telaCheia() {
  $('virar').hidden = true;
  if (!podeCheia) { clearTimeout(viraT); dizerVirar($t('Toque em Compartilhar e em Adicionar à Tela de Início. Pelo ícone, abre em tela cheia.'), $t('Entendi')); $('virar').lastElementChild.onclick = fecharVirar; return; }
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (podeVirar && JOGOS.find(j => j.id === jogando?.g)?.deitado) await screen.orientation.lock('landscape'); }
  } catch {}
  quadroJogo?.focus();
}
$('b-cheia').onclick = telaCheia;
document.addEventListener('fullscreenchange', () => { const t = document.fullscreenElement ? $t('Sair da tela cheia') : $t('Tela cheia'); $('b-cheia').lastElementChild.textContent = t; $('b-cheia').setAttribute('aria-label', t); });
// quem mede a tela só na hora da virada pega o tamanho antigo no iPhone
emPe.addEventListener('change', () => { if (!emPe.matches) { clearTimeout(viraT); $('virar').hidden = true; } for (const ms of [120, 400, 900]) setTimeout(() => { medir(); passarBordas(); }, ms); });

/* ---------- interface ---------- */
const noDedo = matchMedia('(hover:none)').matches;
// Com jogo aberto, cada mensagem aparece por uns segundos e some. Quem está escrevendo vê as últimas quatro.
const NA_TELA = 6000;
let papoT, reuniao = false;                              // reuniao: o jogo pediu o chat aberto
function abrirChat(sim) { document.body.classList.toggle('chat', sim); $('b-chat').setAttribute('aria-expanded', sim); mostrarPapo(); }
$('b-chat').onclick = () => { abrirChat(true); $('msg').focus(); };
$('b-gestos').onclick = () => $('b-gestos').setAttribute('aria-expanded', document.body.classList.toggle('gestos'));
function mostrarPapo() {
  clearTimeout(papoT);
  const p = $('papo'), t = Date.now(), l = document.activeElement === $('msg') ? conversa : conversa.filter(c => t - c[2] < NA_TELA);
  p.hidden = !jogando || !l.length; if (p.hidden) return;
  const antes = [...p.children]; p.replaceChildren(...l.map(c => {
    const pronto = antes.find(e => e.c === c); if (pronto) return pronto;
    const e = criar('p', null, criar('b', c[0] + ': '), c[1]); e.c = c; return e;
  }));
  papoT = setTimeout(mostrarPapo, Math.max(200, Math.min(...l.map(c => c[2] + NA_TELA - t).filter(x => x > 0), NA_TELA)));
}
$('msg').addEventListener('focus', mostrarPapo);
$('msg').addEventListener('blur', e => { if (!jogando || $('fala').contains(e.relatedTarget)) return; if (!reuniao) abrirChat(false); else setTimeout(mostrarPapo); });
$('msg').addEventListener('keydown', e => { if (e.key === 'Escape' && jogando) quadroJogo?.focus(); });
function dizer(t) { t = t.trim(); if (!t) return; falar(eu, t); publicar({ m: { i: novoId(), t } }); }
function gesto(k) { eu.gesto = { k, t: relogio }; publicar({ e: { i: novoId(), k } }); if (k === 'pular') nota(330, .15, .06); }
$('fala').onsubmit = e => { e.preventDefault(); dizer($('msg').value); $('msg').value = ''; if (!jogando) tela.focus(); else if (!reuniao) { abrirChat(false); quadroJogo?.focus(); } };
$('gestos').onclick = e => { const k = e.target.dataset.g; if (k) { gesto(k); tela.focus(); } };
$('b-som').onclick = () => { som = !som; $('b-som').lastElementChild.textContent = som ? $t('Som ligado') : $t('Sem som'); $('b-som').setAttribute('aria-pressed', som); };
const linkDaSala = () => { const u = new URL(location.pathname, location.href); u.searchParams.set('sala', turma); return u.href; };
async function copiarConvite(b, onde) {
  const link = modo === 'servidor' ? linkDaSala() : turma;         // na prévia do Claude só o código funciona
  let ok = true; try { await navigator.clipboard.writeText(link); } catch { ok = false; }
  if (!ok) return avisar($t`Copie e mande: ${link}`, 15);
  contarUso('convite-copiado', { onde });
  b.textContent = $t('Copiado'); setTimeout(rotuloLink, 2000);
}
$('b-link').onclick = e => copiarConvite(e.currentTarget, 'painel'); $('b-convite').onclick = e => { copiarConvite(e.currentTarget, 'faixa'); tela.focus(); };
$('b-chamar').onclick = e => copiarConvite(e.currentTarget, 'roda');
function rotuloLink() { $('b-link').textContent = $('b-convite').textContent = modo === 'servidor' ? $t('Copiar link') : $t('Copiar código'); $('b-convite').hidden = modo === 'sozinho'; $('b-chamar').textContent = $t('Chamar amigos'); }
$('b-mandar').onclick = () => navigator.share({ title: NOME, text: $t`Entra na minha sala do ${NOME}: ${turma}`, url: linkDaSala() }).then(() => contarUso('convite-compartilhado')).catch(() => {});
$('b-sair').onclick = () => { if (modo === 'servidor') location.href = location.pathname; else location.reload(); };
const onde = p => p.j ? $t`jogando ${JOGOS.find(j => j.id === p.j.g).curto || JOGOS.find(j => j.id === p.j.g).nome}` : (z => z?.jogo ? $t`na roda: ${z.jogo.curto || z.jogo.nome}` : p.x > Q.x && p.x < Q.x + Q.w && p.y > Q.y && p.y < Q.y + Q.h ? $t('na quadra') : $t('no pátio'))(zonaDe(p));
function atualizarGente() {
  const l = todos(), temBots = l.some(p => p.bot), n = pessoas().length;
  if (!dentro && turma && !ocupado) mostrarConvite();
  $('b-gente').textContent = modo === 'sozinho' ? $t('Gente') : $t`Sala ${turma}: ${n}`;
  if ($('painel').hidden || $('gente').hidden) return;
  $('gente').textContent = '';
  for (const p of l) { const li = document.createElement('li'), i = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span'); i.style.background = CORES[p.c]; if (p.c === 3) i.style.boxShadow = 'inset 0 0 0 2px ' + TINTA; b.textContent = p === eu ? $t`${p.n} (você)` : p.n; s.textContent = onde(p); li.append(i, b, s); $('gente').append(li); }
  $('bots').hidden = false; $('bots').textContent = temBots ? $t('Tirar os bots') : $t('Colocar bots no pátio');
}
let quemAbriu;
function abrirPainel(qual) {
  const p = $('painel'), igual = !p.hidden && p.dataset.qual === qual; if (igual) return fecharPainel();
  quemAbriu = document.activeElement; p.hidden = false; p.dataset.qual = qual; p.querySelector('h2').textContent = { jogos: $t('Jogos'), gente: $t('Sala'), placar: $t('Placar'), cafe: $t('Pague um café') }[qual];
  $('sala').hidden = qual !== 'gente' || modo === 'sozinho'; $('sala').querySelector('strong').textContent = turma; $('b-mandar').hidden = modo !== 'servidor' || !navigator.share;
  $('lista').hidden = qual !== 'jogos'; $('gente').hidden = $('movimento').hidden = qual !== 'gente'; $('placar').hidden = qual !== 'placar'; $('cafe').hidden = qual !== 'cafe'; mostrarDiario(); p.scrollTop = 0; $('bots').hidden = true; atualizarGente(); $('fecha').focus();
}
function fecharPainel() { $('painel').hidden = true; quemAbriu?.focus(); }
$('b-jogos').onclick = () => { if ($('painel').hidden || $('painel').dataset.qual !== 'jogos') contarUso('lista-aberta'); abrirPainel('jogos'); }; $('b-gente').onclick = () => abrirPainel('gente'); $('b-placar').onclick = () => abrirPainel('placar'); $('fecha').onclick = fecharPainel;
function abrirCafe() { if ($('painel').hidden || $('painel').dataset.qual !== 'cafe') { abrirPainel('cafe'); contarUso('cafe-aberto'); } }
$('pix').value = window.CAFE.pix; $('cafe').querySelector('.quem').textContent = $t`No banco vai aparecer o nome ${window.CAFE.nome}.`;
// em inglês, quem ajuda provavelmente não tem Pix
if ($idioma === 'en') { $('cafe').querySelector('img').hidden = $('b-pix').hidden = $('pix').hidden = true; $('b-bmc').hidden = false; $('b-bmc').href = window.CAFE.link; $('cafe').querySelector('.quem').textContent = $t('Abre o Buy Me a Coffee em outra aba.'); }
$('pix').onfocus = () => $('pix').select();
$('b-pix').onclick = async () => {
  const b = $('b-pix'); let ok = true;
  try { await navigator.clipboard.writeText(window.CAFE.pix); } catch { $('pix').focus(); $('pix').select(); try { ok = document.execCommand('copy'); } catch { ok = false; } }
  if (ok) contarUso('cafe-pix-copiado');
  b.textContent = ok ? $t('Copiado. Cole no app do banco') : $t('Copie o código aqui embaixo'); setTimeout(() => { b.textContent = $t('Copiar código Pix'); }, 4000);
};
function tirarBots() { bots.length = 0; publicar({ bt: null }); atualizarGente(); }
$('bots').onclick = () => {
  const tirar = todos().some(p => p.bot);
  if (bots.length) tirarBots();
  if (botsDeOutros().length) publicar({ sb: novoId() });          // quem colocou recebe o pedido e tira
  else if (!tirar) BOTS.forEach(([n, c, h], i) => bots.push({ n, c, h, x: 800 + i * 130, y: 960, lado: 1, bot: true, time: i % 2, troca: 0, k: 0, gi: 0 }));
  atualizarGente();
};
function miniatura(i) {
  const c = document.createElement('canvas'); c.width = 264; c.height = 200; const k = c.getContext('2d'); k.setTransform(i.e * 2, 0, 0, i.e * 2, 132 - i.x * i.e * 2, 100 - i.y * i.e * 2); k.drawImage(chao, 0, 0);
  [...COISAS].sort((a, z) => a.y - z.y).forEach(o => o.d(k, 1)); return c;
}
// O jogo marcado na entrada. Quem vem da página de um jogo (/?jogo=corrida) já chega com ele; senão, a Gincana, que tem bots e funciona pra quem está só.
let escolhido = [new URLSearchParams(location.search).get('jogo'), 'gincana', JOGOS[0].id].find(id => JOGOS.some(j => j.id === id));
function marcarJogo(id) {
  escolhido = id;
  for (const b of $('qual').children) { const sim = b.dataset.id === id; b.setAttribute('aria-checked', sim); b.tabIndex = sim ? 0 : -1; }
}
function montarFileiras() {
  const fazer = (z, papel, clicar) => {
    const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.dataset.id = z.jogo.id; if (papel) b.setAttribute('role', papel);
    s.textContent = z.jogo.curto || z.jogo.nome; b.append(miniatura({ x: z.x, y: z.y, e: .27 }), s); b.onclick = clicar; return b;
  }, zs = ZONAS.filter(z => z.jogo);
  $('qual').replaceChildren(...zs.map(z => fazer(z, 'radio', () => marcarJogo(z.jogo.id)))); marcarJogo(escolhido);
  $('fileira').querySelector('.jogos').replaceChildren(...zs.map(z => fazer(z, '', () => { irPara(z.jogo.id, 'fileira'); tela.focus(); })));
}
$('qual').onkeydown = e => {
  const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!n) return; e.preventDefault();
  const l = [...$('qual').children], b = l[(l.findIndex(b => b.dataset.id === escolhido) + n + l.length) % l.length]; marcarJogo(b.dataset.id); b.focus();
};
$('b-some').onclick = () => { semFileira = true; tela.focus(); };
function montarLista() {
  montarFileiras();
  const itens = [...ZONAS.filter(z => z.jogo).map(z => ({ id: z.jogo.id, nome: z.jogo.nome, chamada: z.jogo.chamada, x: z.x, y: z.y, px: z.x, py: z.y + 70, e: .27 })),
    { nome: $t('Golzinho'), chamada: $t('Na quadra, sem fila. Encosta na bola pra chutar.'), x: 1000, y: Q.y + Q.h / 2, px: 940, py: Q.y + Q.h / 2, e: .165 },
    { nome: $t('Amarelinha'), chamada: $t('Cada casa toca uma nota.'), x: 965, y: 1086, px: 640, py: 1086, e: .2 }];
  $('lista').textContent = '';
  for (const i of itens) {
    const li = document.createElement('li'), c = miniatura(i), h = document.createElement('h3'), p = document.createElement('p'), b = document.createElement('button');
    h.textContent = i.nome; p.textContent = i.chamada; b.textContent = i.id ? $t('Jogar') : $t('Ir até lá'); b.onclick = () => { if (i.id) irPara(i.id, 'lista'); else { indo = null; mexeu = true; alvo = { x: i.px, y: i.py }; } $('painel').hidden = true; tela.focus(); };
    li.append(c, h, p, b); $('lista').append(li);
  }
}

$('b-bmc').addEventListener('click', () => contarUso('cafe-link'));

/* ---------- entrada ---------- */
$('nome').value = eu.n;
CORES.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', [$t('Amarelo'), $t('Rosa'), $t('Verde-água'), $t('Branco'), $t('Laranja'), $t('Lilás'), $t('Azul'), $t('Azul-escuro')][i]); b.style.setProperty('--c', c); if (i === 3) b.style.filter = 'drop-shadow(0 0 1px #15233f)'; b.innerHTML = '<i></i>'; b.onclick = () => { eu.c = i; marcar(); }; $('cores').append(b); });
function marcar() { [...$('cores').children].forEach((b, i) => b.setAttribute('aria-checked', i === eu.c)); }
marcar();
const provar = n => { eu.h = (eu.h + n + CHAPEUS.length) % CHAPEUS.length; $('ch-nome').textContent = CHAPEUS[eu.h] === 'nenhum' ? $t('sem chapéu') : $t(CHAPEUS[eu.h]); if (n) eu.gesto = { k: 'pular', t: relogio }; };
$('ch-antes').onclick = () => provar(-1); $('ch-depois').onclick = () => provar(1); provar(0);
// Só dá pra entrar numa sala: criando uma, digitando o código ou abrindo o link (/?sala=CÓDIGO).
const LETRAS = 'BCDFGHJKLMNPQRSTVWXZ';                   // sem vogais, pra não sair palavra sem querer
const sortearCodigo = () => [...crypto.getRandomValues(new Uint32Array(4))].map(n => LETRAS[n % LETRAS.length]).join('');
const limparCodigo = t => (/[?&](?:sala|turma)=([^&#\s]+)/.exec(t)?.[1] || t).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32);
const errar = t => { $('erro').textContent = t; };
let ocupado = false;
function lerNome() { eu.n = $('nome').value.trim().slice(0, 14); if (!eu.n) { errar($t('Escreva seu nome primeiro.')); $('nome').focus(); } return eu.n; }
async function tentar(fazer) {
  if (ocupado || !lerNome()) return;
  errar(''); ocupado = true; $('entrada').setAttribute('aria-busy', 'true');
  try { await fazer(); }
  catch (m) { publicar.entrar(null); turma = null; avisar('', 0); errar(m === 'cheio' ? $t('Essa sala está cheia.') : $t('Não consegui conectar. Tente de novo.')); }
  ocupado = false; $('entrada').removeAttribute('aria-busy');
}
for (const b of $('idioma').children) {
  b.setAttribute('aria-pressed', b.lang === $idioma);
  b.onclick = () => { if (b.lang === $idioma) return; try { localStorage.recreio = JSON.stringify({ n: $('nome').value.trim().slice(0, 14), c: eu.c, h: eu.h }); const u = new URL(location.href); u.searchParams.set('jogo', escolhido); history.replaceState(null, '', u); } catch {} $trocarIdioma(b.lang); };
}
const criarSala = jogo => tentar(async () => {
  for (;;) { turma = sortearCodigo(); if (!(await publicar.entrar(turma)).length) break; }
  entrarNoPatio('sala-criada'); if (jogo) irPara(jogo, 'entrada');
});
const entrarComCodigo = () => {
  const c = limparCodigo($('codigo').value); $('codigo').value = c;
  if (!c) { if (lerNome()) { errar($t('Digite o código que te mandaram.')); $('codigo').focus(); } return; }
  tentar(async () => {
    turma = c; const la = await publicar.entrar(c);
    if (la.some(p => p?.n)) return entrarNoPatio('entrou-com-codigo');
    publicar.entrar(null); turma = null;                   // código sem ninguém não abre sala
    errar($t`A sala ${c} não existe.`);
  });
};
function entrarNoPatio(como) {
  let voltou = false; try { voltou = sessionStorage.recreioSala === turma; sessionStorage.recreioSala = turma; } catch {}
  if (!voltou) contarUso(como);                               // recarregar a página não conta de novo
  try { localStorage.recreio = JSON.stringify({ n: eu.n, c: eu.c, h: eu.h }); } catch {}
  try { audio = new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
  if (modo === 'servidor') try { history.replaceState(null, '', linkDaSala()); } catch {}   // recarregar volta pra mesma sala
  const nome = eu.n, usados = new Set(pessoas().slice(1).map(p => p.n.toLowerCase()));   // o placar é por nome, então não pode repetir
  for (let k = 2; usados.has(eu.n.toLowerCase()); k++) eu.n = `${nome.slice(0, 11)} ${k}`;
  dentro = true; eu.gesto = null; eu.x = 900 + Math.random() * 200; eu.y = 955 + Math.random() * 25;
  $('entrada').hidden = true; document.documentElement.classList.add('dentro'); scrollTo(0, 0); $('topo').hidden = $('faixa').hidden = $('doca').hidden = false; rotuloLink(); tela.focus(); pintarChao();
  publicar({ n: eu.n, c: eu.c, h: eu.h, x: Math.round(eu.x), y: Math.round(eu.y) }); atualizarGente();
  registrar({ k: 'e', n: eu.n, t: Date.now() });
  mexeu = false; entrouEm = relogio;
}
function mostrarConvite() {
  $('escolha').hidden = !!turma; $('convidado').hidden = !turma; if (!turma) return;
  const la = pessoas().slice(1).map(p => p.n), [p, b] = $('convidado').children;
  p.textContent = !la.length ? $t('Você recebeu um convite.') : la.length === 1 ? $t`${la[0]} está te esperando.` : la.length < 4 ? $t`${la.slice(0, -1).join(', ')} e ${la.at(-1)} já estão lá.` : $t`${la[0]}, ${la[1]} e mais ${la.length - 2} já estão lá.`;
  b.textContent = $t`Entrar na sala ${turma}`;
}
$('entrada').onsubmit = e => { e.preventDefault(); if (!turma) criarSala(escolhido); else if (!ocupado && lerNome()) { errar(''); entrarNoPatio('entrou-por-convite'); } };
$('b-codigo').onclick = entrarComCodigo;
$('codigo').oninput = () => errar('');
$('codigo').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); entrarComCodigo(); } };
$('nome').onkeydown = e => { if (e.key === 'Enter' && !turma && $('codigo').value.trim()) { e.preventDefault(); entrarComCodigo(); } };
$('b-outra').onclick = () => { publicar.entrar(null); turma = null; avisar('', 0); try { history.replaceState(null, '', location.pathname); } catch {} mostrarConvite(); };
{
  const q = new URLSearchParams(location.search); turma = limparCodigo(q.get('sala') || q.get('turma') || '') || null;
  mostrarAnuncio($('anuncio-entrada'));
  mostrarConvite(); if (turma) publicar.entrar(turma).catch(() => {});   // já conecta, pra mostrar quem está lá
}

/* ---------- controles ---------- */
const MAPA = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', KeyW: 'w', KeyS: 's', KeyA: 'a', KeyD: 'd' };
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('painel').hidden) return fecharPainel();
  if (!dentro || jogando || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.activeElement === $('msg')) { if (e.key === 'Escape') tela.focus(); return; }
  if (!$('painel').hidden) return;
  if (MAPA[e.code]) { teclas.add(MAPA[e.code]); e.preventDefault(); }
  const noChao = document.activeElement === tela || document.activeElement === document.body;
  if (noChao && e.code === 'Space') { e.preventDefault(); if (!e.repeat) gesto('pular'); }
  if (noChao && e.key === 'Enter') { e.preventDefault(); $('msg').focus(); }
});
addEventListener('keyup', e => teclas.delete(MAPA[e.code]));
addEventListener('blur', () => teclas.clear());
let arrasta = false;
const mira = e => { indo = null; mexeu = true; const m = mundo(e.clientX, e.clientY); alvo = { x: lim(m.x, 26, W - 26), y: lim(m.y, PAREDE + 24, H - 14) }; };
tela.addEventListener('pointerdown', e => { if (!dentro) return; if (!$('painel').hidden) $('painel').hidden = true; const m = mundo(e.clientX, e.clientY); if (placar[0]?.v && m.x > MURAL.x && m.x < MURAL.x + MURAL.w && m.y > MURAL.y && m.y < MURAL.y + MURAL.h) return abrirPainel('placar');
  if (Math.abs(m.x - CAFE.x) < 74 && m.y > CAFE.y - 172 && m.y < CAFE.y) return abrirCafe();
  arrasta = true; tela.setPointerCapture(e.pointerId); mira(e); });
tela.addEventListener('pointermove', e => { if (arrasta) mira(e); });
for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => { arrasta = false; });

/* ---------- laço ---------- */
let antes = performance.now(), espelhoG = $('espelho').getContext('2d'), tGente = 0;
function quadro(agora) {
  requestAnimationFrame(quadro);
  let dt = lim((agora - antes) / 1000, .001, .25); antes = agora; relogio += dt;
  if (avisoT < 1e8 && relogio > avisoT) $('aviso').hidden = true;
  if (jogando) return;                                   // com jogo aberto o pátio não desenha nada
  while (dt > 0) { const p = Math.min(dt, 1 / 60); dt -= p; if (dentro) { mover(p); chutar(eu); } moverOutros(p); passoBola(p); pisarCasas(p); camera(p); }
  desenhar(); atualizarRoda();
  if (dentro && !mexeu && relogio - entrouEm > 8 && $('painel').hidden) { mexeu = true; avisar(noDedo ? $t('Toque ou arraste o dedo no chão pra andar.') : $t('Clique no chão ou use as setas pra andar.'), 6); }   // só pra quem ficou parado
  if (!dentro) { const k = espelhoG; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 300, 340); k.translate(150, 312); k.scale(2.7, 2.7); boneco(k, { ...eu, x: 0, anda: false }, relogio); }
  if (relogio - tGente > 1) { tGente = relogio; atualizarGente(); }
}
// aba escondida não desenha, mas a contagem da roda continua valendo
setInterval(() => { if (document.hidden && contagem) atualizarRoda(); }, 500);
pintarChao(); montarLista();
requestAnimationFrame(quadro);
document.fonts.load(`40px "Bagel Fat One"`, 'Recço').then(() => { pintarChao(); montarLista(); }).catch(() => {});
}
