import { gsap } from 'gsap';
import { fromTo } from '../../ui/anim.js';
import { photoSrc, thumbSrc, photoRatio, photoSize } from '../../data/photos.js';
import { emit, get } from '../../state.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAX_ZOOM = 4;
const fmtDate = (d) => {
  if (!d) return '';
  if (/^\d{4}$/.test(d)) return d;
  const date = new Date(`${d}T12:00:00`);
  return Number.isNaN(date.getTime()) ? d : new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
};
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/**
 * Visor a pantalla completa (R3): swipe entre fotos, doble toque / pellizco / rueda para zoom,
 * arrastrar hacia abajo para cerrar, panel de información y teclado (←/→, Esc, i).
 */
export function createViewer(host, { backLabel = 'Fotos', findThumb } = {}) {
  const el = document.createElement('div');
  el.className = 'viewer';
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Visor de fotos');
  el.innerHTML = `
    <div class="vw-bg"></div>
    <div class="vw-stage"><div class="vw-track"></div></div>
    <header class="vw-top ios-nav">
      <div class="nav-left"><button class="nav-back vw-close" type="button"><svg viewBox="0 0 12 21" aria-hidden="true"><path d="M10.5 1.5 1.5 10.5l9 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${backLabel}</span></button></div>
      <h1 class="vw-title"><span class="vw-title-main"></span><small class="vw-title-sub"></small></h1>
      <div class="nav-right"></div>
    </header>
    <footer class="vw-bottom">
      <button class="vw-tool vw-prev" type="button" aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <span class="vw-pos" aria-live="polite"></span>
      <button class="vw-tool vw-info-btn" type="button" aria-label="Información" aria-expanded="false"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 10.5v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="7.4" r="1.2" fill="currentColor"/></svg></button>
      <button class="vw-tool vw-next" type="button" aria-label="Foto siguiente"><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </footer>
    <section class="vw-info" aria-label="Información de la foto"></section>`;
  host.append(el);

  const stage = el.querySelector('.vw-stage');
  const track = el.querySelector('.vw-track');
  const bg = el.querySelector('.vw-bg');
  const info = el.querySelector('.vw-info');
  const infoBtn = el.querySelector('.vw-info-btn');
  let list = [];
  let index = 0;
  let zoom = { s: 1, x: 0, y: 0 };
  let immersive = false;
  let isOpen = false;

  // ---------- Diapositivas (anterior / actual / siguiente) ----------
  const fit = (photo) => {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const r = photoRatio(photo);
    return W / H > r ? { w: H * r, h: H } : { w: W, h: W / r };
  };
  const slideHTML = (photo, offset) => {
    if (!photo) return `<div class="vw-slide" data-offset="${offset}"></div>`;
    const { w, h } = fit(photo);
    return `<div class="vw-slide" data-offset="${offset}"><div class="vw-zoom">
      <img src="${photoSrc(photo)}" alt="${esc(photo.title)}" draggable="false" decoding="async"
        style="width:${w}px;height:${h}px;background-image:url('${thumbSrc(photo)}')"></div></div>`;
  };
  const render = () => {
    track.innerHTML = [-1, 0, 1].map((o) => slideHTML(list[index + o], o)).join('');
    gsap.set(track, { x: 0 });
    zoom = { s: 1, x: 0, y: 0 };
    const photo = list[index];
    el.querySelector('.vw-title-main').textContent = photo.title;
    el.querySelector('.vw-title-sub').textContent = [fmtDate(photo.date), photo.place].filter(Boolean).join(' · ');
    el.querySelector('.vw-pos').textContent = `${index + 1} de ${list.length}`;
    el.querySelector('.vw-prev').disabled = index === 0;
    el.querySelector('.vw-next').disabled = index === list.length - 1;
    renderInfo(photo);
    [list[index - 1], list[index + 1]].forEach((p) => { if (p) new Image().src = photoSrc(p); });
    emit('photo:view', { photo, index, total: list.length });
  };
  const renderInfo = (photo) => {
    const size = photoSize(photo);
    const rows = [
      ['Fecha', fmtDate(photo.date)],
      ['Lugar', photo.place],
      ['Archivo', `${photo.file.toUpperCase()}${size ? ` · ${size.w} × ${size.h}` : ''}`]
    ].filter(([, v]) => v);
    info.innerHTML = `
      <div class="vw-info-grab" aria-hidden="true"></div>
      <h2>${esc(photo.title)}</h2>
      ${photo.description ? `<p>${esc(photo.description)}</p>` : '<p class="vw-muted">Sin descripción todavía.</p>'}
      <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
  };
  const current = () => track.querySelector('.vw-slide[data-offset="0"] .vw-zoom');

  // ---------- Zoom ----------
  const clampZoom = () => {
    const img = current()?.querySelector('img');
    if (!img) return;
    const maxX = Math.max(0, (img.offsetWidth * zoom.s - stage.clientWidth) / 2);
    const maxY = Math.max(0, (img.offsetHeight * zoom.s - stage.clientHeight) / 2);
    zoom.x = Math.max(-maxX, Math.min(maxX, zoom.x));
    zoom.y = Math.max(-maxY, Math.min(maxY, zoom.y));
  };
  const applyZoom = (animate) => {
    clampZoom();
    const z = current();
    if (!z) return;
    const props = { x: zoom.x, y: zoom.y, scale: zoom.s };
    if (animate && !reduced()) gsap.to(z, { ...props, duration: 0.35, ease: 'power3.out' });
    else gsap.set(z, props);
    el.classList.toggle('vw-zoomed', zoom.s > 1.01);
  };
  /** Zoom manteniendo fijo el punto (cx, cy) relativo al centro del escenario. */
  const zoomAt = (s, cx, cy, animate) => {
    const ns = Math.max(1, Math.min(MAX_ZOOM, s));
    const k = ns / zoom.s;
    zoom.x = cx - (cx - zoom.x) * k;
    zoom.y = cy - (cy - zoom.y) * k;
    zoom.s = ns;
    if (ns === 1) { zoom.x = 0; zoom.y = 0; }
    applyZoom(animate);
  };
  const fromCenter = (e) => {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
  };

  // ---------- Navegación ----------
  let navTween = null;
  function go(dir) {
    if (navTween?.isActive()) navTween.progress(1); // pulsaciones rápidas: termina la anterior al instante
    const next = index + dir;
    if (!isOpen || next < 0 || next >= list.length) {
      fromTo(track, { x: -dir * 30 }, { x: 0, duration: 0.4, ease: 'back.out(2)' });
      return;
    }
    const W = stage.clientWidth;
    navTween = gsap.to(track, {
      x: -dir * W, duration: reduced() ? 0 : 0.3, ease: 'power2.out',
      onComplete: () => { index = next; render(); }
    });
  }

  // ---------- Gestos ----------
  const pointers = new Map();
  let g = null; // gesto en curso
  let lastTap = { t: 0, x: 0, y: 0 };
  let tapTimer = null;

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      g = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y), s0: zoom.s, mid: fromCenter({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }) };
      return;
    }
    g = { type: 'pending', x: e.clientX, y: e.clientY, t: performance.now(), zx: zoom.x, zy: zoom.y };
  });

  stage.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!g) return;
    if (g.type === 'pinch' && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      zoomAt(g.s0 * Math.hypot(a.x - b.x, a.y - b.y) / g.d0, g.mid[0], g.mid[1], false);
      return;
    }
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (g.type === 'pending') {
      if (Math.hypot(dx, dy) < 8) return;
      if (zoom.s > 1.01) g.type = 'pan';
      else if (Math.abs(dx) > Math.abs(dy)) g.type = 'swipe';
      else if (dy > 0) g.type = 'dismiss';
      else { g = null; return; }
    }
    if (g.type === 'pan') { zoom.x = g.zx + dx; zoom.y = g.zy + dy; applyZoom(false); }
    if (g.type === 'swipe') {
      const edge = (index === 0 && dx > 0) || (index === list.length - 1 && dx < 0);
      gsap.set(track, { x: edge ? dx * 0.3 : dx });
    }
    if (g.type === 'dismiss') {
      const p = Math.min(1, dy / 300);
      gsap.set(current(), { x: dx * 0.5, y: dy, scale: 1 - p * 0.3 });
      gsap.set(bg, { opacity: 1 - p });
      el.classList.add('vw-dragging');
    }
  });

  const endPointer = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (!g) return;
    if (g.type === 'pinch') { if (pointers.size === 0) { if (zoom.s < 1.05) zoomAt(1, 0, 0, true); g = null; } return; }
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    const dt = performance.now() - g.t;
    if (g.type === 'pending') handleTap(e);
    if (g.type === 'swipe') {
      const W = stage.clientWidth;
      if (dx < -W * 0.25 || (dx < -30 && dx / dt < -0.4)) go(1);
      else if (dx > W * 0.25 || (dx > 30 && dx / dt > 0.4)) go(-1);
      else gsap.to(track, { x: 0, duration: 0.3, ease: 'power2.out' });
    }
    if (g.type === 'dismiss') {
      el.classList.remove('vw-dragging');
      if (dy > 110 || dy / dt > 0.6) close();
      else { gsap.to(current(), { x: 0, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' }); gsap.to(bg, { opacity: 1, duration: 0.3 }); }
    }
    g = null;
  };
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);

  function handleTap(e) {
    const now = performance.now();
    const isDouble = now - lastTap.t < 300 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30;
    lastTap = { t: now, x: e.clientX, y: e.clientY };
    clearTimeout(tapTimer);
    if (isDouble) {
      lastTap.t = 0;
      const [cx, cy] = fromCenter(e);
      if (zoom.s > 1.01) zoomAt(1, 0, 0, true);
      else zoomAt(2.5, cx, cy, true);
      return;
    }
    tapTimer = setTimeout(() => setImmersive(!immersive), 300);
  }

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const [cx, cy] = fromCenter(e);
    zoomAt(zoom.s * Math.exp(-e.deltaY * 0.0025), cx, cy, false);
  }, { passive: false });

  // ---------- Interfaz ----------
  function setImmersive(on) {
    immersive = on;
    el.classList.toggle('vw-immersive', on);
    if (on) toggleInfo(false);
    emit('statusbar:style', on ? 'hidden' : 'dark');
  }
  function toggleInfo(force) {
    const on = force ?? !el.classList.contains('vw-show-info');
    el.classList.toggle('vw-show-info', on);
    infoBtn.setAttribute('aria-expanded', on);
  }
  el.querySelector('.vw-close').addEventListener('click', () => close());
  el.querySelector('.vw-prev').addEventListener('click', () => go(-1));
  el.querySelector('.vw-next').addEventListener('click', () => go(1));
  infoBtn.addEventListener('click', () => toggleInfo());

  const onKey = (e) => {
    if (!isOpen || get('lock') !== 'unlocked') return;
    const keys = { ArrowLeft: () => go(-1), ArrowRight: () => go(1), Escape: () => close(), i: () => toggleInfo(), I: () => toggleInfo() };
    if (!keys[e.key]) return;
    e.preventDefault();
    e.stopImmediatePropagation(); // evita que Esc también cierre la subpantalla o la app entera
    keys[e.key]();
  };
  window.addEventListener('keydown', onKey, true);

  // ---------- Abrir / cerrar con zoom desde la miniatura ----------
  const fromThumb = (thumbEl) => {
    const z = current();
    const img = z?.querySelector('img');
    if (!thumbEl || !img || reduced()) return null;
    const T = thumbEl.getBoundingClientRect();
    const F = img.getBoundingClientRect();
    if (!T.width || !F.width) return null;
    const s = Math.max(T.width / F.width, T.height / F.height);
    const ix = (F.width - T.width / s) / 2;
    const iy = (F.height - T.height / s) / 2;
    return {
      x: T.left + T.width / 2 - (F.left + F.width / 2),
      y: T.top + T.height / 2 - (F.top + F.height / 2),
      scale: s,
      clipPath: `inset(${iy}px ${ix}px ${iy}px ${ix}px)`
    };
  };

  function open(photos, startIndex, thumbEl, label) {
    if (label) el.querySelector('.vw-close span').textContent = label;
    list = photos;
    index = Math.max(0, Math.min(list.length - 1, startIndex));
    isOpen = true;
    el.hidden = false;
    setImmersive(false);
    toggleInfo(false);
    render();
    emit('sfx', 'shutter');
    const from = fromThumb(thumbEl);
    if (from) {
      fromTo(current(), from, { x: 0, y: 0, scale: 1, clipPath: 'inset(0px 0px 0px 0px)', duration: 0.45, ease: 'expo.out', clearProps: 'clipPath' });
      fromTo([bg, el.querySelector('.vw-top'), el.querySelector('.vw-bottom')], { opacity: 0 }, { opacity: 1, duration: 0.3 });
    } else {
      fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    }
    const opened = list[index];
    setTimeout(() => { // estado final garantizado aunque la animación vaya lenta
      if (!isOpen || list[index] !== opened) return;
      const z = current();
      const chrome = [el, bg, el.querySelector('.vw-top'), el.querySelector('.vw-bottom')];
      gsap.killTweensOf([z, ...chrome]);
      if (z) gsap.set(z, { x: 0, y: 0, scale: 1, clearProps: 'clipPath' });
      gsap.set(chrome, { clearProps: 'opacity' });
    }, 500);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    const photo = list[index];
    const thumbEl = findThumb?.(photo);
    const to = zoom.s > 1.01 ? null : fromThumb(thumbEl);
    emit('statusbar:style', 'dark');
    emit('photo:close', { photo });
    const done = () => { el.hidden = true; track.innerHTML = ''; gsap.killTweensOf([el, bg, el.querySelector('.vw-top'), el.querySelector('.vw-bottom')]); gsap.set([el, bg, el.querySelector('.vw-top'), el.querySelector('.vw-bottom')], { clearProps: 'opacity' }); el.classList.remove('vw-immersive', 'vw-show-info', 'vw-zoomed'); };
    if (to) {
      gsap.to(current(), { ...to, duration: 0.35, ease: 'power3.out' });
      gsap.to([bg, el.querySelector('.vw-top'), el.querySelector('.vw-bottom')], { opacity: 0, duration: 0.25, onComplete: () => { gsap.set([el.querySelector('.vw-top'), el.querySelector('.vw-bottom')], { clearProps: 'opacity' }); } });
      setTimeout(done, 380);
    } else {
      gsap.to(el, { opacity: 0, duration: 0.2 });
      setTimeout(done, 220);
    }
  }

  return {
    open,
    close,
    get isOpen() { return isOpen; },
    destroy() { window.removeEventListener('keydown', onKey, true); clearTimeout(tapTimer); }
  };
}
