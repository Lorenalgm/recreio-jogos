// Som no celular, igual no pátio e nos jogos. Carrega antes de tudo.
// O Safari do iPhone só libera o som quando o dedo SOLTA a tela, para o som quando chega ligação ou a aba some,
// e trata som de página como toque de aviso, que a chave de silencioso corta. Aqui a gente cuida dos três.
(() => {
  const Real = window.AudioContext || window.webkitAudioContext;
  if (!Real) return;
  const abertos = [];
  window.AudioContext = window.webkitAudioContext = class extends Real { constructor(...a) { super(...a); abertos.push(this); } };
  const sessao = navigator.audioSession, iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  try { if (sessao) sessao.type = 'playback'; } catch {}
  let mudo;
  function mudinho() {                                    // iPhone antigo, sem audioSession: um som vazio tocando faz o mesmo efeito
    const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), t = (p, s) => { for (let i = 0; i < s.length; i++) b[p + i] = s.charCodeAt(i); };
    t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true);
    const a = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); a.loop = true; a.setAttribute('playsinline', ''); return a;
  }
  const acordar = () => {
    for (const c of abertos) if (c.state !== 'running' && c.state !== 'closed') c.resume().catch(() => {});
    if (iOS && !sessao && abertos.length) { mudo ||= mudinho(); if (mudo.paused) mudo.play().catch(() => {}); }
  };
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, acordar, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) mudo?.pause(); else acordar(); });
})();
