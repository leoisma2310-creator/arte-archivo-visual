import { gsap } from 'gsap';
import { emit, set } from '../state.js';

/**
 * Registro de apps + animación de apertura/cierre con zoom desde el icono (CA2.1).
 *
 * Una app es: { id, name, icon, theme: 'light'|'dark', mount(el, params), update?(params), unmount?(el) }
 */
const registry = new Map();
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function registerApp(def) { registry.set(def.id, def); }
export function getApp(id) { return registry.get(id); }

export function createAppManager({ screen, home, appLayer, homeButton, findIcon, onHomeWhenIdle }) {
  let current = null; // { def, el, params, origin }
  let closing = false; // las animaciones son interrumpibles: nunca se ignora un toque
  const wallpaper = screen.querySelector('.wallpaper');
  const stopAnimations = () => gsap.killTweensOf([current?.el, home, wallpaper].filter(Boolean));

  const geometry = (originEl) => {
    const s = screen.getBoundingClientRect();
    if (!originEl || !originEl.isConnected) {
      return { x: 0, y: 0, sx: 0.3, sy: 0.3, ox: '50%', oy: '50%', radius: 40 };
    }
    const o = originEl.getBoundingClientRect();
    const cx = o.left + o.width / 2 - s.left;
    const cy = o.top + o.height / 2 - s.top;
    return {
      x: cx - s.width / 2,
      y: cy - s.height / 2,
      sx: o.width / s.width,
      sy: o.height / s.height,
      ox: `${cx}px`,
      oy: `${cy}px`,
      radius: (parseFloat(getComputedStyle(originEl).borderRadius) || 12) / (o.width / s.width)
    };
  };

  function open(id, params = {}, originEl = null) {
    const def = registry.get(id);
    if (!def) return;
    if (current?.def.id === id && !closing) { def.update?.(params); return; }
    if (current) { stopAnimations(); teardown(); }

    closing = false;
    const el = document.createElement('section');
    el.className = `app-view app-${id}`;
    el.dataset.theme = def.theme || 'light';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', def.name);
    appLayer.append(el);
    def.mount(el, params);
    addGrabber(el);

    current = { def, el, params, origin: originEl };
    set('app', id);
    emit('app:change', id);
    emit('statusbar:style', def.theme === 'dark' ? 'light' : 'dark');
    home.inert = true;

    const g = geometry(originEl);
    const done = () => { gsap.set(el, { clearProps: 'transform,borderRadius,opacity' }); el.querySelector('[autofocus], button, a, [tabindex]')?.focus({ preventScroll: true }); };

    if (reduced()) {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15, onComplete: done });
      gsap.to(home, { opacity: 0, duration: 0.15 });
      return;
    }
    gsap.fromTo(el,
      { x: g.x, y: g.y, scaleX: g.sx, scaleY: g.sy, borderRadius: g.radius, opacity: 0.2 },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0, opacity: 1, duration: 0.5, ease: 'expo.out', onComplete: done });
    gsap.to(home, { scale: 2.2, opacity: 0, transformOrigin: `${g.ox} ${g.oy}`, duration: 0.45, ease: 'expo.out' });
    gsap.to(wallpaper, { scale: 1.12, duration: 0.5, ease: 'expo.out' });
  }

  function close() {
    if (!current || closing) return;
    closing = true;
    stopAnimations();
    const { def, el, params } = current;
    const origin = findIcon(def.id, params) || null;
    const g = geometry(origin);

    emit('statusbar:style', 'light');
    home.inert = false;

    const finish = () => { teardown(); closing = false; origin?.closest('.sb-icon')?.focus({ preventScroll: true }); };

    if (reduced()) {
      gsap.to(el, { opacity: 0, duration: 0.15, onComplete: finish });
      gsap.to(home, { opacity: 1, scale: 1, duration: 0.15 });
      return;
    }
    gsap.to(el, { x: g.x, y: g.y, scaleX: g.sx, scaleY: g.sy, borderRadius: g.radius, duration: 0.42, ease: 'expo.out' });
    gsap.to(el, { opacity: 0, duration: 0.2, delay: 0.16, onComplete: finish });
    gsap.fromTo(home, { scale: 2.2, opacity: 0, transformOrigin: `${g.ox} ${g.oy}` }, { scale: 1, opacity: 1, duration: 0.5, ease: 'expo.out' });
    gsap.to(wallpaper, { scale: 1, duration: 0.5, ease: 'expo.out' });
  }

  function teardown() {
    if (!current) return;
    current.def.unmount?.(current.el);
    current.el.remove();
    current = null;
    set('app', null);
    emit('app:change', null);
  }

  // Gesto: deslizar hacia arriba desde el borde inferior cierra la app (CA2.1)
  function addGrabber(el) {
    const grab = document.createElement('div');
    grab.className = 'app-grabber';
    grab.setAttribute('aria-hidden', 'true');
    el.append(grab);
    let start = null;
    grab.addEventListener('pointerdown', (e) => { start = e.clientY; grab.setPointerCapture(e.pointerId); });
    grab.addEventListener('pointermove', (e) => {
      if (start === null) return;
      const dy = Math.min(0, e.clientY - start);
      gsap.set(el, { y: dy * 0.6, scale: 1 + dy / 2000 });
    });
    const end = (e) => {
      if (start === null) return;
      const dy = e.clientY - start;
      start = null;
      if (dy < -60) close();
      else gsap.to(el, { y: 0, scale: 1, duration: 0.3, ease: 'expo.out' });
    };
    grab.addEventListener('pointerup', end);
    grab.addEventListener('pointercancel', end);
  }

  const pressHome = () => (current && !closing ? close() : onHomeWhenIdle?.());
  homeButton.addEventListener('click', pressHome);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current && !closing) { e.preventDefault(); close(); }
  });

  return { open, close, pressHome, get current() { return current?.def.id ?? null; } };
}
