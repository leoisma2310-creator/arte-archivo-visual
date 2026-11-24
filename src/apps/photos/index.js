import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { photos, albums, thumbSrc } from '../../data/photos.js';
import { secret } from '../../data/media.js';
import { get } from '../../state.js';
import { createNavStack, createTabBar } from '../ui/navstack.js';
import { createViewer } from './viewer.js';
import '../../styles/photos.css';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rowChevron = '<svg class="ios-row-chevron" viewBox="0 0 8 13" aria-hidden="true"><path d="m1.5 1.5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const tabIcons = {
  all: '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="4" y="7" width="20" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 4h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="m6 20 5-6 4 4 3-3 4 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  albums: '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="4" y="9" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 6h12a2 2 0 0 1 2 2v11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M11 3h11a3 3 0 0 1 3 3v10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
};

const visible = () => photos.filter((p) => !p.hidden);
const albumList = () => {
  const list = [
    { id: '__all', title: 'Todas las fotos', photos: visible() },
    ...albums.map((a) => ({ ...a, photos: photos.filter((p) => p.album === a.id && !p.hidden) }))
  ];
  if (get('secret') === true) list.push({ id: '__hidden', title: secret.albumTitle, photos: photos.filter((p) => p.hidden), hidden: true });
  return list.filter((a) => a.photos.length || a.hidden);
};

let inst = null; // instancia viva mientras la app está abierta

registerApp({
  id: 'photos',
  name: 'Fotos',
  icon: icons.photos,
  theme: 'light',

  mount(el, params = {}) {
    el.classList.add('has-stack');
    el.innerHTML = `<div class="ph-stacks"><div class="ph-stack" data-stack="all"></div><div class="ph-stack" data-stack="albums" hidden></div></div><nav></nav>`;

    const stacks = {
      all: createNavStack(el.querySelector('[data-stack="all"]')),
      albums: createNavStack(el.querySelector('[data-stack="albums"]'))
    };
    let tab = 'all';
    const showTab = (id) => {
      tab = id;
      el.querySelectorAll('.ph-stack').forEach((s) => { s.hidden = s.dataset.stack !== id; });
    };
    const tabbar = createTabBar(el.querySelector('nav'), [
      { id: 'all', label: 'Fotos', icon: tabIcons.all },
      { id: 'albums', label: 'Álbumes', icon: tabIcons.albums }
    ], showTab);
    tabbar.select('all');

    const viewer = createViewer(el, {
      findThumb: (photo) => stacks[tab].top?.querySelector(`.ph-cell[data-photo="${photo.id}"] img`)
    });

    // ---- Grilla ----
    const grid = (list, label) => (content) => {
      content.innerHTML = `
        <div class="ph-grid">${list.map((p, i) => `<button class="ph-cell" type="button" data-photo="${p.id}" data-i="${i}" aria-label="${esc(p.title)}"><img src="${thumbSrc(p)}" alt="" loading="lazy" draggable="false"></button>`).join('')}</div>
        <p class="ph-count">${list.length} ${list.length === 1 ? 'foto' : 'fotos'}</p>`;
      content.addEventListener('click', (e) => {
        const cell = e.target.closest('.ph-cell');
        if (cell) viewer.open(list, Number(cell.dataset.i), cell.querySelector('img'), label);
      });
    };

    stacks.all.push({ title: 'Fotos', render: grid(visible(), 'Fotos') });

    // ---- Álbumes ----
    stacks.albums.push({
      title: 'Álbumes',
      render(content) {
        const list = albumList();
        content.innerHTML = `<ul class="ios-list ph-albums">${list.map((a, i) => {
          const cover = a.photos.find((p) => p.file === a.cover) || a.photos[0];
          return `<li><button class="ios-row" type="button" data-i="${i}">
            <span class="ph-album-cover${a.hidden ? ' is-hidden' : ''}">${cover ? `<img src="${thumbSrc(cover)}" alt="" loading="lazy">` : ''}</span>
            <span class="ios-row-text"><span class="ios-row-title">${esc(a.title)}</span><span class="ios-row-sub">${a.photos.length}</span></span>${rowChevron}</button></li>`;
        }).join('')}</ul>`;
        content.addEventListener('click', (e) => {
          const row = e.target.closest('.ios-row');
          if (!row) return;
          const a = list[Number(row.dataset.i)];
          stacks.albums.push({ title: a.title, render: grid(a.photos, a.title) });
        });
      }
    });

    // Esc en una subpantalla vuelve atrás (en la raíz, el gestor de apps cierra la app)
    const onKey = (e) => {
      if (e.key !== 'Escape' || viewer.isOpen || get('lock') !== 'unlocked') return;
      if (stacks[tab].depth > 1) { e.preventDefault(); e.stopPropagation(); stacks[tab].pop(); }
    };
    window.addEventListener('keydown', onKey, true);

    const openPhoto = (photoId) => {
      const list = visible();
      const i = list.findIndex((p) => p.id === photoId);
      if (i < 0) return;
      tabbar.select('all');
      showTab('all');
      stacks.all.reset();
      viewer.open(list, i, null, 'Fotos');
    };

    inst = { viewer, onKey, openPhoto };
    if (params.photoId) openPhoto(params.photoId);
  },

  update(params = {}) {
    if (params.photoId) inst?.openPhoto(params.photoId);
  },

  unmount() {
    if (!inst) return;
    inst.viewer.destroy();
    window.removeEventListener('keydown', inst.onKey, true);
    inst = null;
  }
});
