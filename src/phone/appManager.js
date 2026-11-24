import { focusSoft } from '../ui/focus.js';
import { gsap } from 'gsap';
import { fromTo } from '../ui/anim.js';
import { emit, get, set } from '../state.js';
import { reducedMotion as reduced } from '../ui/motion.js';

/**
 * Registro de apps + animación de apertura/cierre con zoom desde el icono (CA2.1).
 *
 * Una app es: { id, name, icon, theme: 'light'|'dark', mount(el, params), update?(params), unmount?(el) }
 */
const registry = new Map();

export function registerApp(def) { registry.set(def.id, def); }
export function getApp(id) { return registry.get(id); }

export function createAppManager({ screen, home, appLayer, findIcon, onHomeWhenIdle }) {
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
    // El estado final se fija con un temporizador: no depende de que la animación termine
    // (pestañas en segundo plano o equipos lentos pueden ralentizar requestAnimationFrame).
    const done = () => {
      if (current?.el !== el || closing) return;
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'transform,borderRadius,opacity' });
      gsap.killTweensOf(home);
      gsap.set(home, { opacity: 0 });
      // si la app abrió directamente un diálogo interno (visor, Ahora suena), el foco va ahí
      const inner = [...el.querySelectorAll('[role="dialog"]')].find((d) => !d.hidden);
      if (!inner?.contains(document.activeElement)) focusSoft(inner?.querySelector('button') || el.querySelector('[autofocus], button, a, [tabindex]'));
    };

    if (reduced()) {
      fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15 });
      gsap.to(home, { opacity: 0, duration: 0.15 });
      setTimeout(done, 180);
      return;
    }
    fromTo(el,
      { x: g.x, y: g.y, scaleX: g.sx, scaleY: g.sy, borderRadius: g.radius, opacity: 0.2 },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
    setTimeout(done, 540);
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

    const finish = () => {
      if (current?.el !== el) return; // otra app se abrió mientras tanto
      gsap.killTweensOf([home, wallpaper]);
      gsap.set(home, { clearProps: 'transform,opacity' });
      gsap.set(wallpaper, { scale: 1 });
      teardown();
      closing = false;
      focusSoft(origin?.closest('.sb-icon'));
    };

    if (reduced()) {
      gsap.to(el, { opacity: 0, duration: 0.15 });
      gsap.to(home, { opacity: 1, scale: 1, duration: 0.15 });
      setTimeout(finish, 180);
      return;
    }
    gsap.to(el, { x: g.x, y: g.y, scaleX: g.sx, scaleY: g.sy, borderRadius: g.radius, duration: 0.42, ease: 'expo.out' });
    gsap.to(el, { opacity: 0, duration: 0.2, delay: 0.16 });
    fromTo(home, { scale: 2.2, opacity: 0, transformOrigin: `${g.ox} ${g.oy}` }, { scale: 1, opacity: 1, duration: 0.42, ease: 'expo.out' });
    gsap.to(wallpaper, { scale: 1, duration: 0.42, ease: 'expo.out' });
    setTimeout(finish, 440);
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
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current && !closing && get('lock') === 'unlocked') { e.preventDefault(); close(); }
  });

  return { open, close, pressHome, get current() { return current?.def.id ?? null; } };
}
