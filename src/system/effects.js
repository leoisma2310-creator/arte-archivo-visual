import { on } from '../state.js';
import { getPref } from './prefs.js';
import { engine } from '../audio/engine.js';
import { absUrl } from '../ui/url.js';

/**
 * Aplica las preferencias al DOM: brillo (oscurece todo el sitio), linterna (luz que sigue al cursor
 * fuera del teléfono), modo avión (silencia y quita la señal) y fondos de pantalla.
 */
export function initEffects({ screen, statusbar }) {
  // ---- Brillo ----
  const dim = document.createElement('div');
  dim.className = 'fx-dim';
  dim.setAttribute('aria-hidden', 'true');
  document.body.append(dim);
  const applyBrightness = (v) => { dim.style.opacity = String((1 - v) * 0.85); };

  // ---- Linterna ----
  const torch = document.createElement('div');
  torch.className = 'fx-torch';
  torch.setAttribute('aria-hidden', 'true');
  document.body.append(torch);
  const moveTorch = (e) => {
    torch.style.setProperty('--x', `${e.clientX}px`);
    torch.style.setProperty('--y', `${e.clientY}px`);
  };
  window.addEventListener('pointermove', moveTorch, { passive: true });
  const applyTorch = (onOff) => {
    document.documentElement.classList.toggle('torch-on', onOff);
    if (onOff && !torch.style.getPropertyValue('--x')) {
      torch.style.setProperty('--x', `${window.innerWidth / 2}px`);
      torch.style.setProperty('--y', `${window.innerHeight / 3}px`);
    }
  };

  // ---- Modo avión / Wi-Fi ----
  const applyAirplane = (onOff) => {
    statusbar.toggleAttribute('data-airplane', onOff);
    if (onOff) engine.hold('airplane'); else engine.release('airplane');
  };
  const applyWifi = (onOff) => statusbar.toggleAttribute('data-nowifi', !onOff);

  // ---- Fondos ----
  const wallpaper = screen.querySelector('.wallpaper');
  const lock = screen.querySelector('#lock');
  const applyHome = (url) => wallpaper.style.setProperty('--wallpaper', `url('${absUrl(url)}')`);
  const applyLock = (url) => lock?.style.setProperty('--wallpaper', `url('${absUrl(url)}')`);

  applyBrightness(getPref('brightness'));
  applyTorch(getPref('flashlight'));
  applyAirplane(getPref('airplane'));
  applyWifi(getPref('wifi'));
  applyHome(getPref('wpHome'));
  applyLock(getPref('wpLock'));
  on('pref:brightness', applyBrightness);
  on('pref:flashlight', applyTorch);
  on('pref:airplane', applyAirplane);
  on('pref:wifi', applyWifi);
  on('pref:wpHome', applyHome);
  on('pref:wpLock', applyLock);
}
