import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { engine } from '../../audio/engine.js';
import { notes, fmtTime } from '../../audio/library.js';
import { getPeaks } from '../../audio/waveform.js';
import { g } from '../../audio/glyphs.js';
import { on } from '../../state.js';
import '../../styles/voice.css';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmtDate = (d) => {
  if (!d) return '';
  const date = new Date(`${d}T12:00:00`);
  return Number.isNaN(date.getTime()) ? d : new Intl.DateTimeFormat('es', { day: 'numeric', month: 'numeric', year: '2-digit' }).format(date);
};
const BARS = 56;

let inst = null;

/**
 * Notas de voz (R7): lista estilo de la época; al tocar una se despliega con su forma de onda real.
 * Suenan por el motor global (siguen sonando fuera de la app y en el bloqueo),
 * pero con su propia interfaz compacta, no como canciones.
 */
registerApp({
  id: 'voice',
  name: 'Notas de voz',
  icon: icons.voice,
  theme: 'dark',

  mount(el) {
    el.innerHTML = `
      <header class="ios-nav"><span></span><h1>Notas de voz</h1><span></span></header>
      <div class="ios-content vn-content">
        <ul class="vn-list">${notes.map((n, i) => `
          <li class="vn-item" data-i="${i}" data-id="${n.id}">
            <button class="vn-head" type="button" aria-expanded="false">
              <span class="vn-title">${esc(n.title)}</span>
              <span class="vn-meta"><span>${fmtDate(n.date)}</span><span class="vn-dur"></span></span>
            </button>
            <div class="vn-body">
              <div class="vn-wave" role="slider" tabindex="0" aria-label="Posición de ${esc(n.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div class="vn-bars">${'<i></i>'.repeat(BARS)}</div>
                <div class="vn-bars vn-bars-played">${'<i></i>'.repeat(BARS)}</div>
                <span class="vn-head-line"></span>
              </div>
              <div class="vn-times"><span class="vn-cur">0:00</span><span class="vn-rem">-0:00</span></div>
              <div class="vn-controls">
                <button class="vn-skip" type="button" data-skip="-15" aria-label="Retroceder 15 segundos">−15</button>
                <button class="vn-play" type="button" aria-label="Reproducir">${g.play}</button>
                <button class="vn-skip" type="button" data-skip="15" aria-label="Avanzar 15 segundos">+15</button>
              </div>
            </div>
          </li>`).join('')}</ul>
        <div class="vn-record" aria-hidden="true"><span></span></div>
      </div>`;

    const items = [...el.querySelectorAll('.vn-item')];

    // Forma de onda y duración reales
    items.forEach((item) => {
      const n = notes[Number(item.dataset.i)];
      getPeaks(n.src, BARS).then(({ peaks, duration }) => {
        item.querySelectorAll('.vn-bars').forEach((bars) => {
          [...bars.children].forEach((bar, i) => { bar.style.height = `${Math.round(peaks[i] * 100)}%`; });
        });
        item.querySelector('.vn-dur').textContent = fmtTime(duration);
        item.dataset.duration = duration;
      });
    });

    const isCurrent = (item) => engine.state.track?.id === item.dataset.id;
    const expand = (item) => {
      items.forEach((it) => {
        const on = it === item && !it.classList.contains('open');
        it.classList.toggle('open', on);
        it.querySelector('.vn-head').setAttribute('aria-expanded', on);
      });
    };
    const playItem = (item) => {
      const n = notes[Number(item.dataset.i)];
      if (isCurrent(item)) engine.toggle();
      else engine.playQueue([n], 0, { shuffle: false });
    };

    el.querySelector('.vn-list').addEventListener('click', (e) => {
      const item = e.target.closest('.vn-item');
      if (!item) return;
      if (e.target.closest('.vn-head')) { expand(item); return; }
      if (e.target.closest('.vn-play')) { playItem(item); return; }
      const skip = e.target.closest('.vn-skip');
      if (skip && isCurrent(item)) engine.seek(engine.currentTime + Number(skip.dataset.skip));
    });

    // Tocar / arrastrar sobre la onda para saltar
    const seekFromEvent = (item, e) => {
      const wave = item.querySelector('.vn-wave');
      const r = wave.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      if (!isCurrent(item)) playItem(item);
      const apply = () => { if (Number.isFinite(engine.duration)) engine.seek(p * engine.duration); };
      if (Number.isFinite(engine.duration) && isCurrent(item)) apply(); else setTimeout(apply, 150);
    };
    el.querySelectorAll('.vn-wave').forEach((wave) => {
      const item = wave.closest('.vn-item');
      let dragging = false;
      wave.addEventListener('pointerdown', (e) => { dragging = true; wave.setPointerCapture(e.pointerId); seekFromEvent(item, e); });
      wave.addEventListener('pointermove', (e) => { if (dragging) seekFromEvent(item, e); });
      wave.addEventListener('pointerup', () => { dragging = false; });
      wave.addEventListener('keydown', (e) => {
        if (!isCurrent(item) || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        engine.seek(engine.currentTime + (e.key === 'ArrowRight' ? 5 : -5));
      });
    });

    // Pintar estado
    const paint = () => {
      const { playing } = engine.state;
      items.forEach((item) => {
        const cur = isCurrent(item);
        item.classList.toggle('is-current', cur);
        const btn = item.querySelector('.vn-play');
        btn.innerHTML = cur && playing ? g.pause : g.play;
        btn.setAttribute('aria-label', cur && playing ? 'Pausa' : 'Reproducir');
        if (!cur) paintTime(item, 0, Number(item.dataset.duration));
      });
    };
    const paintTime = (item, current, duration) => {
      const p = Number.isFinite(duration) && duration > 0 ? Math.min(1, current / duration) : 0;
      item.querySelector('.vn-bars-played').style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`;
      item.querySelector('.vn-head-line').style.left = `${p * 100}%`;
      item.querySelector('.vn-cur').textContent = fmtTime(current);
      item.querySelector('.vn-rem').textContent = `-${fmtTime(Number.isFinite(duration) ? duration - current : NaN)}`;
      item.querySelector('.vn-wave').setAttribute('aria-valuenow', Math.round(p * 100));
    };
    const offs = [
      on('audio:track', paint),
      on('audio:state', paint),
      on('audio:time', ({ current, duration }) => { const item = items.find(isCurrent); if (item) paintTime(item, current, duration); })
    ];
    paint();
    // Si una nota ya está sonando al abrir la app, se muestra desplegada
    const playingItem = items.find(isCurrent);
    if (playingItem) { expand(playingItem); paintTime(playingItem, engine.currentTime, engine.duration); }

    inst = { offs };
  },

  unmount() {
    inst?.offs.forEach((off) => off());
    inst = null;
  }
});
