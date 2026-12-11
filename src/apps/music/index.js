import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { engine } from '../../audio/engine.js';
import { songs, albums, lists, fmtTime } from '../../audio/library.js';
import { g } from '../../audio/glyphs.js';
import { get, on } from '../../state.js';
import { createNavStack, createTabBar } from '../ui/navstack.js';
import { createNowPlaying } from './nowplaying.js';
import '../../styles/music.css';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const chevron = '<svg class="ios-row-chevron" viewBox="0 0 8 13" aria-hidden="true"><path d="m1.5 1.5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const cover = (url, cls = '') => `<span class="mu-cover ${cls}">${url ? `<img src="${url}" alt="" loading="lazy">` : g.note}</span>`;
const tabIcons = {
  playlists: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 8h14M4 13h14M4 18h8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M21 19.5V10l4-1" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="19" cy="19.5" r="2" fill="currentColor"/></svg>',
  albums: '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="4" y="4" width="20" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="14" cy="14" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="14" cy="14" r="1.2" fill="currentColor"/></svg>',
  songs: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M11 20V7l11-2.5v13" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8" cy="20" r="3" fill="currentColor"/><circle cx="19" cy="17.5" r="3" fill="currentColor"/></svg>'
};
const totalMin = (n) => `${n} ${n === 1 ? 'canción' : 'canciones'}`;

let inst = null;

registerApp({
  id: 'music',
  name: 'Música',
  icon: icons.music,
  theme: 'light',

  mount(el, params = {}) {
    el.classList.add('has-stack');
    el.innerHTML = `
      <div class="mu-stacks">
        <div class="mu-stack" data-stack="playlists"></div>
        <div class="mu-stack" data-stack="albums" hidden></div>
        <div class="mu-stack" data-stack="songs" hidden></div>
      </div>
      <div class="mu-mini" hidden>
        <button class="mu-mini-open" type="button" title="Abrir Ahora suena">
          <span class="mu-mini-cover"></span>
          <span class="mu-mini-text"><strong></strong><small></small></span>
        </button>
        <button class="mu-mini-btn mu-mini-play" type="button" aria-label="Reproducir">${g.play}</button>
        <button class="mu-mini-btn mu-mini-next" type="button" aria-label="Siguiente">${g.next}</button>
        <i class="mu-mini-progress"></i>
      </div>
      <nav></nav>`;

    const stacks = Object.fromEntries(['playlists', 'albums', 'songs'].map((id) => [id, createNavStack(el.querySelector(`[data-stack="${id}"]`))]));
    let tab = 'playlists';
    const tabbar = createTabBar(el.querySelector('nav'), [
      { id: 'playlists', label: 'Playlists', icon: tabIcons.playlists },
      { id: 'albums', label: 'Álbumes', icon: tabIcons.albums },
      { id: 'songs', label: 'Canciones', icon: tabIcons.songs }
    ], (id) => {
      tab = id;
      el.querySelectorAll('.mu-stack').forEach((s) => { s.hidden = s.dataset.stack !== id; });
    });
    tabbar.select('playlists');

    const np = createNowPlaying(el);

    // Reproduce y abre "Ahora suena" (R4.4)
    const playFrom = (list, i, opts) => {
      if (!list.length) return; // álbum o playlist todavía vacíos
      if (opts?.shuffle) engine.playQueue(list, 0, { shuffle: true });
      else engine.playTrackIn(list, i);
      np.open();
    };

    // ---- Filas de canciones ----
    const trackRows = (list, { numbered = false } = {}) => `
      <ul class="ios-list mu-tracks">${list.map((t, i) => `
        <li><button class="ios-row mu-track" type="button" data-i="${i}" data-id="${t.id}">
          ${numbered ? `<span class="mu-num">${i + 1}</span>` : cover(t.coverUrl, 'sm')}
          <span class="ios-row-text"><span class="ios-row-title">${esc(t.title)}</span>${numbered ? '' : `<span class="ios-row-sub">${esc(t.artist)}</span>`}</span>
          ${g.eq}<span class="mu-dur" data-src="${t.src}"></span>
        </button></li>`).join('')}</ul>`;

    const wireTracks = (content, list) => {
      content.addEventListener('click', (e) => {
        const shuffleBtn = e.target.closest('.mu-shuffle-all');
        if (shuffleBtn) { playFrom(list, 0, { shuffle: true }); return; }
        const row = e.target.closest('.mu-track');
        if (row) playFrom(list, Number(row.dataset.i));
      });
      content.querySelectorAll('.mu-dur').forEach((d) => {
        engine.getDuration({ src: d.dataset.src }).then((s) => { d.textContent = fmtTime(s); });
      });
      markCurrent(content);
    };

    // ---- Detalle de álbum / playlist ----
    const detail = (item, { numbered }) => ({
      title: item.title,
      render(content) {
        content.innerHTML = `
          <header class="mu-detail">
            ${cover(item.coverUrl, 'lg')}
            <div class="mu-detail-text">
              <h2>${esc(item.title)}</h2>
              ${item.artist ? `<p class="mu-accent">${esc(item.artist)}</p>` : ''}
              <p class="mu-muted">${[item.year, totalMin(item.tracks.length)].filter(Boolean).join(' · ')}</p>
              ${item.tracks.length ? `<button class="mu-shuffle-all" type="button">${g.shuffle}<span>Aleatorio</span></button>` : ''}
            </div>
          </header>
          ${item.note ? `<figure class="mu-note" aria-label="Nota"><span class="mu-note-band" aria-hidden="true"></span><p>${esc(item.note)}</p></figure>` : ''}
          ${item.tracks.length ? trackRows(item.tracks, { numbered }) : item.note ? '' : '<p class="mu-empty">Sin canciones todavía.</p>'}`;
        wireTracks(content, item.tracks);
      }
    });

    // ---- Playlists ----
    stacks.playlists.push({
      title: 'Playlists',
      render(content) {
        content.innerHTML = `<ul class="ios-list">${lists.map((p, i) => `
          <li><button class="ios-row mu-coll" type="button" data-i="${i}">${cover(p.coverUrl, 'md')}
            <span class="ios-row-text"><span class="ios-row-title">${esc(p.title)}</span><span class="ios-row-sub">${totalMin(p.tracks.length)}</span></span>${chevron}</button></li>`).join('')}</ul>`;
        content.addEventListener('click', (e) => {
          const row = e.target.closest('.mu-coll');
          if (row) stacks.playlists.push(detail(lists[Number(row.dataset.i)], { numbered: false }));
        });
      }
    });

    // ---- Álbumes (cuadrícula) ----
    stacks.albums.push({
      title: 'Álbumes',
      render(content) {
        content.innerHTML = `<div class="mu-album-grid">${albums.map((a, i) => `
          <button class="mu-album" type="button" data-i="${i}">${cover(a.coverUrl, 'grid')}
            <strong>${esc(a.title)}</strong><small>${esc(a.artist)}</small></button>`).join('')}</div>`;
        content.addEventListener('click', (e) => {
          const card = e.target.closest('.mu-album');
          if (card) stacks.albums.push(detail(albums[Number(card.dataset.i)], { numbered: true }));
        });
      }
    });

    // ---- Canciones ----
    const sorted = [...songs].sort((a, b) => a.title.localeCompare(b.title, 'es'));
    stacks.songs.push({
      title: 'Canciones',
      render(content) {
        content.innerHTML = `<button class="ios-row mu-shuffle-all mu-shuffle-row" type="button"><span>Aleatorio</span>${g.shuffle}</button>${trackRows(sorted)}`;
        wireTracks(content, sorted);
      }
    });

    // ---- Indicador de la canción actual y mini-reproductor ----
    function markCurrent(root = el) {
      const { track, playing } = engine.state;
      root.querySelectorAll('.mu-track').forEach((r) => {
        const cur = track && r.dataset.id === track.id;
        r.classList.toggle('is-current', Boolean(cur));
        r.classList.toggle('is-playing', Boolean(cur && playing));
      });
    }
    const mini = el.querySelector('.mu-mini');
    const paintMini = () => {
      const { track, playing } = engine.state;
      mini.hidden = !track || track.kind !== 'music';
      el.classList.toggle('has-mini', !mini.hidden);
      if (!track) return;
      mini.querySelector('.mu-mini-cover').innerHTML = track.coverUrl ? `<img src="${track.coverUrl}" alt="">` : g.note;
      mini.querySelector('strong').textContent = track.title;
      mini.querySelector('small').textContent = track.artist;
      const play = mini.querySelector('.mu-mini-play');
      play.innerHTML = playing ? g.pause : g.play;
      play.setAttribute('aria-label', playing ? 'Pausa' : 'Reproducir');
    };
    const paintMiniTime = ({ current, duration }) => {
      mini.querySelector('.mu-mini-progress').style.transform = `scaleX(${Number.isFinite(duration) && duration > 0 ? current / duration : 0})`;
    };
    mini.querySelector('.mu-mini-open').addEventListener('click', () => np.open());
    mini.querySelector('.mu-mini-play').addEventListener('click', () => engine.toggle());
    mini.querySelector('.mu-mini-next').addEventListener('click', () => engine.next());

    const offs = [
      on('audio:track', () => { paintMini(); markCurrent(); }),
      on('audio:state', () => { paintMini(); markCurrent(); }),
      on('audio:time', paintMiniTime)
    ];
    paintMini();
    paintMiniTime(engine.state);

    // Teclado: Esc cierra "Ahora suena" o vuelve atrás; Espacio = reproducir/pausa
    const onKey = (e) => {
      if (get('lock') !== 'unlocked') return;
      if (e.key === 'Escape') {
        if (np.isOpen) { np.close(); e.preventDefault(); e.stopPropagation(); return; }
        if (stacks[tab].depth > 1) { stacks[tab].pop(); e.preventDefault(); e.stopPropagation(); }
      }
      if (e.key === ' ' && !e.target.closest?.('button, input') && engine.state.track) { e.preventDefault(); engine.toggle(); }
    };
    window.addEventListener('keydown', onKey, true);

    inst = { np, onKey, offs };
    if (params.nowPlaying) np.open({ instant: true });
  },

  update(params = {}) {
    if (params.nowPlaying) inst?.np.open();
  },

  unmount() {
    if (!inst) return;
    inst.np.destroy();
    inst.offs.forEach((off) => off());
    window.removeEventListener('keydown', inst.onKey, true);
    inst = null;
  }
});
