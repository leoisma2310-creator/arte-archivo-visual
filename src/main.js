import './styles/tokens.css';
import './styles/inventory.css';
import { photos, albums, photoSrc } from './data/photos.js';
import { tracks, musicAlbums, playlists, videos, voiceNotes, mediaSrc } from './data/media.js';

// F0: inventario para comprobar que todo el contenido carga desde /public y los archivos de datos.
const app = document.querySelector('#app');
const pad = (n) => String(n).padStart(3, '0');

app.innerHTML = `
<main class="inv">
  <h1>ARTE<br>INVENTARIO F0</h1>
  <p>${photos.length} fotos · ${albums.length} álbum(es) · ${tracks.length} pistas · ${musicAlbums.length} álbumes · ${playlists.length} playlists · ${videos.length} video(s) · ${voiceNotes.length} notas de voz</p>

  <h2>Fotos</h2>
  <div class="inv-grid">
    ${photos.map((p, i) => `<figure><img src="${photoSrc(p)}" alt="${p.title}" loading="lazy"><figcaption>${pad(i + 1)} · ${p.title}</figcaption></figure>`).join('')}
  </div>

  <h2>Pistas</h2>
  <div class="inv-list">
    ${tracks.map((t) => `<div class="inv-row"><img src="${mediaSrc.cover(t.cover)}" alt=""><span>${t.title} — ${t.artist}</span><audio controls preload="none" src="${mediaSrc.track(t)}"></audio></div>`).join('')}
  </div>

  <h2>Playlists</h2>
  <div class="inv-list">
    ${playlists.map((pl) => `<div class="inv-row"><img src="${mediaSrc.cover(pl.cover)}" alt=""><span>${pl.title}</span><span>${pl.trackIds.length} pistas</span></div>`).join('')}
  </div>

  <h2>Notas de voz</h2>
  <div class="inv-list">
    ${voiceNotes.map((n) => `<div class="inv-row"><span>🎙</span><span>${n.title} · ${n.date}</span><audio controls preload="none" src="${mediaSrc.voice(n)}"></audio></div>`).join('')}
  </div>

  <h2>Videos</h2>
  ${videos.map((v) => `<p>${v.title}</p><video controls preload="metadata" src="${mediaSrc.video(v)}"></video>`).join('')}
</main>`;
