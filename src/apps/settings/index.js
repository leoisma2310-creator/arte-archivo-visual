import { gsap } from 'gsap';
import { fromTo } from '../../ui/anim.js';
import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { photos, thumbSrc, photoSrc } from '../../data/photos.js';
import { wallpapers, wallpaperSrc } from '../../data/wallpapers.js';
import { secret } from '../../data/media.js';
import { songs, notes } from '../../audio/library.js';
import { videos } from '../../data/media.js';
import { get, on } from '../../state.js';
import { getPref, setPref, hideSecret } from '../../system/prefs.js';
import { createNavStack } from '../ui/navstack.js';
import { systemReducesMotion } from '../../ui/motion.js';
import '../../styles/settings.css';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const chevron = '<svg class="ios-row-chevron" viewBox="0 0 8 13" aria-hidden="true"><path d="m1.5 1.5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const badge = (color, svg) => `<span class="st-badge" style="background:${color}">${svg}</span>`;
const glyph = {
  airplane: '<svg viewBox="0 0 24 24"><path d="M21 15.5v-1.8l-8-5V3.5a1.5 1.5 0 0 0-3 0v5.2l-8 5v1.8l8-2.4v5.1l-2.2 1.6v1.4l3.7-1 3.7 1v-1.4L13 18.2v-5.1z" fill="#fff"/></svg>',
  wifi: '<svg viewBox="0 0 24 24"><path d="M12 19.5 9 16.3a4.2 4.2 0 0 1 6 0zm-5-5.2-1.7-1.8a9.5 9.5 0 0 1 13.4 0L17 14.3a7 7 0 0 0-10 0zM3.6 10.7 2 9a14 14 0 0 1 20 0l-1.6 1.7a11.7 11.7 0 0 0-16.8 0z" fill="#fff"/></svg>',
  wallpaper: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="1.6" fill="#fff"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#fff"/><path d="M15 9a4 4 0 0 1 0 6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
  brightness: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="#fff"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M12 11v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="8" r="1.2" fill="#fff"/></svg>',
  motion: '<svg viewBox="0 0 24 24"><path d="M3 15c3-6 6-6 9 0s6 6 9 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="3.5" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M11.5 12H20m-2.5 0v3" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>'
};
const toggle = (key, label) => `<label class="st-switch"><input type="checkbox" role="switch" data-pref="${key}" aria-label="${label}"${getPref(key) ? ' checked' : ''}><span></span></label>`;

let inst = null;

/** Ajustes (R8): fondos de pantalla, sonidos, brillo, modo avión e información del archivo. */
registerApp({
  id: 'settings',
  name: 'Ajustes',
  icon: icons.settings,
  theme: 'light',

  mount(el) {
    inst = { offs: [], onKey: null, closePreview: null };
    el.classList.add('has-stack');
    el.innerHTML = '<div class="st-stack"></div>';
    const stack = createNavStack(el.querySelector('.st-stack'));

    // ---- Raíz ----
    stack.push({
      title: 'Ajustes',
      render(content) {
        content.innerHTML = `
          <div class="st-group">
            <div class="ios-row st-row">${badge('#ff9500', glyph.airplane)}<span class="ios-row-text"><span class="ios-row-title">Modo avión</span></span>${toggle('airplane', 'Modo avión')}</div>
            <div class="ios-row st-row">${badge('#007aff', glyph.wifi)}<span class="ios-row-text"><span class="ios-row-title">Wi-Fi</span></span>${toggle('wifi', 'Wi-Fi')}</div>
          </div>
          <div class="st-group">
            <button class="ios-row st-row" type="button" data-push="wallpaper">${badge('#34aadc', glyph.wallpaper)}<span class="ios-row-text"><span class="ios-row-title">Fondo de pantalla</span></span>${chevron}</button>
            <div class="ios-row st-row">${badge('#ff2d55', glyph.sound)}<span class="ios-row-text"><span class="ios-row-title">Sonidos</span></span>${toggle('sfx', 'Sonidos de interfaz')}</div>
            <div class="ios-row st-row">${badge('#34c759', glyph.motion)}<span class="ios-row-text"><span class="ios-row-title">Animaciones completas</span><span class="ios-row-sub st-motion-sub">${systemReducesMotion() ? 'Ignora «reducir movimiento» de tu sistema' : 'Tu sistema ya muestra todas las animaciones'}</span></span>${toggle('fullMotion', 'Animaciones completas')}</div>
            <div class="ios-row st-row st-bright">${badge('#5856d6', glyph.brightness)}<input class="np-range st-range" type="range" min="20" max="100" value="${Math.round(getPref('brightness') * 100)}" aria-label="Brillo"></div>
          </div>
          <div class="st-group">
            <button class="ios-row st-row" type="button" data-push="info">${badge('#8e8e93', glyph.info)}<span class="ios-row-text"><span class="ios-row-title">Información</span></span>${chevron}</button>
            <div class="ios-row st-row st-secret">${badge('#1c1c1e', glyph.key)}<span class="ios-row-text"><span class="ios-row-title">Código secreto</span><span class="ios-row-sub st-secret-sub"></span></span><button class="nav-btn st-hide" type="button" hidden>Ocultar</button></div>
          </div>
          <p class="st-foot">ARTE · Archivo visual · Vol. 01</p>`;
        wireRoot(content);
      }
    });

    function wireRoot(content) {
      const paintSecret = () => {
        const on = get('secret') === true;
        content.querySelector('.st-secret-sub').textContent = on ? `Álbum “${secret.albumTitle}” visible` : 'Introdúcelo en la pantalla de bloqueo';
        content.querySelector('.st-hide').hidden = !on;
      };
      paintSecret();
      const range = content.querySelector('.st-range');
      const fill = () => range.style.setProperty('--p', `${((range.value - 20) / 80) * 100}%`);
      fill();
      content.addEventListener('change', (e) => {
        const box = e.target.closest('input[data-pref]');
        if (box) setPref(box.dataset.pref, box.checked);
      });
      range.addEventListener('input', () => { setPref('brightness', range.value / 100); fill(); });
      content.addEventListener('click', (e) => {
        const push = e.target.closest('[data-push]');
        if (push?.dataset.push === 'wallpaper') stack.push(wallpaperPage());
        if (push?.dataset.push === 'info') stack.push(infoPage());
        if (e.target.closest('.st-hide')) hideSecret();
      });
      // Sincroniza si cambian desde el Centro de control
      inst.offs.push(
        ...['airplane', 'wifi', 'sfx', 'fullMotion'].map((k) => on(`pref:${k}`, (v) => { const i = content.querySelector(`input[data-pref="${k}"]`); if (i) i.checked = v; })),
        on('pref:brightness', (v) => { range.value = Math.round(v * 100); fill(); }),
        on('secret:change', paintSecret)
      );
    }

    // ---- Fondo de pantalla ----
    const wallpaperPage = () => ({
      title: 'Fondo de pantalla',
      render(content) {
        const builtIn = wallpapers.map((w) => ({ url: wallpaperSrc(w), thumb: wallpaperSrc(w), title: w.title }));
        const fromPhotos = photos.filter((p) => !p.hidden).map((p) => ({ url: photoSrc(p), thumb: thumbSrc(p), title: p.title }));
        const all = [...builtIn, ...fromPhotos];
        const cell = (w, i) => `<button class="st-wp" type="button" data-i="${i}" aria-label="${esc(w.title)}"><img src="${w.thumb}" alt="" loading="lazy"></button>`;
        content.innerHTML = `
          <div class="st-current">
            <figure><img src="${getPref('wpLock')}" alt=""><figcaption>Bloqueo</figcaption></figure>
            <figure><img src="${getPref('wpHome')}" alt=""><figcaption>Inicio</figcaption></figure>
          </div>
          <h2 class="st-head">Fondos</h2>
          <div class="st-wp-grid">${builtIn.map(cell).join('')}</div>
          <h2 class="st-head">Fotos</h2>
          <div class="st-wp-grid">${fromPhotos.map((w, i) => cell(w, i + builtIn.length)).join('')}</div>`;
        content.addEventListener('click', (e) => {
          const b = e.target.closest('.st-wp');
          if (b) preview(all[Number(b.dataset.i)], content);
        });
      }
    });

    // Vista previa con "Fijar en bloqueo / inicio / ambas"
    function preview(w, content) {
      const sheet = document.createElement('div');
      sheet.className = 'st-preview';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-label', 'Vista previa del fondo');
      sheet.innerHTML = `
        <img src="${w.url}" alt="">
        <div class="st-preview-clock" aria-hidden="true">${new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(new Date())}</div>
        <div class="st-actions">
          <button type="button" data-set="lock">Fijar en pantalla bloqueada</button>
          <button type="button" data-set="home">Fijar en pantalla de inicio</button>
          <button type="button" data-set="both">Fijar en ambas</button>
          <button type="button" class="st-cancel">Cancelar</button>
        </div>`;
      el.append(sheet);
      fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      const done = () => sheet.remove();
      sheet.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const set = b.dataset.set;
        if (set === 'lock' || set === 'both') setPref('wpLock', w.url);
        if (set === 'home' || set === 'both') setPref('wpHome', w.url);
        if (set) {
          const imgs = content.querySelectorAll('.st-current img');
          imgs[0].src = getPref('wpLock');
          imgs[1].src = getPref('wpHome');
        }
        done();
      });
      sheet.querySelector('button').focus({ preventScroll: true });
      inst.closePreview = done;
    }

    // ---- Información ----
    const infoPage = () => ({
      title: 'Información',
      render(content) {
        const rows = [
          ['Nombre', 'ARTE'],
          ['Fotos', photos.filter((p) => !p.hidden).length],
          ['Canciones', songs.length],
          ['Videos', videos.length],
          ['Notas de voz', notes.length],
          ['Versión', '2.0 (2016)'],
          ['Operador', 'ARTE'],
          ['Modelo', 'Unidad de memoria 01']
        ];
        content.innerHTML = `<div class="st-group">${rows.map(([k, v]) => `<div class="ios-row st-row st-info"><span class="ios-row-title">${k}</span><span class="st-value">${esc(v)}</span></div>`).join('')}</div>`;
      }
    });

    const onKey = (e) => {
      if (e.key !== 'Escape' || get('lock') !== 'unlocked') return;
      if (inst?.closePreview && el.querySelector('.st-preview')) { inst.closePreview(); e.preventDefault(); e.stopPropagation(); return; }
      if (stack.depth > 1) { stack.pop(); e.preventDefault(); e.stopPropagation(); }
    };
    inst.onKey = onKey;
    window.addEventListener('keydown', onKey, true);
  },

  unmount() {
    if (!inst) return;
    inst.offs.forEach((off) => off());
    window.removeEventListener('keydown', inst.onKey, true);
    inst = null;
  }
});
