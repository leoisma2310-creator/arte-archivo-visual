import { gsap } from 'gsap';
import { fromTo } from '../../ui/anim.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const chevron = '<svg viewBox="0 0 12 21" aria-hidden="true"><path d="M10.5 1.5 1.5 10.5l9 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * Pila de navegación estilo UINavigationController de iOS:
 * push desde la derecha con parallax, botón "‹ Atrás" y gesto de borde izquierdo para volver.
 *
 * page = { title, right?: html, className?, render(contentEl, pageEl) }
 */
export function createNavStack(container) {
  container.classList.add('nav-stack');
  const pages = [];

  const build = (page, prevTitle) => {
    const el = document.createElement('div');
    el.className = `nav-page ${page.className || ''}`;
    el.innerHTML = `
      <header class="ios-nav">
        <div class="nav-left">${prevTitle != null ? `<button class="nav-back" type="button">${chevron}<span>${prevTitle}</span></button>` : ''}</div>
        <h1>${page.title}</h1>
        <div class="nav-right">${page.right || ''}</div>
      </header>
      <div class="ios-content"></div>`;
    el.querySelector('.nav-back')?.addEventListener('click', () => pop());
    page.render(el.querySelector('.ios-content'), el);
    return el;
  };

  function push(page, { animate = true } = {}) {
    const prev = pages[pages.length - 1];
    const el = build(page, prev ? prev.page.title : null);
    container.append(el);
    pages.push({ page, el });
    if (prev) prev.el.inert = true;
    if (!prev || !animate || reduced()) return el;
    fromTo(el, { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: 'expo.out' });
    fromTo(prev.el, { xPercent: 0 }, { xPercent: -30, duration: 0.45, ease: 'expo.out' });
    fromTo(prev.el.querySelector('.ios-content'), { opacity: 1 }, { opacity: 0.85, duration: 0.45 });
    setTimeout(() => { // posición final garantizada aunque la animación vaya lenta
      if (!el.isConnected || pages[pages.length - 1]?.el !== el) return;
      gsap.killTweensOf([el, prev.el]);
      gsap.set(el, { xPercent: 0 });
      gsap.set(prev.el, { xPercent: -30 });
    }, 480);
    return el;
  }

  function pop({ animate = true } = {}) {
    if (pages.length < 2) return false;
    const top = pages.pop();
    const prev = pages[pages.length - 1];
    prev.el.inert = false;
    top.page.onLeave?.();
    gsap.killTweensOf([top.el, prev.el]);
    if (!animate || reduced()) {
      top.el.remove();
      gsap.set(prev.el, { xPercent: 0 });
      gsap.set(prev.el.querySelector('.ios-content'), { opacity: 1 });
      return true;
    }
    gsap.to(top.el, { xPercent: 100, duration: 0.35, ease: 'power2.out' });
    gsap.to(prev.el, { xPercent: 0, duration: 0.35, ease: 'power2.out' });
    gsap.to(prev.el.querySelector('.ios-content'), { opacity: 1, duration: 0.35 });
    setTimeout(() => {
      gsap.killTweensOf(top.el);
      top.el.remove();
      if (pages[pages.length - 1] === prev) {
        gsap.killTweensOf([prev.el, prev.el.querySelector('.ios-content')]);
        gsap.set(prev.el, { xPercent: 0 });
        gsap.set(prev.el.querySelector('.ios-content'), { opacity: 1 });
      }
    }, 380);
    return true;
  }

  // ---- Gesto: deslizar desde el borde izquierdo para volver ----
  // Solo captura el puntero cuando el arrastre empieza: los toques normales siguen funcionando.
  let edge = null;
  let suppressClick = false;
  container.addEventListener('pointerdown', (e) => {
    if (pages.length < 2 || e.button !== 0) return;
    const r = container.getBoundingClientRect();
    if (e.clientX - r.left > 24) return;
    edge = { x: e.clientX, y: e.clientY, w: r.width, active: false, top: pages[pages.length - 1], prev: pages[pages.length - 2] };
  });
  container.addEventListener('pointermove', (e) => {
    if (!edge) return;
    const dx = e.clientX - edge.x;
    if (!edge.active) {
      if (dx < 8 || Math.abs(e.clientY - edge.y) > dx) { if (Math.abs(e.clientY - edge.y) > 10) edge = null; return; }
      edge.active = true;
      container.setPointerCapture(e.pointerId);
    }
    const p = Math.max(0, Math.min(1, dx / edge.w));
    gsap.set(edge.top.el, { xPercent: p * 100 });
    gsap.set(edge.prev.el, { xPercent: -30 + p * 30 });
  });
  const endEdge = (e) => {
    if (!edge) return;
    const { top, prev, active, x, w } = edge;
    edge = null;
    if (!active) return;
    suppressClick = true;
    if ((e.clientX - x) / w > 0.35) pop();
    else {
      gsap.to(top.el, { xPercent: 0, duration: 0.3, ease: 'power2.out' });
      gsap.to(prev.el, { xPercent: -30, duration: 0.3, ease: 'power2.out' });
    }
  };
  container.addEventListener('pointerup', endEdge);
  container.addEventListener('pointercancel', endEdge);
  container.addEventListener('click', (e) => { if (suppressClick) { suppressClick = false; e.stopPropagation(); } }, true);

  return {
    push,
    pop,
    get depth() { return pages.length; },
    get top() { return pages[pages.length - 1]?.el ?? null; },
    /** Vuelve a la raíz sin animación. */
    reset() { while (pages.length > 1) pop({ animate: false }); }
  };
}

/** Barra de pestañas inferior estilo iOS 9. tabs = [{ id, label, icon }] */
export function createTabBar(el, tabs, onSelect) {
  el.className = 'ios-tabbar';
  el.setAttribute('role', 'tablist');
  el.innerHTML = tabs.map((t) => `<button type="button" role="tab" data-tab="${t.id}">${t.icon}<span>${t.label}</span></button>`).join('');
  const select = (id) => {
    el.querySelectorAll('button').forEach((b) => {
      const on = b.dataset.tab === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on);
    });
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (b) { select(b.dataset.tab); onSelect(b.dataset.tab); }
  });
  return { select };
}
