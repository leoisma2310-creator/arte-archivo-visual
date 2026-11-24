import { engine } from './engine.js';
import { fmtTime } from './library.js';
import { g } from './glyphs.js';
import { on } from '../state.js';

/** Controles de música en la pantalla de bloqueo (R5). Visibles mientras haya una pista cargada. */
export function createLockMedia(slot) {
  slot.innerHTML = `
    <div class="lm" hidden>
      <div class="lm-panel">
        <div class="lm-bar"><i></i></div>
        <div class="lm-times"><span class="lm-cur">0:00</span><span class="lm-rem">-0:00</span></div>
        <strong class="lm-title"></strong>
        <span class="lm-sub"></span>
        <div class="lm-controls">
          <button type="button" class="lm-prev" aria-label="Anterior">${g.prev}</button>
          <button type="button" class="lm-play" aria-label="Reproducir">${g.play}</button>
          <button type="button" class="lm-next" aria-label="Siguiente">${g.next}</button>
        </div>
      </div>
      <div class="lm-art"><img alt=""></div>
    </div>`;
  const el = slot.querySelector('.lm');
  const $ = (s) => el.querySelector(s);

  const paint = () => {
    const { track, playing } = engine.state;
    el.hidden = !track;
    if (!track) return;
    $('.lm-title').textContent = track.title;
    $('.lm-sub').textContent = [track.artist, track.albumTitle].filter(Boolean).join(' — ');
    const img = $('.lm-art img');
    if (track.coverUrl) { img.src = track.coverUrl; $('.lm-art').hidden = false; } else { $('.lm-art').hidden = true; }
    $('.lm-play').innerHTML = playing ? g.pause : g.play;
    $('.lm-play').setAttribute('aria-label', playing ? 'Pausa' : 'Reproducir');
  };
  const paintTime = ({ current, duration }) => {
    const p = Number.isFinite(duration) && duration > 0 ? current / duration : 0;
    $('.lm-bar i').style.transform = `scaleX(${p})`;
    $('.lm-cur').textContent = fmtTime(current);
    $('.lm-rem').textContent = `-${fmtTime(Number.isFinite(duration) ? duration - current : NaN)}`;
  };

  $('.lm-play').addEventListener('click', () => engine.toggle());
  $('.lm-prev').addEventListener('click', () => engine.prev());
  $('.lm-next').addEventListener('click', () => engine.next());
  on('audio:track', paint);
  on('audio:state', paint);
  on('audio:time', paintTime);
  paint();
}
