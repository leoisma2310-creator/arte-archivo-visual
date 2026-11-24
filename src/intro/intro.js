import { gsap } from 'gsap';
import { fromTo } from '../ui/anim.js';
import { photos, thumbSrc } from '../data/photos.js';
import { emit } from '../state.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEEN_KEY = 'arte:booted';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Precarga imágenes clave e informa el progreso real (0..1). Nunca tarda más de `timeout`. */
function preload(urls, onProgress, timeout = 3000) {
  let done = 0;
  const one = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => { done++; onProgress(done / urls.length); resolve(); };
    img.src = src;
  });
  return Promise.race([Promise.all(urls.map(one)), wait(timeout)]);
}

/**
 * Secuencia de entrada (R1): teléfono entra → logo de arranque con progreso real →
 * pantalla de bloqueo. El desbloqueo lo hace el visitante.
 */
export function runIntro({ phone, screen, lock, header }) {
  const repeat = sessionStorage.getItem(SEEN_KEY) === '1';
  const rm = reduced();
  const lines = header ? [...header.querySelectorAll('.reveal > span')] : [];

  screen.insertAdjacentHTML('beforeend', `
    <div class="boot" id="boot">
      <div class="boot-logo" aria-label="ARTE">ARTE</div>
      <div class="boot-bar" role="progressbar" aria-label="Cargando" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <button class="boot-skip" type="button">Saltar intro</button>
    </div>`);
  const boot = screen.querySelector('#boot');
  const bar = boot.querySelector('.boot-bar');
  const fill = bar.querySelector('i');
  const logo = boot.querySelector('.boot-logo');

  let finished = false;
  const finish = () => {
    finished = true;
    sessionStorage.setItem(SEEN_KEY, '1');
    document.removeEventListener('keydown', onKey);
    boot.remove();
  };

  const skip = () => {
    if (finished) return;
    gsap.killTweensOf([phone, logo, fill, bar, boot, ...lines]);
    gsap.set([phone, ...lines], { clearProps: 'all' });
    finish();
    lock.unlockInstant();
    emit('intro:skip');
  };
  const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); skip(); } };
  document.addEventListener('keydown', onKey);
  boot.querySelector('.boot-skip').addEventListener('click', skip);

  // Tipografía exterior que entra por líneas
  if (lines.length && !rm) gsap.from(lines, { yPercent: 110, duration: repeat ? 0.6 : 1.1, stagger: 0.08, ease: 'expo.out', delay: 0.1 });

  // Visitas repetidas: intro corta (CA1.2)
  if (repeat) {
    gsap.set(boot, { autoAlpha: 0 });
    return wait(rm ? 0 : 250).then(() => { if (finished) return; finish(); lock.wake(); });
  }

  // Primera visita
  if (!rm) gsap.from(phone, { y: 70, opacity: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity' });
  gsap.from(logo, { opacity: 0, duration: rm ? 0.2 : 0.6, delay: rm ? 0 : 0.5 });
  gsap.from(bar, { opacity: 0, duration: 0.4, delay: rm ? 0 : 0.8 });

  const urls = [
    `${import.meta.env.BASE_URL}wallpapers/fondo.webp`,
    ...photos.filter((p) => !p.hidden).slice(0, 16).map(thumbSrc)
  ];
  const loading = preload(urls, (p) => {
    gsap.to(fill, { scaleX: p, duration: 0.3, ease: 'power1.out', overwrite: true });
    bar.setAttribute('aria-valuenow', Math.round(p * 100));
  });

  return Promise.all([loading, wait(rm ? 300 : 1700)]).then(() => {
    if (finished) return;
    gsap.to(fill, { scaleX: 1, duration: 0.2, overwrite: true });
    gsap.to(boot, { autoAlpha: 0, duration: rm ? 0.15 : 0.35, delay: 0.25 });
    // El cambio de estado no depende de que la animación termine (pestañas en segundo plano, etc.)
    return wait(rm ? 400 : 650).then(() => { if (finished) return; finish(); lock.wake(); });
  });
}

/** Entrada de iconos al desbloquear: vuelan desde fuera hacia su sitio. */
export function enterHome(home, wallpaper) {
  if (reduced()) { gsap.from(home, { opacity: 0, duration: 0.2 }); return; }
  const icons = home.querySelectorAll('.sb-page:not([inert]) .sb-icon');
  const dock = home.querySelector('.sb-dock');
  fromTo(icons,
    { scale: 1.9, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.75, ease: 'expo.out', stagger: { each: 0.018, from: 'center', grid: 'auto' }, clearProps: 'transform,opacity' });
  fromTo(dock, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'expo.out', delay: 0.1, clearProps: 'transform' });
  fromTo(home.querySelector('.sb-dots'), { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.3, clearProps: 'opacity' });
  if (wallpaper) fromTo(wallpaper, { scale: 1.15 }, { scale: 1, duration: 0.9, ease: 'expo.out' });
}
