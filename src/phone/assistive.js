// Botón flotante arrastrable (homenaje a AssistiveTouch). Solo visible en móvil real; hace de botón de inicio.
export function createAssistive(onPress) {
  const btn = document.createElement('button');
  btn.className = 'assistive';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Inicio');
  document.body.append(btn);

  const margin = 8;
  let pos = JSON.parse(sessionStorage.getItem('assistive') || 'null') || { side: 'right', y: 0.7 };

  const place = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    btn.style.left = `${pos.side === 'left' ? margin : w - 56 - margin}px`;
    btn.style.top = `${Math.min(h - 56 - margin, Math.max(margin + 20, pos.y * h))}px`;
  };
  place();
  window.addEventListener('resize', place);

  let drag = null;
  btn.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: false };
    btn.setPointerCapture(e.pointerId);
  });
  btn.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.moved = true;
    btn.classList.add('dragging');
    btn.style.left = `${e.clientX - 28}px`;
    btn.style.top = `${e.clientY - 28}px`;
  });
  btn.addEventListener('pointerup', (e) => {
    if (!drag) return;
    btn.classList.remove('dragging');
    if (drag.moved) {
      pos = { side: e.clientX < window.innerWidth / 2 ? 'left' : 'right', y: (e.clientY - 28) / window.innerHeight };
      sessionStorage.setItem('assistive', JSON.stringify(pos));
      place();
    } else {
      onPress();
    }
    drag = null;
  });
}
