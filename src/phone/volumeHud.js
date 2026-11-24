import { gsap } from 'gsap';
import { engine } from '../audio/engine.js';
import { g } from '../audio/glyphs.js';

const STEPS = 16;

/** Botones físicos de volumen + el recuadro de volumen de la época (HUD con 16 segmentos). */
export function createVolumeHud(screen, phone) {
  screen.insertAdjacentHTML('beforeend', `
    <div class="vhud" aria-hidden="true">
      <div class="vhud-icon">${g.volHigh}</div>
      <span class="vhud-label">Volumen</span>
      <div class="vhud-steps">${'<i></i>'.repeat(STEPS)}</div>
    </div>
    <div class="sr-only" id="volumeLive" aria-live="polite"></div>`);
  const hud = screen.querySelector('.vhud');
  const steps = [...hud.querySelectorAll('.vhud-steps i')];
  const live = screen.querySelector('#volumeLive');
  let timer = 0;

  const show = (v) => {
    const n = Math.round(v * STEPS);
    steps.forEach((s, i) => s.classList.toggle('on', i < n));
    hud.classList.toggle('muted', n === 0);
    live.textContent = `Volumen ${Math.round(v * 100)} %`;
    gsap.killTweensOf(hud);
    gsap.set(hud, { visibility: 'visible', scale: 1 });
    gsap.to(hud, { opacity: 1, duration: 0.15 });
    clearTimeout(timer);
    timer = setTimeout(() => {
      gsap.killTweensOf(hud);
      gsap.to(hud, { autoAlpha: 0, duration: 0.4 });
      timer = setTimeout(() => { gsap.killTweensOf(hud); gsap.set(hud, { autoAlpha: 0 }); }, 450);
    }, 1400);
  };
  gsap.set(hud, { autoAlpha: 0, scale: 0.95 });

  const step = (dir) => {
    const v = Math.round(engine.state.volume * STEPS + dir) / STEPS;
    engine.setVolume(v);
    show(engine.state.volume);
  };
  phone.querySelector('[data-hw="vol-up"]').addEventListener('click', () => step(1));
  phone.querySelector('[data-hw="vol-down"]').addEventListener('click', () => step(-1));
  return { show, step };
}
