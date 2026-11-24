import { focusSoft } from '../../ui/focus.js';
import { gsap } from 'gsap';
import { fromTo } from '../../ui/anim.js';
import { engine } from '../../audio/engine.js';
import { fmtTime } from '../../audio/library.js';
import { g } from '../../audio/glyphs.js';
import { on, emit } from '../../state.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Pantalla "Ahora suena" (R4.2): hoja que sube desde abajo. */
export function createNowPlaying(host) {
  const el = document.createElement('section');
  el.className = 'np';
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Ahora suena');
  el.innerHTML = `
    <button class="np-close" type="button" aria-label="Cerrar Ahora suena">${g.chevronDown}</button>
    <div class="np-art"><div class="np-art-inner"><img alt=""><span class="np-art-empty">${g.note}</span></div></div>
    <div class="np-scrub">
      <input class="np-range np-progress" type="range" min="0" max="1000" value="0" step="1" aria-label="Posición">
      <div class="np-times"><span class="np-cur">0:00</span><span class="np-rem">-0:00</span></div>
    </div>
    <div class="np-meta"><strong class="np-title">Sin reproducción</strong><span class="np-sub"></span></div>
    <div class="np-controls">
      <button class="np-btn np-prev" type="button" aria-label="Anterior">${g.prev}</button>
      <button class="np-btn np-play" type="button" aria-label="Reproducir">${g.play}</button>
      <button class="np-btn np-next" type="button" aria-label="Siguiente">${g.next}</button>
    </div>
    <div class="np-volume">${g.volLow}<input class="np-range np-vol" type="range" min="0" max="100" step="1" aria-label="Volumen">${g.volHigh}</div>
    <div class="np-modes">
      <button class="np-mode np-repeat" type="button" aria-label="Repetir">${g.repeat}<span class="np-one">1</span></button>
      <span class="np-queue"></span>
      <button class="np-mode np-shuffle" type="button" aria-label="Aleatorio">${g.shuffle}</button>
    </div>`;
  host.append(el);

  const $ = (s) => el.querySelector(s);
  const progress = $('.np-progress');
  const vol = $('.np-vol');
  const art = $('.np-art-inner');
  let seeking = false;
  let raf = 0;
  let isOpen = false;

  const setFill = (input, p) => input.style.setProperty('--p', `${Math.max(0, Math.min(1, p)) * 100}%`);

  // ---- Pintar estado ----
  const paintTrack = () => {
    const { track, index, length } = engine.state;
    const img = $('.np-art img');
    if (track?.coverUrl) { img.src = track.coverUrl; img.hidden = false; } else { img.removeAttribute('src'); img.hidden = true; }
    $('.np-title').textContent = track?.title ?? 'Sin reproducción';
    $('.np-sub').textContent = track ? [track.artist, track.albumTitle].filter(Boolean).join(' — ') : '';
    $('.np-queue').textContent = track && length > 1 ? `${index + 1} de ${length}` : '';
  };
  const paintState = () => {
    const { playing } = engine.state;
    const btn = $('.np-play');
    btn.innerHTML = playing ? g.pause : g.play;
    btn.setAttribute('aria-label', playing ? 'Pausa' : 'Reproducir');
    el.classList.toggle('is-playing', playing);
    if (!reduced()) gsap.to(art, { scale: playing ? 1 : 0.84, duration: 0.5, ease: playing ? 'back.out(1.6)' : 'power2.out' });
  };
  const paintTime = () => {
    if (seeking) return;
    const cur = engine.currentTime;
    const dur = engine.duration;
    const p = Number.isFinite(dur) && dur > 0 ? cur / dur : 0;
    progress.value = Math.round(p * 1000);
    setFill(progress, p);
    $('.np-cur').textContent = fmtTime(cur);
    $('.np-rem').textContent = `-${fmtTime(Number.isFinite(dur) ? dur - cur : NaN)}`;
  };
  const paintVolume = () => { const v = engine.state.volume; vol.value = Math.round(v * 100); setFill(vol, v); };
  const paintModes = () => {
    const { shuffle, repeat } = engine.state;
    $('.np-shuffle').classList.toggle('on', shuffle);
    $('.np-shuffle').setAttribute('aria-pressed', shuffle);
    $('.np-repeat').classList.toggle('on', repeat !== 'off');
    $('.np-repeat').classList.toggle('one', repeat === 'one');
    $('.np-repeat').setAttribute('aria-label', { off: 'Repetir: no', all: 'Repetir: todo', one: 'Repetir: una' }[repeat]);
  };

  const loop = () => { paintTime(); raf = requestAnimationFrame(loop); };

  const offs = [
    on('audio:track', () => { paintTrack(); paintTime(); }),
    on('audio:state', paintState),
    on('audio:time', paintTime),
    on('audio:volume', paintVolume),
    on('audio:modes', paintModes)
  ];

  // ---- Controles ----
  $('.np-play').addEventListener('click', () => engine.toggle());
  $('.np-next').addEventListener('click', () => engine.next());
  $('.np-prev').addEventListener('click', () => engine.prev());
  $('.np-shuffle').addEventListener('click', () => engine.setShuffle(!engine.state.shuffle));
  $('.np-repeat').addEventListener('click', () => engine.cycleRepeat());
  $('.np-close').addEventListener('click', () => close());

  progress.addEventListener('input', () => {
    seeking = true;
    const p = progress.value / 1000;
    setFill(progress, p);
    const dur = engine.duration;
    if (Number.isFinite(dur)) {
      $('.np-cur').textContent = fmtTime(p * dur);
      $('.np-rem').textContent = `-${fmtTime(dur - p * dur)}`;
    }
  });
  progress.addEventListener('change', () => {
    const dur = engine.duration;
    if (Number.isFinite(dur)) engine.seek((progress.value / 1000) * dur);
    seeking = false;
  });
  vol.addEventListener('input', () => engine.setVolume(vol.value / 100));

  // Arrastrar hacia abajo desde la portada o la cabecera cierra la hoja
  let drag = null;
  el.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.np-art, .np-close')) return;
    drag = { y: e.clientY, t: performance.now(), active: false };
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (!drag.active) { if (dy < 8) return; drag.active = true; el.setPointerCapture(e.pointerId); }
    gsap.set(el, { y: Math.max(0, dy) });
  });
  const endDrag = (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    const v = dy / (performance.now() - drag.t);
    const active = drag.active;
    drag = null;
    if (!active) return;
    if (dy > 120 || v > 0.6) close();
    else gsap.to(el, { y: 0, duration: 0.3, ease: 'power2.out' });
  };
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);

  function open({ instant = false } = {}) {
    if (isOpen) return;
    isOpen = true;
    el.hidden = false;
    paintTrack(); paintState(); paintTime(); paintVolume(); paintModes();
    if (!engine.state.playing) gsap.set(art, { scale: 0.84 });
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
    emit('statusbar:style', 'dark');
    if (instant || reduced()) gsap.set(el, { yPercent: 0, y: 0 });
    else {
      fromTo(el, { yPercent: 100, y: 0 }, { yPercent: 0, duration: 0.45, ease: 'expo.out' });
      setTimeout(() => { if (isOpen) { gsap.killTweensOf(el); gsap.set(el, { yPercent: 0, y: 0 }); } }, 480);
    }
    focusSoft($('.np-play'));
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    cancelAnimationFrame(raf);
    const done = () => { if (!isOpen) { el.hidden = true; gsap.set(el, { clearProps: 'transform' }); } };
    if (reduced()) { done(); return; }
    gsap.to(el, { yPercent: 100, y: 0, duration: 0.35, ease: 'power2.in' });
    setTimeout(done, 380);
  }

  return {
    open,
    close,
    get isOpen() { return isOpen; },
    destroy() { cancelAnimationFrame(raf); offs.forEach((off) => off()); }
  };
}
