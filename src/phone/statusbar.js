import { on } from '../state.js';

// Barra de estado estilo iOS 9: puntos de señal, operador, wifi, hora real, batería real.
export function createStatusBar(el) {
  el.innerHTML = `
    <div class="sb-left">
      <svg class="sb-plane" viewBox="0 0 24 24" aria-label="Modo avión"><path d="M21 15.5v-1.8l-8-5V3.5a1.5 1.5 0 0 0-3 0v5.2l-8 5v1.8l8-2.4v5.1l-2.2 1.6v1.4l3.7-1 3.7 1v-1.4L13 18.2v-5.1z" fill="currentColor"/></svg>
      <span class="sb-signal" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
      <span class="sb-carrier">VAULT</span>
      <svg class="sb-wifi" viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5 5.6 8.9a3.4 3.4 0 0 1 4.8 0L8 11.5Zm-4.1-4.3L2.6 5.8a7.6 7.6 0 0 1 10.8 0l-1.3 1.4a5.7 5.7 0 0 0-8.2 0ZM1.3 4.4 0 3a11.3 11.3 0 0 1 16 0l-1.3 1.4a9.4 9.4 0 0 0-13.4 0Z" fill="currentColor"/></svg>
    </div>
    <div class="sb-center"><time class="sb-time"></time><svg class="sb-lock" viewBox="0 0 9 12" aria-label="Bloqueado"><path d="M2 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" stroke-width="1.3"/><rect y="5" width="9" height="7" rx="1.2" fill="currentColor"/></svg></div>
    <div class="sb-right">
      <svg class="sb-play" viewBox="0 0 8 9" aria-label="Reproduciendo"><path d="M0 0v9l8-4.5z" fill="currentColor"/></svg>
      <span class="sb-percent">87 %</span>
      <span class="sb-battery" aria-hidden="true"><i></i></span>
    </div>
  `;

  const time = el.querySelector('.sb-time');
  const percent = el.querySelector('.sb-percent');
  const battery = el.querySelector('.sb-battery');

  const fmt = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' });
  const tick = () => {
    const now = new Date();
    time.textContent = fmt.format(now);
    time.dateTime = now.toISOString();
  };
  tick();
  // sincroniza con el cambio de minuto
  setTimeout(() => { tick(); setInterval(tick, 60_000); }, (60 - new Date().getSeconds()) * 1000);

  const setBattery = (level, charging) => {
    const pct = Math.round(level * 100);
    percent.textContent = `${pct} %`;
    battery.style.setProperty('--level', `${pct}%`);
    battery.classList.toggle('charging', charging);
    battery.classList.toggle('low', pct <= 20 && !charging);
  };
  setBattery(0.87, false);
  navigator.getBattery?.().then((b) => {
    const update = () => setBattery(b.level, b.charging);
    update();
    b.addEventListener('levelchange', update);
    b.addEventListener('chargingchange', update);
  }).catch(() => {});

  // Color del texto según la app abierta (claro sobre fondo, oscuro sobre apps blancas)
  on('statusbar:style', (style) => { el.dataset.style = style; });
  el.dataset.style = 'light';
  on('lock:change', (s) => el.toggleAttribute('data-locked', s !== 'unlocked'));
  // Indicador ▶ mientras suena audio (R5)
  on('audio:state', ({ playing }) => el.toggleAttribute('data-playing', playing));
}
