import { registerApp } from '../../phone/appManager.js';
import { photos, thumbSrc } from '../../data/photos.js';
import { secret } from '../../data/media.js';
import { emit } from '../../state.js';
import { hideSecret } from '../../system/prefs.js';
import { createViewer } from '../photos/viewer.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const hiddenIcon = `<svg viewBox="0 0 60 60"><defs><linearGradient id="ic-hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a2e"/><stop offset="1" stop-color="#050506"/></linearGradient></defs>
  <rect width="60" height="60" fill="url(#ic-hd)"/>
  <path d="M22 27v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#ff3b30" stroke-width="3"/>
  <rect x="18" y="27" width="24" height="18" rx="3" fill="#ff3b30"/>
  <circle cx="30" cy="34.5" r="2.4" fill="#050506"/><rect x="29" y="35" width="2" height="5" fill="#050506"/></svg>`;

let inst = null;

/** Álbum oculto: aparece en el inicio solo tras introducir el código secreto (R8.2). */
registerApp({
  id: 'hidden',
  name: secret.albumTitle,
  icon: hiddenIcon,
  theme: 'dark',
  mount(el) {
    const list = photos.filter((p) => p.hidden);
    el.innerHTML = `
      <header class="ios-nav"><span></span><h1>${esc(secret.albumTitle)}</h1><div class="nav-right"><button class="nav-btn hd-hide" type="button">Ocultar</button></div></header>
      <div class="ios-content">
        ${list.length ? `<div class="ph-grid">${list.map((p, i) => `<button class="ph-cell" type="button" data-photo="${p.id}" data-i="${i}" aria-label="${esc(p.title)}"><img src="${thumbSrc(p)}" alt="" loading="lazy"></button>`).join('')}</div>
        <p class="ph-count" style="color:#fff">${list.length} ${list.length === 1 ? 'foto' : 'fotos'}</p>`
        : `<div class="hd-empty"><p><strong>Este álbum está vacío.</strong></p><p>Para llenarlo, marca fotos con <code>hidden: true</code> en <code>src/data/photos.js</code>. Solo se verán aquí, después de introducir el código.</p></div>`}
      </div>`;
    const viewer = createViewer(el, { findThumb: (p) => el.querySelector(`.ph-cell[data-photo="${p.id}"] img`) });
    el.querySelector('.ios-content').addEventListener('click', (e) => {
      const cell = e.target.closest('.ph-cell');
      if (cell) viewer.open(list, Number(cell.dataset.i), cell.querySelector('img'), secret.albumTitle);
    });
    el.querySelector('.hd-hide').addEventListener('click', () => {
      emit('app:close');
      setTimeout(hideSecret, 450);
    });
    inst = { viewer };
  },
  unmount() { inst?.viewer.destroy(); inst = null; }
});
