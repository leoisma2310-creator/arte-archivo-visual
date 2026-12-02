import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { photos, thumbSrc } from '../../data/photos.js';
import { secret } from '../../data/media.js';
import { emit } from '../../state.js';
import { hideSecret } from '../../system/prefs.js';
import { createViewer } from '../photos/viewer.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const hiddenIcon = icons.hidden;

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
