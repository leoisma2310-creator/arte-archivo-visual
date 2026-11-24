import { gsap } from 'gsap';
import { fromTo } from '../ui/anim.js';
import { secret } from '../data/media.js';
import { emit, get, on } from '../state.js';
import { unlockSecret } from '../system/prefs.js';
import { focusSoft } from '../ui/focus.js';

const LETTERS = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'];
const keyIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 12h9m-3 0v3m-3-3v2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

/**
 * Teclado de código en la pantalla de bloqueo (R8.2). El código correcto (media.js › secret.code)
 * revela el álbum oculto y desbloquea el teléfono. Es un juego, no seguridad.
 */
export function createPasscode(screen, lock) {
  const code = String(secret.code || '').replace(/\D/g, '').slice(0, 6) || '0000';
  const lockEl = screen.querySelector('#lock');
  lockEl.querySelector('.lock-content').insertAdjacentHTML('beforeend',
    `<button class="lock-code" type="button" aria-label="Introducir código">${keyIcon}</button>`);

  screen.insertAdjacentHTML('beforeend', `
    <div class="pc" hidden role="dialog" aria-label="Introducir código">
      <p class="pc-title">Introducir código</p>
      <div class="pc-dots" role="status" aria-live="polite">${'<i></i>'.repeat(code.length)}</div>
      <div class="pc-pad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="pc-key" type="button" data-n="${n}"><b>${n}</b><small>${LETTERS[n - 1]}</small></button>`).join('')}
        <span></span><button class="pc-key" type="button" data-n="0"><b>0</b><small></small></button><span></span>
      </div>
      <div class="pc-foot"><button class="pc-cancel" type="button">Cancelar</button><button class="pc-del" type="button">Borrar</button></div>
    </div>`);

  const el = screen.querySelector('.pc');
  const dots = [...el.querySelectorAll('.pc-dots i')];
  const title = el.querySelector('.pc-title');
  let entry = '';
  let isOpen = false;
  let busy = false;

  const paint = () => {
    dots.forEach((d, i) => d.classList.toggle('on', i < entry.length));
    el.querySelector('.pc-dots').setAttribute('aria-label', `${entry.length} de ${code.length} dígitos`);
    el.querySelector('.pc-del').style.visibility = entry ? 'visible' : 'hidden';
  };

  function open() {
    if (lock.state !== 'locked') return;
    isOpen = true;
    entry = '';
    title.textContent = 'Introducir código';
    paint();
    el.hidden = false;
    fromTo(el, { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, duration: 0.25 });
    setTimeout(() => { if (isOpen) gsap.set(el, { opacity: 1, scale: 1 }); }, 300);
    focusSoft(el.querySelector('.pc-key'));
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    el.hidden = true;
    focusSoft(lockEl.querySelector('.lock-slide'));
  }

  function press(n) {
    if (busy || entry.length >= code.length) return;
    emit('sfx', 'key');
    entry += n;
    paint();
    if (entry.length === code.length) setTimeout(check, 120);
  }
  function del() { entry = entry.slice(0, -1); paint(); }

  function check() {
    if (entry === code) {
      unlockSecret();
      close();
      lock.unlock();
      emit('toast', `${secret.albumTitle}: desbloqueado`);
      return;
    }
    busy = true;
    emit('sfx', 'error');
    navigator.vibrate?.([60, 40, 60]);
    title.textContent = 'Código incorrecto';
    fromTo(el.querySelector('.pc-dots'), { x: 0 }, {
      keyframes: [{ x: -14 }, { x: 12 }, { x: -9 }, { x: 6 }, { x: -3 }, { x: 0 }],
      duration: 0.45, ease: 'none'
    });
    setTimeout(() => { entry = ''; paint(); busy = false; }, 500);
  }

  lockEl.querySelector('.lock-code').addEventListener('click', open);
  el.addEventListener('click', (e) => {
    const key = e.target.closest('.pc-key');
    if (key) { press(key.dataset.n); return; }
    if (e.target.closest('.pc-del')) del();
    if (e.target.closest('.pc-cancel')) close();
  });
  window.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (/^\d$/.test(e.key)) { press(e.key); e.preventDefault(); e.stopImmediatePropagation(); }
    else if (e.key === 'Backspace') { del(); e.preventDefault(); e.stopImmediatePropagation(); }
    else if (e.key === 'Escape') { close(); e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  on('lock:change', (s) => { if (s !== 'locked') close(); });

  return { open, close, get isOpen() { return isOpen; } };
}
