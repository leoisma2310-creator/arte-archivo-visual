// Botón flotante arrastrable (homenaje a AssistiveTouch). Solo visible en móvil real.
// Al tocarlo abre un menú: Inicio, Centro de control y Bloquear.
export function createAssistive({ home, controlCenter, lock }) {
  const btn = document.createElement('button');
  btn.className = 'assistive';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Menú de accesos');
  btn.setAttribute('aria-expanded', 'false');
  const menu = document.createElement('div');
  menu.className = 'assistive-menu';
  menu.hidden = true;
  menu.innerHTML = `
    <button type="button" data-act="home"><span class="am-ic am-home"></span>Inicio</button>
    <button type="button" data-act="cc"><span class="am-ic am-cc"></span>Centro de control</button>
    <button type="button" data-act="lock"><span class="am-ic am-lock"></span>Bloquear</button>`;
  document.body.append(btn, menu);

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

  const setMenu = (open) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    if (open) menu.querySelector('button').focus({ preventScroll: true });
  };
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    setMenu(false);
    ({ home, cc: controlCenter, lock })[b.dataset.act]?.();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) setMenu(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  let drag = null;
  let justDragged = false;
  btn.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: false };
    btn.setPointerCapture(e.pointerId);
  });
  btn.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.moved = true;
    setMenu(false);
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
      justDragged = true;
    }
    drag = null;
  });
  // click (no pointerup) para que también funcione con teclado
  btn.addEventListener('click', () => {
    if (justDragged) { justDragged = false; return; }
    setMenu(menu.hidden);
  });
}
