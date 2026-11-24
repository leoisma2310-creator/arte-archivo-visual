import { gsap } from 'gsap';

/**
 * Igual que gsap.fromTo, pero fija el estado inicial al instante con gsap.set.
 * Evita que el "startAt" interno de fromTo se aplique tarde (con el navegador ocupado)
 * y deshaga el estado final que fijan nuestros temporizadores de seguridad.
 */
export function fromTo(targets, from, to) {
  gsap.set(targets, from);
  return gsap.to(targets, to);
}
