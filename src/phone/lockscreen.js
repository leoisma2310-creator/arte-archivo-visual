import { focusSoft } from '../ui/focus.js';
import { gsap } from 'gsap';
import { emit, set } from '../state.js';
import { reducedMotion as reduced } from '../ui/motion.js';
import { absUrl } from '../ui/url.js';


/**
 * Pantalla de bloqueo + pantalla apagada (R1).
 * Estados: 'off' (negro) → 'locked' → 'unlocked'.
 */
export function createLockScreen(screen, { home, onUnlocked }) {
  screen.insertAdjacentHTML('beforeend', `
    <div class="lock" id="lock" role="region" aria-label="Pantalla de bloqueo" style="--wallpaper:url('${absUrl(`${import.meta.env.BASE_URL}wallpapers/fondo.webp`)}')">
      <div class="lock-content">
        <div class="lock-clock">
          <time class="lock-time"></time>
          <p class="lock-date"></p>
        </div>
        <div class="lock-media" id="lockMedia"></div>
        <button class="lock-slide" type="button" aria-label="desliza para desbloquear (o pulsa Enter)">
          <span class="lock-chevron" aria-hidden="true">›</span><span class="lock-shimmer">desliza para desbloquear</span>
        </button>
      </div>
    </div>
    <div class="screen-off" id="screenOff" aria-hidden="true"></div>
  `);

  const el = screen.querySelector('#lock');
  const content = el.querySelector('.lock-content');
  const slide = el.querySelector('.lock-slide');
  const off = screen.querySelector('#screenOff');
  const timeEl = el.querySelector('.lock-time');
  const dateEl = el.querySelector('.lock-date');
  let state = 'off';

  // ---- Reloj ----
  const fTime = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' });
  const fDate = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' });
  const tick = () => {
    const now = new Date();
    timeEl.textContent = fTime.format(now);
    dateEl.textContent = fDate.format(now);
  };
  tick();
  setInterval(tick, 10_000);

  const setState = (s) => {
    state = s;
    set('lock', s);
    emit('lock:change', s);
    home.inert = s !== 'unlocked';
    el.inert = s !== 'locked';
  };
  setState('off');
  gsap.set(off, { opacity: 1 });

  // ---- Deslizar para desbloquear ----
  let drag = null;
  el.addEventListener('pointerdown', (e) => {
    if (state !== 'locked' || e.button !== 0 || e.target.closest('.lock-media button, .lock-media input, .lock-code')) return;
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, active: false };
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      drag.active = true;
      el.setPointerCapture(e.pointerId);
      gsap.killTweensOf(content);
    }
    drag.dx = dx > 0 ? dx : dx * 0.25;
    const w = el.clientWidth;
    gsap.set(content, { x: drag.dx, opacity: 1 - Math.max(0, drag.dx) / w * 1.2 });
  });
  const endDrag = () => {
    if (!drag) return;
    const { dx, t, active } = drag;
    drag = null;
    if (!active) return;
    const velocity = dx / (performance.now() - t);
    if (dx > el.clientWidth * 0.35 || velocity > 0.6) unlock();
    else gsap.to(content, { x: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' });
  };
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);

  // Teclado (Enter/Espacio genera click con detail 0) → desbloquea. Clic de ratón sin arrastrar → pista.
  slide.addEventListener('click', (e) => {
    if (state !== 'locked') return;
    if (e.detail === 0) unlock();
    else nudge();
  });
  el.addEventListener('click', (e) => { if (state === 'locked' && !e.target.closest('.lock-slide, .lock-media, .lock-code')) nudge(); });

  function nudge() {
    if (reduced()) return;
    gsap.timeline()
      .to(content, { x: 46, duration: 0.18, ease: 'power2.out' })
      .to(content, { x: 0, duration: 0.6, ease: 'bounce.out' });
  }

  function unlock() {
    if (state !== 'locked') return;
    emit('sfx', 'unlock');
    setState('unlocked');
    const w = el.clientWidth;
    gsap.to(content, { x: reduced() ? 0 : w, opacity: 0, duration: reduced() ? 0.2 : 0.35, ease: 'power2.in' });
    gsap.to(el, { autoAlpha: 0, duration: 0.25, delay: reduced() ? 0 : 0.15 });
    setTimeout(() => {
      if (state !== 'unlocked') return;
      gsap.killTweensOf([el, content]);
      gsap.set(el, { autoAlpha: 0 });
      gsap.set(content, { x: 0, opacity: 1 });
    }, 450);
    onUnlocked?.();
  }

  /** Enciende la pantalla y muestra el bloqueo. */
  function wake({ instant = false } = {}) {
    if (state !== 'off') return;
    setState('locked');
    tick();
    gsap.killTweensOf([el, content, off]);
    gsap.set(el, { autoAlpha: 1 });
    gsap.set(content, { x: 0, opacity: 1 });
    gsap.to(off, { opacity: 0, duration: instant ? 0 : 0.35, ease: 'power1.out' });
    if (!instant && !reduced()) {
      gsap.from([timeEl, dateEl], { y: -18, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'expo.out' });
      gsap.from(slide, { opacity: 0, duration: 0.6, delay: 0.15 });
    }
    focusSoft(slide);
  }

  /** Apaga la pantalla (botón de encendido). */
  function sleep() {
    if (state === 'off') return;
    emit('sfx', 'lock');
    setState('off');
    gsap.killTweensOf([el, content, off]);
    gsap.to(off, { opacity: 1, duration: 0.12 });
    gsap.set(el, { autoAlpha: 1 });
    gsap.set(content, { x: 0, opacity: 1 });
  }

  /** Salta directamente al inicio (saltar intro). */
  function unlockInstant() {
    gsap.killTweensOf([el, content, off]);
    setState('unlocked');
    gsap.set(off, { opacity: 0 });
    gsap.set(el, { autoAlpha: 0 });
  }

  return {
    get state() { return state; },
    wake, sleep, unlock, nudge, unlockInstant,
    mediaSlot: el.querySelector('#lockMedia')
  };
}
