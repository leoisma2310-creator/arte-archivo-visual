import { gsap } from 'gsap';
import { emit, on } from '../state.js';
import { getPref, setPref } from '../system/prefs.js';

const bell = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a5.5 5.5 0 0 0-5.5 5.5v4.2L4.8 15.5v1h14.4v-1l-1.7-2.8V8.5A5.5 5.5 0 0 0 12 3zm-2 15a2 2 0 0 0 4 0z" fill="currentColor"/></svg>';
const bellOff = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a5.5 5.5 0 0 0-5.5 5.5v4.2L4.8 15.5v1h14.4v-1l-1.7-2.8V8.5A5.5 5.5 0 0 0 12 3zm-2 15a2 2 0 0 0 4 0z" fill="currentColor"/><path d="M4 4l16 16" stroke="#e5e5ea" stroke-width="3.2"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="1.6"/></svg>';

/** Interruptor de silencio (activa/desactiva los sonidos de interfaz) y banner de notificación. */
export function createHardware(screen, phone) {
  screen.insertAdjacentHTML('beforeend', `
    <div class="vhud vhud-bell" aria-hidden="true"><div class="vhud-icon"></div><span class="vhud-label"></span></div>
    <div class="banner" role="status" aria-live="polite"><span class="banner-app">Vault</span><span class="banner-text"></span></div>`);
  const hud = screen.querySelector('.vhud-bell');
  const banner = screen.querySelector('.banner');
  gsap.set(hud, { autoAlpha: 0 });
  let t1 = 0;
  let t2 = 0;

  const sw = phone.querySelector('[data-hw="mute"]');
  const paintSwitch = (v) => sw.classList.toggle('is-silent', !v);
  paintSwitch(getPref('sfx'));
  sw.addEventListener('click', () => {
    const next = !getPref('sfx');
    setPref('sfx', next);
    hud.querySelector('.vhud-icon').innerHTML = next ? bell : bellOff;
    hud.querySelector('.vhud-label').textContent = next ? 'Timbre' : 'Silencio';
    navigator.vibrate?.(30);
    gsap.killTweensOf(hud);
    gsap.set(hud, { visibility: 'visible' });
    gsap.to(hud, { opacity: 1, duration: 0.15 });
    clearTimeout(t1);
    t1 = setTimeout(() => { gsap.killTweensOf(hud); gsap.set(hud, { autoAlpha: 0 }); }, 1300);
  });
  on('pref:sfx', paintSwitch);

  // Banner tipo notificación de la época
  on('toast', (msg) => {
    banner.querySelector('.banner-text').textContent = msg;
    banner.classList.add('show');
    clearTimeout(t2);
    t2 = setTimeout(() => banner.classList.remove('show'), 2600);
  });
}
