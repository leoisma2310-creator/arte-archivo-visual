import { get, on } from '../state.js';
import { reducedMotion } from '../ui/motion.js';

/**
 * Cursor personalizado (R11): punto + anillo con etiqueta según lo que hay debajo
 * (VER, ABRIR, PLAY, ARRASTRA) e inclinación 3D sutil del teléfono siguiendo al ratón.
 * Solo con ratón y sin movimiento reducido (CA11.1); se enciende/apaga en vivo si cambia
 * la opción del sistema o «Animaciones completas» en Ajustes.
 */
const LABELS = [
  ['[data-cursor="play"], .np-play, .lm-play, .cc-play, .vn-play, .vp-play, .mu-mini-play', 'Play'],
  ['[data-cursor="ver"], .ph-cell, .st-wp, .vd-card', 'Ver'],
  ['.sb-icon, .mu-album, .mu-coll, .mu-track, .ios-row, .cc-short', 'Abrir'],
  ['.lock, .sb-pages, .vw-stage, .np-art, .cc-edge, .vn-wave', 'Arrastra']
];

export function initCursor({ stage, tiltTarget }) {
  const fine = window.matchMedia('(pointer: fine)');
  const root = document.documentElement;
  document.body.insertAdjacentHTML('beforeend', '<div class="cur-ring" aria-hidden="true"><span></span></div><div class="cur-dot" aria-hidden="true"></div>');
  const ring = document.querySelector('.cur-ring');
  const dot = document.querySelector('.cur-dot');
  const label = ring.querySelector('span');

  const p = { x: innerWidth / 2, y: innerHeight / 2, rx: innerWidth / 2, ry: innerHeight / 2 };
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  let visible = false;
  let enabled = false;
  let raf = 0;

  window.addEventListener('pointermove', (e) => {
    if (!enabled || e.pointerType !== 'mouse') return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (!visible) { visible = true; p.rx = p.x; p.ry = p.y; root.classList.add('cursor-in'); }
    const r = stage.getBoundingClientRect();
    tilt.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    tilt.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { visible = false; root.classList.remove('cursor-in'); tilt.tx = 0; tilt.ty = 0; });
  window.addEventListener('pointerdown', () => ring.classList.add('down'));
  window.addEventListener('pointerup', () => ring.classList.remove('down'));

  document.addEventListener('pointerover', (e) => {
    if (!enabled) return;
    const t = e.target;
    let text = '';
    for (const [sel, txt] of LABELS) { if (t.closest?.(sel)) { text = txt; break; } }
    const interactive = !text && t.closest?.('button, a, input, label, [role="button"], [role="slider"]');
    label.textContent = text;
    ring.classList.toggle('has-label', Boolean(text));
    ring.classList.toggle('hover', Boolean(interactive));
  });

  const frame = () => {
    p.rx += (p.x - p.rx) * 0.2;
    p.ry += (p.y - p.ry) * 0.2;
    dot.style.transform = `translate(${p.x}px, ${p.y}px)`;
    ring.style.transform = `translate(${p.rx}px, ${p.ry}px)`;
    const flat = get('landscape');
    tilt.x += ((flat ? 0 : tilt.tx) - tilt.x) * 0.06;
    tilt.y += ((flat ? 0 : tilt.ty) - tilt.y) * 0.06;
    if (tiltTarget) {
      tiltTarget.style.transform = `perspective(1400px) rotateY(${(tilt.x * 6).toFixed(2)}deg) rotateX(${(-tilt.y * 5).toFixed(2)}deg)`;
      tiltTarget.style.setProperty('--glare-x', `${50 + tilt.x * 30}%`);
      tiltTarget.style.setProperty('--glare-y', `${30 + tilt.y * 30}%`);
    }
    raf = enabled ? requestAnimationFrame(frame) : 0;
  };

  const update = () => {
    const should = fine.matches && !reducedMotion();
    if (should === enabled) return;
    enabled = should;
    root.classList.toggle('has-cursor', enabled);
    if (enabled) {
      if (!raf) raf = requestAnimationFrame(frame);
    } else {
      visible = false;
      root.classList.remove('cursor-in');
      cancelAnimationFrame(raf);
      raf = 0;
      if (tiltTarget) tiltTarget.style.transform = '';
    }
  };
  update();
  fine.addEventListener?.('change', update);
  on('motion:change', update);
}
