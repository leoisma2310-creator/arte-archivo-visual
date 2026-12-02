import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { get } from '../../state.js';
import { createTabBar } from '../ui/navstack.js';
import '../../styles/clock.css';

/** Reloj: esfera analógica con bisel de cromo (hora real) y cronómetro con vueltas. */
const pad = (n, l = 2) => String(Math.floor(n)).padStart(l, '0');
const fmtWatch = (ms) => `${pad(ms / 60000)}:${pad((ms / 1000) % 60)},${pad((ms / 10) % 100)}`;
const tabIcons = {
  clock: '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M14 8v6l4 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  watch: '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="16" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M14 16V11M11 4h6M14 4v3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
};

let inst = null;

registerApp({
  id: 'clock',
  name: 'Reloj',
  icon: icons.clock,
  theme: 'dark',

  mount(el) {
    el.innerHTML = `
      <section class="ck-pane" data-pane="clock">
        <div class="ck-face" role="img" aria-label="Reloj analógico">
          ${Array.from({ length: 60 }, (_, i) => `<i class="ck-tick${i % 5 ? '' : ' big'}" style="--r:${i * 6}deg"></i>`).join('')}
          ${Array.from({ length: 12 }, (_, i) => `<b class="ck-num" style="--r:${(i + 1) * 30}deg"><span style="--r:${(i + 1) * 30}deg">${i + 1}</span></b>`).join('')}
          <span class="ck-brand">VAULT</span>
          <i class="ck-hand ck-h"></i><i class="ck-hand ck-m"></i><i class="ck-hand ck-s"></i><i class="ck-pin"></i>
        </div>
        <p class="ck-digital" aria-live="off"></p>
        <p class="ck-date"></p>
      </section>
      <section class="ck-pane" data-pane="watch" hidden>
        <p class="ck-watch" aria-live="off">00:00,00</p>
        <div class="ck-btns">
          <button class="ck-btn ck-lap" type="button" disabled>Vuelta</button>
          <button class="ck-btn ck-start" type="button">Iniciar</button>
        </div>
        <ol class="ck-laps"></ol>
      </section>
      <nav></nav>`;

    // ---- Reloj ----
    const $ = (s) => el.querySelector(s);
    const fTime = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const fDate = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const tickClock = () => {
      const d = new Date();
      const s = d.getSeconds();
      const m = d.getMinutes() + s / 60;
      const h = (d.getHours() % 12) + m / 60;
      $('.ck-h').style.setProperty('--r', `${h * 30}deg`);
      $('.ck-m').style.setProperty('--r', `${m * 6}deg`);
      $('.ck-s').style.setProperty('--r', `${s * 6}deg`);
      $('.ck-digital').textContent = fTime.format(d);
      $('.ck-date').textContent = fDate.format(d);
    };
    tickClock();
    const clockTimer = setInterval(tickClock, 1000);

    // ---- Cronómetro ----
    let running = false;
    let start = 0;
    let elapsed = 0;
    let lapStart = 0;
    let raf = 0;
    const laps = [];
    const now = () => elapsed + (running ? performance.now() - start : 0);
    const paintWatch = () => { $('.ck-watch').textContent = fmtWatch(now()); if (running) raf = requestAnimationFrame(paintWatch); };
    const paintButtons = () => {
      const st = $('.ck-start');
      st.textContent = running ? 'Detener' : 'Iniciar';
      st.classList.toggle('stop', running);
      const lap = $('.ck-lap');
      lap.textContent = running || !elapsed ? 'Vuelta' : 'Reiniciar';
      lap.disabled = !running && !elapsed;
    };
    $('.ck-start').addEventListener('click', () => {
      if (running) { elapsed += performance.now() - start; running = false; cancelAnimationFrame(raf); paintWatch(); }
      else { start = performance.now(); running = true; raf = requestAnimationFrame(paintWatch); }
      paintButtons();
    });
    $('.ck-lap').addEventListener('click', () => {
      if (running) {
        const t = now();
        laps.unshift(t - lapStart);
        lapStart = t;
      } else {
        elapsed = 0; lapStart = 0; laps.length = 0; paintWatch();
      }
      $('.ck-laps').innerHTML = laps.map((l, i) => `<li><span>Vuelta ${laps.length - i}</span><span>${fmtWatch(l)}</span></li>`).join('');
      paintButtons();
    });

    // ---- Pestañas ----
    const tabbar = createTabBar(el.querySelector('nav'), [
      { id: 'clock', label: 'Reloj', icon: tabIcons.clock },
      { id: 'watch', label: 'Cronómetro', icon: tabIcons.watch }
    ], (id) => el.querySelectorAll('.ck-pane').forEach((p) => { p.hidden = p.dataset.pane !== id; }));
    tabbar.select('clock');

    const onKey = (e) => {
      if (get('lock') !== 'unlocked' || el.querySelector('[data-pane="watch"]').hidden) return;
      if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); $('.ck-start').click(); }
    };
    window.addEventListener('keydown', onKey);
    inst = { clockTimer, onKey, stop: () => cancelAnimationFrame(raf) };
  },

  unmount() {
    if (!inst) return;
    clearInterval(inst.clockTimer);
    inst.stop();
    window.removeEventListener('keydown', inst.onKey);
    inst = null;
  }
});
