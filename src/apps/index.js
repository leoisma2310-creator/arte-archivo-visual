import { registerApp } from '../phone/appManager.js';
import { icons } from '../phone/icons.js';
import { photos, photoSrc } from '../data/photos.js';

/**
 * Apps provisionales de F1. Cada fase sustituye su `mount` por la app real:
 *   F3 Fotos · F4 Música · F5 Videos y Notas de voz · F6 Ajustes
 */
const shell = (title, body) => `
  <header class="ios-nav"><span></span><h1>${title}</h1><span></span></header>
  <div class="ios-content">${body}</div>`;

const soon = (phase, text) => `
  <div class="ios-group">
    <div class="ios-cell"><strong>Llega en ${phase}</strong></div>
    <div class="ios-cell ios-cell-sub">${text}</div>
  </div>
  <p class="ios-footnote">Pulsa el botón de inicio, desliza desde abajo o presiona Esc para volver.</p>`;

registerApp({
  id: 'photos',
  name: 'Fotos',
  icon: icons.photos,
  theme: 'light',
  mount(el, params) { this.render(el, params); },
  update(params) { const el = document.querySelector('.app-photos'); if (el) this.render(el, params); },
  render(el, { photoId } = {}) {
    const photo = photos.find((p) => p.id === photoId);
    el.innerHTML = shell('Fotos', `
      ${photo ? `<figure class="ios-preview"><img src="${photoSrc(photo)}" alt="${photo.title}"><figcaption>${photo.title}</figcaption></figure>` : ''}
      ${soon('la Fase 3', 'Álbumes, grilla de todas las fotos, visor con swipe, zoom y metadatos.')}`);
  }
});

registerApp({
  id: 'music',
  name: 'Música',
  icon: icons.music,
  theme: 'light',
  mount(el) { el.innerHTML = shell('Música', soon('la Fase 4', 'Playlists, álbumes, canciones y la pantalla “Ahora suena”. La música seguirá sonando fuera de la app.')); }
});

registerApp({
  id: 'videos',
  name: 'Videos',
  icon: icons.videos,
  theme: 'dark',
  mount(el) { el.innerHTML = shell('Videos', soon('la Fase 5', 'Grilla de videos y reproductor con giro a horizontal.')); }
});

registerApp({
  id: 'voice',
  name: 'Notas de voz',
  icon: icons.voice,
  theme: 'dark',
  mount(el) { el.innerHTML = shell('Notas de voz', soon('la Fase 5', 'Lista de grabaciones con forma de onda.')); }
});

registerApp({
  id: 'settings',
  name: 'Ajustes',
  icon: icons.settings,
  theme: 'light',
  mount(el) { el.innerHTML = shell('Ajustes', soon('la Fase 6', 'Fondos de pantalla, sonidos y más.')); }
});
