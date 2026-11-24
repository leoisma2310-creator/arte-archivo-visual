import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { videos, mediaSrc } from '../../data/media.js';
import { fmtTime } from '../../audio/library.js';
import { createVideoPlayer } from './player.js';
import '../../styles/videos.css';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmtDate = (d) => {
  if (!d) return '';
  const date = new Date(`${d}T12:00:00`);
  return Number.isNaN(date.getTime()) ? d : new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

const items = videos.map((v) => ({ ...v, src: mediaSrc.video(v), poster: mediaSrc.poster(v) }));

// Portada y duración: si no hay portada, se captura un fotograma (se guarda en memoria).
const probes = new Map();
function probe(item) {
  if (probes.has(item.src)) return probes.get(item.src);
  const p = new Promise((resolve) => {
    const v = document.createElement('video');
    v.muted = true;
    v.preload = 'auto';
    v.playsInline = true;
    const fail = () => resolve({ poster: item.poster, duration: NaN });
    v.addEventListener('error', fail, { once: true });
    v.addEventListener('loadedmetadata', () => {
      if (item.poster) { resolve({ poster: item.poster, duration: v.duration }); v.removeAttribute('src'); return; }
      v.currentTime = Math.min(1, v.duration / 3);
    }, { once: true });
    v.addEventListener('seeked', () => {
      try {
        const c = document.createElement('canvas');
        c.width = 360;
        c.height = Math.round(360 * (v.videoHeight / v.videoWidth || 9 / 16));
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        resolve({ poster: c.toDataURL('image/jpeg', 0.72), duration: v.duration });
      } catch { fail(); }
      v.removeAttribute('src');
      v.load();
    }, { once: true });
    v.src = item.src;
  });
  probes.set(item.src, p);
  return p;
}

let inst = null;

registerApp({
  id: 'videos',
  name: 'Videos',
  icon: icons.videos,
  theme: 'dark',

  mount(el) {
    el.innerHTML = `
      <header class="ios-nav"><span></span><h1>Videos</h1><span></span></header>
      <div class="ios-content">
        <div class="vd-grid">${items.map((v, i) => `
          <button class="vd-card" type="button" data-i="${i}" aria-label="Reproducir ${esc(v.title)}">
            <span class="vd-thumb">${v.poster ? `<img src="${v.poster}" alt="">` : ''}<span class="vd-dur"></span><span class="vd-play" aria-hidden="true"></span></span>
            <strong>${esc(v.title)}</strong>
            <small>${fmtDate(v.date)}</small>
          </button>`).join('')}</div>
        <p class="vd-count">${items.length} ${items.length === 1 ? 'video' : 'videos'}</p>
      </div>`;

    el.querySelectorAll('.vd-card').forEach((card) => {
      const item = items[Number(card.dataset.i)];
      probe(item).then(({ poster, duration }) => {
        const thumb = card.querySelector('.vd-thumb');
        if (poster && !thumb.querySelector('img')) thumb.insertAdjacentHTML('afterbegin', `<img src="${poster}" alt="">`);
        card.querySelector('.vd-dur').textContent = fmtTime(duration);
        item.poster ||= poster;
      });
    });

    const player = createVideoPlayer(el);
    el.querySelector('.vd-grid').addEventListener('click', (e) => {
      const card = e.target.closest('.vd-card');
      if (card) player.open(items[Number(card.dataset.i)]);
    });
    inst = { player };
  },

  unmount() {
    inst?.player.destroy();
    inst = null;
  }
});
