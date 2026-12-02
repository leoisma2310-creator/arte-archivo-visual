import { emit } from '../state.js';

/**
 * Motor de audio global (R5): un único <audio> que sigue sonando aunque se cierre la app,
 * con cola, aleatorio, repetir, volumen (GainNode, porque iOS ignora audio.volume),
 * analizador para visualizaciones y Media Session (teclas multimedia / pantalla de bloqueo real).
 *
 * Eventos: audio:track, audio:state, audio:time, audio:volume, audio:modes, audio:error
 */
const VOL_KEY = 'arte:volume';
const audio = new Audio();
audio.preload = 'auto';

let ctx = null;
let gain = null;
let analyser = null;
let queue = [];
let order = [];
let pos = 0;
let shuffle = false;
let repeat = 'off'; // 'off' | 'all' | 'one'
let volume = Number(localStorage.getItem(VOL_KEY) ?? 0.8);
const holds = new Set(); // motivos de pausa temporal (p. ej. un video)
let resumeAfterHold = false;
audio.volume = volume;

const current = () => queue[order[pos]] ?? null;

function ensureGraph() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC();
    const source = ctx.createMediaElementSource(audio);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
    gain = ctx.createGain();
    gain.gain.value = volume;
    audio.volume = 1;
    source.connect(analyser);
    analyser.connect(gain);
    gain.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

function shuffled(n, first) {
  const rest = [...Array(n).keys()].filter((i) => i !== first);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [first, ...rest];
}

function load() {
  const t = current();
  if (!t) return;
  audio.src = t.src;
  emit('audio:track', { track: t, index: pos, length: order.length });
  emit('audio:time', { current: 0, duration: NaN });
  updateMediaSession(t);
}

function play() {
  if (!current()) return;
  if (holds.size) { resumeAfterHold = true; return; }
  ensureGraph();
  ctx?.resume();
  audio.play().catch((err) => { if (err.name !== 'AbortError') emit('audio:error', err); });
}

function pause() { audio.pause(); }

function next(auto = false) {
  if (!order.length) return;
  const wasPlaying = !audio.paused || auto;
  if (pos < order.length - 1) pos++;
  else if (repeat === 'all') {
    pos = 0;
    if (shuffle) order = shuffled(queue.length, Math.floor(Math.random() * queue.length));
  } else {
    // fin de la cola
    audio.pause();
    audio.currentTime = 0;
    emit('audio:state', { playing: false, ended: true });
    return;
  }
  load();
  if (wasPlaying) play();
}

function prev() {
  if (!order.length) return;
  if (audio.currentTime > 3 || pos === 0) { audio.currentTime = 0; return; }
  const wasPlaying = !audio.paused;
  pos--;
  load();
  if (wasPlaying) play();
}

// ---------- Eventos del elemento ----------
audio.addEventListener('play', () => { emit('audio:state', { playing: true }); setPlaybackState('playing'); });
audio.addEventListener('pause', () => { emit('audio:state', { playing: false }); setPlaybackState('paused'); });
audio.addEventListener('timeupdate', () => emit('audio:time', { current: audio.currentTime, duration: audio.duration }));
audio.addEventListener('loadedmetadata', () => { emit('audio:time', { current: audio.currentTime, duration: audio.duration }); updatePosition(); });
audio.addEventListener('ended', () => {
  if (repeat === 'one') { audio.currentTime = 0; play(); }
  else next(true);
});
audio.addEventListener('error', () => {
  if (!audio.src) return;
  emit('audio:error', audio.error);
  setTimeout(() => next(true), 1200); // pista rota: salta a la siguiente
});

// ---------- Media Session ----------
function updateMediaSession(t) {
  if (!('mediaSession' in navigator)) return;
  const artwork = t.coverUrl
    ? [{ src: new URL(t.coverUrl, location.href).href, sizes: '600x600', type: t.coverUrl.endsWith('.svg') ? 'image/svg+xml' : 'image/jpeg' }]
    : [];
  navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist || '', album: t.albumTitle || 'Vault', artwork });
}
function setPlaybackState(s) { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = s; }
function updatePosition() {
  if (!('mediaSession' in navigator) || !Number.isFinite(audio.duration)) return;
  try { navigator.mediaSession.setPositionState({ duration: audio.duration, position: audio.currentTime, playbackRate: 1 }); } catch {}
}
if ('mediaSession' in navigator) {
  const h = {
    play: () => play(),
    pause: () => pause(),
    previoustrack: () => prev(),
    nexttrack: () => next(),
    seekto: (d) => { audio.currentTime = d.seekTime; updatePosition(); },
    seekbackward: (d) => { audio.currentTime = Math.max(0, audio.currentTime - (d.seekOffset || 10)); },
    seekforward: (d) => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + (d.seekOffset || 10)); }
  };
  for (const [k, fn] of Object.entries(h)) { try { navigator.mediaSession.setActionHandler(k, fn); } catch {} }
}

// ---------- Duraciones (para listas) ----------
const durations = new Map();
function getDuration(track) {
  if (durations.has(track.src)) return durations.get(track.src);
  const p = new Promise((resolve) => {
    const a = new Audio();
    a.preload = 'metadata';
    a.onloadedmetadata = () => resolve(a.duration);
    a.onerror = () => resolve(NaN);
    a.src = track.src;
  });
  durations.set(track.src, p);
  return p;
}

// ---------- API pública ----------
export const engine = {
  /** Reproduce una lista desde `start`. Con { shuffle: true } mezcla manteniendo la primera. */
  playQueue(list, start = 0, opts = {}) {
    if (!list.length) return;
    queue = list.slice();
    if (opts.shuffle !== undefined) shuffle = opts.shuffle;
    if (shuffle) {
      order = shuffled(queue.length, opts.shuffle && start === 0 ? Math.floor(Math.random() * queue.length) : start);
    } else {
      order = [...queue.keys()];
    }
    pos = shuffle ? 0 : start;
    emit('audio:modes', { shuffle, repeat });
    load();
    play();
  },
  /** Si la pista ya es la actual, no reinicia: solo asegura que suene. */
  playTrackIn(list, start) {
    const t = current();
    if (t && t.id === list[start]?.id && queue.length === list.length && queue.every((q, i) => q.id === list[i].id)) {
      if (audio.paused) play();
      return;
    }
    this.playQueue(list, start, { shuffle: false });
  },
  play,
  pause,
  toggle() { if (audio.paused) play(); else pause(); },
  next: () => next(false),
  prev,
  seek(t) { if (Number.isFinite(audio.duration)) { audio.currentTime = Math.max(0, Math.min(audio.duration, t)); updatePosition(); } },
  setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    if (gain) gain.gain.value = volume; else audio.volume = volume;
    localStorage.setItem(VOL_KEY, String(volume));
    emit('audio:volume', volume);
  },
  setShuffle(on) {
    shuffle = on;
    const idx = order[pos] ?? 0;
    if (queue.length) {
      order = on ? shuffled(queue.length, idx) : [...queue.keys()];
      pos = on ? 0 : idx;
    }
    emit('audio:modes', { shuffle, repeat });
    const t = current();
    if (t) emit('audio:track', { track: t, index: pos, length: order.length });
  },
  cycleRepeat() {
    repeat = { off: 'all', all: 'one', one: 'off' }[repeat];
    emit('audio:modes', { shuffle, repeat });
  },
  /** Pausa temporal por otro medio (video). Se reanuda al soltar si estaba sonando. */
  hold(reason) {
    if (!holds.size) resumeAfterHold = !audio.paused;
    holds.add(reason);
    pause();
  },
  release(reason) {
    holds.delete(reason);
    if (!holds.size && resumeAfterHold) { resumeAfterHold = false; play(); }
  },
  getDuration,
  /** Analizador de Web Audio (crea el grafo si hace falta). */
  get analyser() { ensureGraph(); return analyser; },
  get state() {
    return {
      track: current(),
      playing: !audio.paused,
      current: audio.currentTime,
      duration: audio.duration,
      volume,
      shuffle,
      repeat,
      index: pos,
      length: order.length
    };
  },
  get currentTime() { return audio.currentTime; },
  get duration() { return audio.duration; }
};

if (import.meta.env.DEV) window.__engine = engine;
