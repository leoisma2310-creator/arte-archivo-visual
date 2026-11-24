import { focusSoft } from '../../ui/focus.js';
import { gsap } from 'gsap';
import { fromTo } from '../../ui/anim.js';
import { engine } from '../../audio/engine.js';
import { fmtTime } from '../../audio/library.js';
import { g } from '../../audio/glyphs.js';
import { emit, get, on, set } from '../../state.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFramed = () => !window.matchMedia('(max-width: 767px)').matches; // en móvil real no hay marco
const icon = {
  back15: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 5a9 9 0 1 1-9 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M14 1.5 10 5l4 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><text x="14" y="17.5" font-size="8" text-anchor="middle" fill="currentColor" font-family="Helvetica,Arial,sans-serif" font-weight="700">15</text></svg>',
  fwd15: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 5a9 9 0 1 0 9 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m14 1.5 4 3.5-4 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><text x="14" y="17.5" font-size="8" text-anchor="middle" fill="currentColor" font-family="Helvetica,Arial,sans-serif" font-weight="700">15</text></svg>',
  rotate: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 9a8 8 0 0 1 0 6M4 15a8 8 0 0 1 0-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/**
 * Reproductor de video (R6): controles estilo iOS 9 que se ocultan solos,
 * giro del teléfono a horizontal (con marco) o pantalla completa real (móvil / botón).
 * Mientras hay un video abierto, la música queda en pausa y se reanuda al cerrar (CA6.1).
 */
export function createVideoPlayer(host) {
  const phone = document.querySelector('#phone');
  const el = document.createElement('div');
  el.className = 'vp';
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Reproductor de video');
  el.innerHTML = `
    <video playsinline preload="metadata"></video>
    <div class="vp-ui">
      <div class="vp-top">
        <button class="vp-done" type="button">Listo</button>
        <span class="vp-cur">0:00</span>
        <input class="np-range vp-scrub" type="range" min="0" max="1000" value="0" aria-label="Posición del video">
        <span class="vp-rem">-0:00</span>
        <button class="vp-icon vp-rotate" type="button" aria-label="Girar a horizontal">${icon.rotate}</button>
      </div>
      <div class="vp-bottom">
        <button class="vp-icon vp-back" type="button" aria-label="Retroceder 15 segundos">${icon.back15}</button>
        <button class="vp-icon vp-play" type="button" aria-label="Reproducir">${g.play}</button>
        <button class="vp-icon vp-fwd" type="button" aria-label="Avanzar 15 segundos">${icon.fwd15}</button>
        <button class="vp-icon vp-full" type="button" aria-label="Pantalla completa">${icon.full}</button>
      </div>
    </div>`;
  host.append(el);

  const video = el.querySelector('video');
  const scrub = el.querySelector('.vp-scrub');
  const $ = (s) => el.querySelector(s);
  let isOpen = false;
  let landscape = false;
  let hideTimer = 0;
  let seeking = false;
  let current = null;

  // ---- Interfaz ----
  const showUI = (autoHide = true) => {
    el.classList.remove('vp-hide-ui');
    clearTimeout(hideTimer);
    if (autoHide && !video.paused) hideTimer = setTimeout(() => el.classList.add('vp-hide-ui'), 2600);
  };
  const paintPlay = () => {
    $('.vp-play').innerHTML = video.paused ? g.play : g.pause;
    $('.vp-play').setAttribute('aria-label', video.paused ? 'Reproducir' : 'Pausa');
  };
  const paintTime = () => {
    if (seeking) return;
    const d = video.duration;
    const p = Number.isFinite(d) && d > 0 ? video.currentTime / d : 0;
    scrub.value = Math.round(p * 1000);
    scrub.style.setProperty('--p', `${p * 100}%`);
    $('.vp-cur').textContent = fmtTime(video.currentTime);
    $('.vp-rem').textContent = `-${fmtTime(Number.isFinite(d) ? d - video.currentTime : NaN)}`;
  };

  video.addEventListener('play', () => { engine.hold('video'); paintPlay(); showUI(); emit('video:play', current); });
  video.addEventListener('pause', () => { paintPlay(); showUI(false); });
  video.addEventListener('timeupdate', paintTime);
  video.addEventListener('loadedmetadata', paintTime);
  video.addEventListener('ended', () => { showUI(false); });

  $('.vp-play').addEventListener('click', () => toggle());
  $('.vp-back').addEventListener('click', () => { video.currentTime = Math.max(0, video.currentTime - 15); showUI(); });
  $('.vp-fwd').addEventListener('click', () => { video.currentTime = Math.min(video.duration || 0, video.currentTime + 15); showUI(); });
  $('.vp-done').addEventListener('click', () => close());
  $('.vp-rotate').addEventListener('click', () => (isFramed() ? setLandscape(!landscape) : fullscreen()));
  $('.vp-full').addEventListener('click', () => fullscreen());
  scrub.addEventListener('input', () => {
    seeking = true;
    scrub.style.setProperty('--p', `${scrub.value / 10}%`);
    const d = video.duration;
    if (Number.isFinite(d)) $('.vp-cur').textContent = fmtTime((scrub.value / 1000) * d);
    showUI(false);
  });
  scrub.addEventListener('change', () => {
    if (Number.isFinite(video.duration)) video.currentTime = (scrub.value / 1000) * video.duration;
    seeking = false;
    showUI();
  });
  // Tocar el video muestra/oculta los controles
  video.addEventListener('click', () => {
    if (el.classList.contains('vp-hide-ui')) showUI();
    else { el.classList.add('vp-hide-ui'); clearTimeout(hideTimer); }
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') showUI(); });

  function toggle() {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function fullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen?.(); return; }
    if (el.requestFullscreen) {
      el.requestFullscreen().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen(); // iOS Safari
    }
  }

  // ---- Girar el teléfono (solo con marco, en escritorio) ----
  function setLandscape(on) {
    if (on === landscape) return;
    landscape = on;
    set('landscape', on);
    el.classList.toggle('vp-landscape', on);
    phone.classList.toggle('is-landscape', on);
    $('.vp-rotate').setAttribute('aria-label', on ? 'Volver a vertical' : 'Girar a horizontal');
    emit('statusbar:style', on ? 'hidden' : 'light');
    const r = phone.getBoundingClientRect();
    const fit = on ? Math.min(1, (window.innerWidth - 48) / r.height, (window.innerHeight - 40) / r.width) : 1;
    const props = { rotation: on ? -90 : 0, scale: fit };
    gsap.killTweensOf(phone);
    if (reduced()) gsap.set(phone, props);
    else gsap.to(phone, { ...props, duration: 0.6, ease: 'power3.inOut' });
    setTimeout(() => { gsap.killTweensOf(phone); gsap.set(phone, on ? props : { clearProps: 'transform' }); }, 650);
    showUI();
  }

  // ---- Abrir / cerrar ----
  function open(item) {
    current = item;
    isOpen = true;
    el.hidden = false;
    video.src = item.src;
    if (item.poster) video.poster = item.poster; else video.removeAttribute('poster');
    emit('statusbar:style', 'light');
    fromTo(el, { opacity: 0 }, { opacity: 1, duration: reduced() ? 0 : 0.25 });
    paintPlay();
    paintTime();
    showUI(false);
    video.play().catch(() => {}); // el toque que abrió el video cuenta como gesto del usuario
    focusSoft($('.vp-play'));
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    video.pause();
    if (document.fullscreenElement) document.exitFullscreen?.();
    setLandscape(false);
    clearTimeout(hideTimer);
    engine.release('video');
    emit('video:close', current);
    emit('statusbar:style', 'light');
    el.hidden = true;
    video.removeAttribute('src');
    video.load();
  }

  const onKey = (e) => {
    if (!isOpen || get('lock') !== 'unlocked') return;
    const map = {
      Escape: () => (landscape ? setLandscape(false) : close()),
      ' ': toggle,
      ArrowLeft: () => { video.currentTime = Math.max(0, video.currentTime - 5); showUI(); },
      ArrowRight: () => { video.currentTime = Math.min(video.duration || 0, video.currentTime + 5); showUI(); },
      f: fullscreen,
      r: () => isFramed() && setLandscape(!landscape)
    };
    if (!map[e.key] || e.target.closest?.('input')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    map[e.key]();
  };
  window.addEventListener('keydown', onKey, true);
  // El botón de inicio / encendido primero devuelven el teléfono a vertical
  const offExit = on('landscape:exit', () => setLandscape(false));

  return {
    open,
    close,
    get isOpen() { return isOpen; },
    destroy() { close(); offExit(); window.removeEventListener('keydown', onKey, true); }
  };
}
