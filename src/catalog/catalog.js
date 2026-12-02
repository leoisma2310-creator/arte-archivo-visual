import { get, on } from '../state.js';
import { getPref } from '../system/prefs.js';
import { getApp } from '../phone/appManager.js';

const appName = (id) => getApp(id)?.name ?? id;

/**
 * Exterior del teléfono (escritorio): solo el pie de estado con hora, estado del teléfono
 * y coordenadas del cursor. El teléfono queda solo en el centro.
 */
export function createCatalog() {
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="cat-foot" aria-label="Estado">
      <span class="cat-clock"></span>
      <span class="cat-state"></span>
      <span class="cat-coords" aria-hidden="true">X 0000 · Y 0000</span>
    </footer>`);

  const st = { lock: get('lock') || 'off', app: null };

  // ---------- Hora ----------
  const clock = document.querySelector('.cat-clock');
  const fmt = new Intl.DateTimeFormat('es', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tick = () => { clock.textContent = fmt.format(new Date()).replace(',', ' ·'); };
  tick();
  setInterval(tick, 1000);

  // ---------- Estado del teléfono ----------
  const state = document.querySelector('.cat-state');
  const paintFoot = () => {
    const lockTxt = { off: 'Pantalla apagada', locked: 'Bloqueado', unlocked: st.app ? `App: ${appName(st.app)}` : 'Inicio' }[st.lock] || '';
    state.textContent = [
      lockTxt,
      `Brillo ${Math.round(getPref('brightness') * 100)} %`,
      getPref('flashlight') ? 'Linterna sí' : 'Linterna no',
      getPref('airplane') ? 'Modo avión' : 'Señal ARTE'
    ].join(' · ');
  };
  on('lock:change', (s) => { st.lock = s; paintFoot(); });
  on('app:change', (id) => { st.app = id; paintFoot(); });
  ['brightness', 'flashlight', 'airplane'].forEach((k) => on(`pref:${k}`, paintFoot));
  paintFoot();

  // ---------- Coordenadas del cursor ----------
  const coords = document.querySelector('.cat-coords');
  window.addEventListener('pointermove', (e) => {
    coords.textContent = `X ${String(Math.round(e.clientX)).padStart(4, '0')} · Y ${String(Math.round(e.clientY)).padStart(4, '0')}`;
  }, { passive: true });
}
