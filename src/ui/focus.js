// Enfoque "suave": mueve el foco para accesibilidad, pero solo muestra el anillo de foco
// si la persona está navegando con teclado (no tras un clic o toque).
let lastInput = 'pointer';
document.addEventListener('pointerdown', () => { lastInput = 'pointer'; }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ' || e.key.startsWith('Arrow')) lastInput = 'key'; }, true);

export function focusSoft(el) {
  el?.focus({ preventScroll: true, focusVisible: lastInput === 'key' });
}
