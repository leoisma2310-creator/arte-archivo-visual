import { emit, set } from '../state.js';
import { defaultWallpaper } from '../data/wallpapers.js';

/**
 * Preferencias del teléfono compartidas por Ajustes, Centro de control y efectos.
 * Se guardan en localStorage (salvo modo avión y linterna, que empiezan apagados en cada visita).
 * Evento: `pref:<clave>` con el nuevo valor.
 */
const KEY = 'arte:prefs';
const SECRET_KEY = 'arte:secret';
const volatile = new Set(['airplane', 'flashlight']);
const defaults = {
  sfx: true,
  fullMotion: false,
  brightness: 1,
  airplane: false,
  wifi: true,
  flashlight: false,
  wpHome: defaultWallpaper,
  wpLock: defaultWallpaper
};

let stored = {};
try { stored = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
const prefs = { ...defaults, ...stored };
volatile.forEach((k) => { prefs[k] = defaults[k]; });

const save = () => {
  const out = Object.fromEntries(Object.entries(prefs).filter(([k]) => !volatile.has(k)));
  localStorage.setItem(KEY, JSON.stringify(out));
};

export const getPref = (k) => prefs[k];

export function setPref(k, v) {
  if (prefs[k] === v) return;
  prefs[k] = v;
  save();
  emit(`pref:${k}`, v);
}

// ---- Código secreto (dura la sesión: al cerrar el navegador vuelve a ocultarse) ----
set('secret', sessionStorage.getItem(SECRET_KEY) === '1');

export function unlockSecret() {
  sessionStorage.setItem(SECRET_KEY, '1');
  set('secret', true);
}

export function hideSecret() {
  sessionStorage.removeItem(SECRET_KEY);
  set('secret', false);
}
