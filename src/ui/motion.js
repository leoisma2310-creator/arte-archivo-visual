import { emit, on } from '../state.js';
import { getPref } from '../system/prefs.js';

/**
 * Movimiento reducido: respeta la opción del sistema ("reducir movimiento" / animaciones de Windows)
 * salvo que en Ajustes se active «Animaciones completas».
 * Pone la clase `reduce-motion` en <html> para el CSS y emite `motion:change` al cambiar.
 */
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

export const systemReducesMotion = () => mq.matches;
export const reducedMotion = () => mq.matches && !getPref('fullMotion');

const sync = () => {
  document.documentElement.classList.toggle('reduce-motion', reducedMotion());
  emit('motion:change', reducedMotion());
};
document.documentElement.classList.toggle('reduce-motion', reducedMotion());
mq.addEventListener?.('change', sync);
on('pref:fullMotion', sync);
