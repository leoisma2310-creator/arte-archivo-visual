import { photos, iconSrc } from '../data/photos.js';
import { emit, get, on } from '../state.js';

const COLS = 4;
const DOCK = ['photos', 'music', 'videos', 'settings'];

/**
 * Pantalla de inicio: páginas con swipe, puntos indicadores y dock.
 * Las fotos aparecen como "apps" (evolución del concepto original del sitio).
 */
export function createSpringboard(el, { getApp, launch }) {
  let pages = [];
  let perPage = 16;
  // Filas que caben según la altura real (en móviles altos caben más que en el marco 4 × 4)
  const fitPerPage = () => {
    const vp = el.querySelector('#sbPages');
    if (!vp || !vp.clientHeight) return 16;
    const u = el.clientWidth / 375;
    const rowH = (60 + 5 + 14 + 14) * u; // icono + margen + etiqueta + separación
    const rows = Math.max(4, Math.min(7, Math.floor((vp.clientHeight - 14 * u) / rowH)));
    return rows * COLS;
  };
  const buildPages = () => {
    const items = [
      { kind: 'app', id: 'voice' },
      ...(get('secret') ? [{ kind: 'app', id: 'hidden' }] : []), // aparece tras el código secreto
      ...photos.filter((p) => !p.hidden).map((photo) => ({ kind: 'photo', photo }))
    ];
    pages = [];
    for (let i = 0; i < items.length; i += perPage) pages.push(items.slice(i, i + perPage));
  };

  const iconHTML = (item) => {
    if (item.kind === 'app') {
      const app = getApp(item.id);
      return `<button class="sb-icon" type="button" data-app="${app.id}" aria-label="Abrir ${app.name}">
        <span class="sb-glyph">${app.icon}</span><span class="sb-label">${app.name}</span></button>`;
    }
    const p = item.photo;
    return `<button class="sb-icon" type="button" data-app="photos" data-photo="${p.id}" aria-label="Abrir ${p.title}">
      <span class="sb-glyph sb-glyph-photo"><img src="${iconSrc(p)}" alt="" loading="lazy" draggable="false"></span><span class="sb-label">${p.title}</span></button>`;
  };

  el.innerHTML = `
    <div class="sb" role="region" aria-label="Pantalla de inicio">
      <div class="sb-pages" id="sbPages"><div class="sb-track" id="sbTrack"></div></div>
      <div class="sb-dots" role="tablist" aria-label="Páginas"></div>
      <nav class="sb-dock" aria-label="Dock">${DOCK.map((id) => iconHTML({ kind: 'app', id })).join('')}</nav>
    </div>
  `;

  const viewport = el.querySelector('#sbPages');
  const track = el.querySelector('#sbTrack');
  const dotsEl = el.querySelector('.sb-dots');
  let dots = [];
  let page = 0;

  const renderPages = () => {
    buildPages();
    track.innerHTML = pages.map((pg, i) => `<div class="sb-page" role="group" aria-label="Página ${i + 1} de ${pages.length}">${pg.map(iconHTML).join('')}</div>`).join('');
    dotsEl.innerHTML = pages.map((_, i) => `<button class="sb-dot" type="button" role="tab" data-page="${i}" aria-label="Página ${i + 1}"></button>`).join('');
    dots = [...dotsEl.children];
  };

  const setPage = (n, animate = true) => {
    page = Math.max(0, Math.min(pages.length - 1, n));
    track.style.transition = animate ? 'transform .45s var(--ease-ios)' : 'none';
    track.style.transform = `translateX(${-page * 100}%)`;
    dots.forEach((d, i) => { d.classList.toggle('active', i === page); d.setAttribute('aria-selected', i === page); });
    track.querySelectorAll('.sb-page').forEach((p, i) => p.inert = i !== page);
    emit('springboard:page', page);
  };
  perPage = fitPerPage();
  renderPages();
  setPage(0, false);
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const next = fitPerPage();
      if (next === perPage) return;
      perPage = next;
      renderPages();
      setPage(Math.min(page, pages.length - 1), false);
    }, 150);
  });
  dotsEl.addEventListener('click', (e) => { const d = e.target.closest('.sb-dot'); if (d) setPage(Number(d.dataset.page)); });
  on('secret:change', () => { renderPages(); setPage(0, false); });

  // ---- Swipe horizontal entre páginas ----
  let drag = null;
  let suppressClick = false;
  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, active: false, id: e.pointerId };
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      drag.active = true;
      viewport.setPointerCapture(e.pointerId);
      track.style.transition = 'none';
    }
    const atEdge = (page === 0 && dx > 0) || (page === pages.length - 1 && dx < 0);
    drag.dx = atEdge ? dx * 0.35 : dx;
    track.style.transform = `translateX(calc(${-page * 100}% + ${drag.dx}px))`;
  });
  const endDrag = () => {
    if (!drag) return;
    if (drag.active) {
      suppressClick = true;
      const w = viewport.clientWidth;
      const velocity = drag.dx / (performance.now() - drag.t);
      if (drag.dx < -w * 0.2 || velocity < -0.5) setPage(page + 1);
      else if (drag.dx > w * 0.2 || velocity > 0.5) setPage(page - 1);
      else setPage(page);
    }
    drag = null;
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  // ---- Abrir apps ----
  el.addEventListener('click', (e) => {
    if (suppressClick) { suppressClick = false; e.stopPropagation(); return; }
    const btn = e.target.closest('.sb-icon');
    if (!btn) return;
    const params = btn.dataset.photo ? { photoId: btn.dataset.photo } : {};
    launch(btn.dataset.app, params, btn.querySelector('.sb-glyph'));
  }, true);

  // Flechas del teclado cambian de página cuando no hay app abierta
  let appOpen = false;
  on('app:change', (id) => { appOpen = Boolean(id); });
  document.addEventListener('keydown', (e) => {
    if (appOpen || get('lock') !== 'unlocked' || e.target.closest?.('input, textarea')) return;
    if (e.key === 'ArrowRight') setPage(page + 1);
    if (e.key === 'ArrowLeft') setPage(page - 1);
  });

  return {
    /** Devuelve el glifo del icono de una app en la página visible o el dock (para animar el cierre). */
    findIcon(appId, params = {}) {
      const sel = params.photoId ? `.sb-icon[data-photo="${params.photoId}"]` : `.sb-icon[data-app="${appId}"]:not([data-photo])`;
      const candidates = [...el.querySelectorAll(sel)];
      const visible = candidates.find((c) => c.closest('.sb-dock') || c.closest('.sb-page') === track.children[page]);
      return visible?.querySelector('.sb-glyph') || null;
    },
    setPage
  };
}
