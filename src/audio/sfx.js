import { on } from '../state.js';
import { getPref } from '../system/prefs.js';

/**
 * Sonidos de interfaz (R10): bloqueo, desbloqueo, teclado, obturador, error.
 * Se decodifican al cargar pero no suenan hasta la primera interacción (política de autoplay).
 * Respetan Ajustes › Sonidos, el interruptor de silencio y el modo avión.
 */
const NAMES = ['lock', 'unlock', 'key', 'shutter', 'open', 'error'];
const base = `${import.meta.env.BASE_URL}sfx/`;
const buffers = {};
let ctx = null;
let ready = false;

export function initSfx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  NAMES.forEach((n) => {
    fetch(`${base}${n}.wav`)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((buf) => { buffers[n] = buf; })
      .catch(() => {});
  });
  const activate = () => { ready = true; ctx.resume(); };
  window.addEventListener('pointerdown', activate, { once: true, capture: true });
  window.addEventListener('keydown', activate, { once: true, capture: true });

  on('sfx', (name) => {
    if (!ready || !getPref('sfx') || getPref('airplane') || !buffers[name]) return;
    ctx.resume();
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = 0.55;
    src.buffer = buffers[name];
    src.connect(gain).connect(ctx.destination);
    src.start();
  });
}
