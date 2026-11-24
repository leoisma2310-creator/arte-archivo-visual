import { gsap } from 'gsap';
import { fromTo } from '../ui/anim.js';
import { engine } from '../audio/engine.js';
import { g } from '../audio/glyphs.js';
import { emit, get, on } from '../state.js';
import { getPref, setPref } from '../system/prefs.js';
import { focusSoft } from '../ui/focus.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ic = {
  airplane: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.5v-1.8l-8-5V3.5a1.5 1.5 0 0 0-3 0v5.2l-8 5v1.8l8-2.4v5.1l-2.2 1.6v1.4l3.7-1 3.7 1v-1.4L13 18.2v-5.1z" fill="currentColor"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.5 9 16.3a4.2 4.2 0 0 1 6 0zm-5-5.2-1.7-1.8a9.5 9.5 0 0 1 13.4 0L17 14.3a7 7 0 0 0-10 0zM3.6 10.7 2 9a14 14 0 0 1 20 0l-1.6 1.7a11.7 11.7 0 0 0-16.8 0z" fill="currentColor"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a5.5 5.5 0 0 0-5.5 5.5v4.2L4.8 15.5v1h14.4v-1l-1.7-2.8V8.5A5.5 5.5 0 0 0 12 3zm-2 15a2 2 0 0 0 4 0z" fill="currentColor"/></svg>',
  torch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8v4l-2 3v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V9L8 6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="13" r="1.3" fill="currentColor"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="2.6 2.6"/></svg>',
  sunLow: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',
  sunHigh: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="12" y1="2.5" x2="12" y2="4.8" transform="rotate(${a} 12 12)"/>`).join('') + '</g></svg>'
};

/**
 * Centro de control (R9): se abre deslizando desde el borde inferior (inicio y bloqueo),
 * con la tecla C, el botón exterior o el menú del botón flotante. Se cierra deslizando abajo,
 * tocando fuera o con Esc.
 */
export function createControlCenter(screen) {
  screen.insertAdjacentHTML('beforeend', `
    <div class="cc-edge" aria-hidden="true"></div>
    <div class="cc-scrim" hidden></div>
    <section class="cc" hidden role="dialog" aria-label="Centro de control">
      <div class="cc-grab" aria-hidden="true"></div>
      <div class="cc-toggles">
        <button class="cc-toggle" data-pref="airplane" type="button" aria-label="Modo avión">${ic.airplane}</button>
        <button class="cc-toggle" data-pref="wifi" type="button" aria-label="Wi-Fi">${ic.wifi}</button>
        <button class="cc-toggle" data-pref="sfx" type="button" aria-label="Sonidos de interfaz">${ic.bell}</button>
      </div>
      <label class="cc-slider">${ic.sunLow}<input class="np-range cc-bright" type="range" min="20" max="100" aria-label="Brillo">${ic.sunHigh}</label>
      <div class="cc-music">
        <div class="cc-track"><strong>Sin reproducción</strong><small></small></div>
        <div class="cc-controls">
          <button type="button" class="cc-prev" aria-label="Anterior">${g.prev}</button>
          <button type="button" class="cc-play" aria-label="Reproducir">${g.play}</button>
          <button type="button" class="cc-next" aria-label="Siguiente">${g.next}</button>
        </div>
        <label class="cc-slider">${g.volLow}<input class="np-range cc-vol" type="range" min="0" max="100" aria-label="Volumen">${g.volHigh}</label>
      </div>
      <div class="cc-shortcuts">
        <button class="cc-short" data-pref="flashlight" type="button" aria-label="Linterna">${ic.torch}</button>
        <button class="cc-short" data-app="photos" type="button" aria-label="Fotos">${ic.camera}</button>
        <button class="cc-short" data-app="settings" type="button" aria-label="Ajustes">${ic.settings}</button>
      </div>
    </section>`);

  const el = screen.querySelector('.cc');
  const scrim = screen.querySelector('.cc-scrim');
  const edge = screen.querySelector('.cc-edge');
  const $ = (s) => el.querySelector(s);
  let isOpen = false;

  // ---- Pintar ----
  const setFill = (input) => input.style.setProperty('--p', `${((input.value - input.min) / (input.max - input.min)) * 100}%`);
  const paintToggles = () => {
    el.querySelectorAll('[data-pref]').forEach((b) => {
      const on = Boolean(getPref(b.dataset.pref));
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    const br = $('.cc-bright');
    br.value = Math.round(getPref('brightness') * 100);
    setFill(br);
  };
  const paintMusic = () => {
    const { track, playing, volume } = engine.state;
    $('.cc-track strong').textContent = track?.title ?? 'Sin reproducción';
    $('.cc-track small').textContent = track?.artist ?? '';
    $('.cc-play').innerHTML = playing ? g.pause : g.play;
    $('.cc-play').setAttribute('aria-label', playing ? 'Pausa' : 'Reproducir');
    el.querySelectorAll('.cc-controls button').forEach((b) => { b.disabled = !track; });
    const vol = $('.cc-vol');
    vol.value = Math.round(volume * 100);
    setFill(vol);
  };
  ['airplane', 'wifi', 'sfx', 'flashlight', 'brightness'].forEach((k) => on(`pref:${k}`, paintToggles));
  on('audio:track', paintMusic);
  on('audio:state', paintMusic);
  on('audio:volume', paintMusic);

  // ---- Controles ----
  el.addEventListener('click', (e) => {
    const pref = e.target.closest('[data-pref]');
    if (pref) { setPref(pref.dataset.pref, !getPref(pref.dataset.pref)); return; }
    const app = e.target.closest('[data-app]');
    if (app) { close(); emit('app:launch', { id: app.dataset.app, params: {} }); }
  });
  $('.cc-bright').addEventListener('input', (e) => { setPref('brightness', e.target.value / 100); setFill(e.target); });
  $('.cc-vol').addEventListener('input', (e) => { engine.setVolume(e.target.value / 100); setFill(e.target); });
  $('.cc-play').addEventListener('click', () => engine.toggle());
  $('.cc-prev').addEventListener('click', () => engine.prev());
  $('.cc-next').addEventListener('click', () => engine.next());
  scrim.addEventListener('click', () => close());

  // ---- Abrir / cerrar ----
  const H = () => el.offsetHeight || screen.clientHeight * 0.6;
  function open({ fromY } = {}) {
    if (isOpen) return;
    isOpen = true;
    el.hidden = false;
    scrim.hidden = false;
    paintToggles();
    paintMusic();
    gsap.killTweensOf([el, scrim]);
    if (reduced()) { gsap.set(el, { y: 0 }); gsap.set(scrim, { opacity: 1 }); }
    else {
      fromTo(el, { y: fromY ?? H() }, { y: 0, duration: 0.4, ease: 'expo.out' });
      gsap.to(scrim, { opacity: 1, duration: 0.3 });
    }
    setTimeout(() => { if (isOpen) { gsap.killTweensOf([el, scrim]); gsap.set(el, { y: 0 }); gsap.set(scrim, { opacity: 1 }); } }, 450);
    focusSoft($('.cc-toggle'));
    emit('cc:change', true);
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    gsap.killTweensOf([el, scrim]);
    if (!reduced()) {
      gsap.to(el, { y: H(), duration: 0.3, ease: 'power2.in' });
      gsap.to(scrim, { opacity: 0, duration: 0.3 });
    }
    setTimeout(() => { if (!isOpen) { el.hidden = true; scrim.hidden = true; gsap.set(scrim, { opacity: 0 }); } }, reduced() ? 0 : 320);
    emit('cc:change', false);
  }

  // ---- Gesto desde el borde inferior ----
  let drag = null;
  edge.addEventListener('pointerdown', (e) => {
    drag = { y: e.clientY, t: performance.now() };
    edge.setPointerCapture(e.pointerId);
    el.hidden = false;
    scrim.hidden = false;
    paintToggles();
    paintMusic();
    gsap.set(el, { y: H() });
  });
  edge.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dy = Math.min(0, e.clientY - drag.y);
    const h = H();
    gsap.set(el, { y: Math.max(0, h + dy) });
    gsap.set(scrim, { opacity: Math.min(1, -dy / h) });
  });
  const endEdge = (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    const v = dy / (performance.now() - drag.t);
    drag = null;
    if (dy < -H() * 0.25 || v < -0.4) open({ fromY: gsap.getProperty(el, 'y') });
    else { el.hidden = true; scrim.hidden = true; }
  };
  edge.addEventListener('pointerup', endEdge);
  edge.addEventListener('pointercancel', endEdge);

  // Deslizar hacia abajo sobre el panel lo cierra
  let down = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('input, button')) return;
    down = { y: e.clientY, t: performance.now(), active: false };
  });
  el.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dy = e.clientY - down.y;
    if (!down.active) { if (dy < 8) return; down.active = true; el.setPointerCapture(e.pointerId); }
    gsap.set(el, { y: Math.max(0, dy) });
  });
  const endDown = (e) => {
    if (!down) return;
    const dy = e.clientY - down.y;
    const v = dy / (performance.now() - down.t);
    const active = down.active;
    down = null;
    if (!active) return;
    if (dy > 80 || v > 0.5) close();
    else gsap.to(el, { y: 0, duration: 0.25, ease: 'power2.out' });
  };
  el.addEventListener('pointerup', endDown);
  el.addEventListener('pointercancel', endDown);

  // El borde solo responde en el inicio y el bloqueo (en apps, deslizar arriba cierra la app)
  const syncEdge = () => { edge.hidden = Boolean(get('app')) && get('lock') === 'unlocked'; edge.classList.toggle('over-lock', get('lock') === 'locked'); };
  on('app:change', syncEdge);
  on('lock:change', (s) => { syncEdge(); if (s === 'off') close(); });
  syncEdge();

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if ((e.key === 'c' || e.key === 'C') && !e.ctrlKey && !e.metaKey && !e.target.closest?.('input, textarea') && get('lock') !== 'off') {
      e.preventDefault();
      isOpen ? close() : open();
    }
  }, true);

  return { open, close, toggle: () => (isOpen ? close() : open()), get isOpen() { return isOpen; } };
}
