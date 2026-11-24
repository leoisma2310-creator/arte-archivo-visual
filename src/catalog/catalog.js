import { gsap } from 'gsap';
import { fromTo } from '../ui/anim.js';
import { photos, thumbSrc, photoSize } from '../data/photos.js';
import { songs, notes } from '../audio/library.js';
import { videos } from '../data/media.js';
import { engine } from '../audio/engine.js';
import { emit, get, on } from '../state.js';
import { getPref } from '../system/prefs.js';
import { getApp } from '../phone/appManager.js';

const appName = (id) => getApp(id)?.name ?? id;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pad = (n) => String(n).padStart(3, '0');
const visible = photos.filter((p) => !p.hidden);
const fmtDate = (d) => {
  if (!d) return '—';
  if (/^\d{4}$/.test(d)) return d;
  const date = new Date(`${d}T12:00:00`);
  return Number.isNaN(date.getTime()) ? d : new Intl.DateTimeFormat('es', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
};
const APPS = {
  photos: ['Biblioteca', 'fotográfica', 'Álbumes, momentos y fragmentos sin orden aparente.'],
  music: ['Archivo', 'sonoro', 'Pistas, cintas y listas para escuchar mientras se mira.'],
  videos: ['Imagen', 'en movimiento', 'Fragmentos grabados. Gira el teléfono para verlos mejor.'],
  voice: ['Notas', 'de voz', 'Grabaciones cortas: lo que no cabía en una foto.'],
  settings: ['Ajustes', 'del sistema', 'Fondo de pantalla, sonidos, brillo y modo avión.'],
  hidden: ['Álbum', 'oculto', 'Lo que solo se ve con el código.']
};

/**
 * Catálogo exterior (R11): ficha que reacciona a lo que pasa en el teléfono, índice de fotos
 * con imagen flotante, "Ahora suena" con ondas reales (CA5.2) y pie con estado y hora.
 */
export function createCatalog(stage) {
  stage.insertAdjacentHTML('afterbegin', `
    <aside class="cat cat-left" aria-live="polite" aria-label="Ficha">
      <div class="cat-kicker"><span class="reveal"><span class="cat-kick">Ficha</span></span><span class="reveal"><span class="cat-num"></span></span></div>
      <h1 class="cat-title"></h1>
      <p class="cat-sub"></p>
      <dl class="cat-meta"></dl>
    </aside>`);
  stage.insertAdjacentHTML('beforeend', `
    <aside class="cat cat-right" aria-label="Índice">
      <section class="cat-index">
        <header class="cat-head"><span class="reveal"><span>Índice</span></span><span class="reveal"><span>${visible.length} fotografías</span></span></header>
        <ol class="cat-list">${visible.map((p, i) => `
          <li><button class="cat-row" type="button" data-photo="${p.id}" data-cursor="ver" data-thumb="${thumbSrc(p)}">
            <span class="cat-row-n">${pad(i + 1)}</span><span class="cat-row-t">${esc(p.title)}</span><span class="cat-row-d">${p.date ? fmtDate(p.date).slice(-4) : '—'}</span>
          </button></li>`).join('')}</ol>
      </section>
      <section class="cat-now">
        <header class="cat-head"><span class="reveal"><span>Ahora suena</span></span><span class="reveal"><span class="cat-now-state">En silencio</span></span></header>
        <button class="cat-now-main" type="button" data-cursor="play" aria-label="Reproducir o pausar">
          <strong class="cat-now-title">—</strong>
          <small class="cat-now-sub">Abre Música en el teléfono</small>
          <canvas class="cat-wave" aria-hidden="true"></canvas>
        </button>
      </section>
    </aside>
    <div class="cat-float" aria-hidden="true"><img alt=""></div>`);
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="cat-foot" aria-label="Estado">
      <span class="cat-clock"></span>
      <span class="cat-state"></span>
      <span class="cat-coords" aria-hidden="true">X 0000 · Y 0000</span>
    </footer>`);

  const left = stage.querySelector('.cat-left');
  const $ = (s) => document.querySelector(s);

  // ---------- Estado observado ----------
  const st = { lock: get('lock') || 'off', app: null, photo: null, video: null };

  const model = () => {
    if (st.lock !== 'unlocked') {
      return {
        kick: st.lock === 'off' ? 'En reposo' : 'Bloqueado',
        num: `${pad(visible.length)} piezas`,
        title: ['Archivo', 'visual'],
        sub: 'Una colección de fragmentos sobre la vida de Leo. Desliza para entrar.',
        meta: [['Fotografías', visible.length], ['Pistas', songs.length], ['Videos', videos.length], ['Notas de voz', notes.length], ['Desde', '2008']]
      };
    }
    if (st.video) {
      return { kick: 'Reproduciendo', num: 'Video', title: ['Imagen', 'en movimiento'], sub: st.video.title, meta: [['Archivo', st.video.file.toUpperCase()], ['Fecha', fmtDate(st.video.date)]] };
    }
    if (st.photo) {
      const { photo, index, total } = st.photo;
      const size = photoSize(photo);
      const words = photo.title.split(' ');
      return {
        kick: 'Ficha',
        num: `N.º ${pad(index + 1)} / ${pad(total)}`,
        title: [words.slice(0, -1).join(' ') || photo.title, words.length > 1 ? words.at(-1) : ''],
        sub: photo.description || 'Sin descripción todavía.',
        meta: [['Fecha', fmtDate(photo.date)], ['Lugar', photo.place || '—'], ['Archivo', photo.file.toUpperCase()], ['Medidas', size ? `${size.w} × ${size.h}` : '—']]
      };
    }
    if (st.app && APPS[st.app]) {
      const [a, b, sub] = APPS[st.app];
      return { kick: 'App abierta', num: appName(st.app), title: [a, b], sub, meta: [['Fotografías', visible.length], ['Pistas', songs.length]] };
    }
    return {
      kick: 'Archivo fotográfico',
      num: 'Vol. 01',
      title: ['Archivo', 'visual'],
      sub: 'Una colección de fragmentos sobre la vida de Leo.',
      meta: [['Fotografías', visible.length], ['Pistas', songs.length], ['Videos', videos.length], ['Notas de voz', notes.length], ['Desde', '2008']]
    };
  };

  // Ajusta el tamaño del título para que cada línea quepa sin partir palabras
  const fitTitle = () => {
    const title = left.querySelector('.cat-title');
    title.style.fontSize = '';
    const max = parseFloat(getComputedStyle(title).fontSize);
    const avail = title.clientWidth;
    const widest = Math.max(...[...title.querySelectorAll('.reveal > span')].map((s) => s.scrollWidth));
    if (avail && widest > avail) title.style.fontSize = `${Math.max(28, Math.floor(max * (avail / widest) * 0.98))}px`;
  };
  window.addEventListener('resize', fitTitle);

  let lastKey = '';
  const renderFicha = (animate = true) => {
    const m = model();
    const key = JSON.stringify(m);
    if (key === lastKey) return;
    lastKey = key;
    left.querySelector('.cat-kick').textContent = m.kick;
    left.querySelector('.cat-num').textContent = m.num;
    left.querySelector('.cat-title').innerHTML = m.title.filter(Boolean)
      .map((t, i) => `<span class="reveal"><span>${i === 1 ? `<em>${esc(t)}</em>` : esc(t)}</span></span>`).join('');
    fitTitle();
    left.querySelector('.cat-sub').textContent = m.sub;
    left.querySelector('.cat-meta').innerHTML = m.meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    if (animate && !reduced()) {
      fromTo(left.querySelectorAll('.cat-title .reveal > span'), { yPercent: 105 }, { yPercent: 0, duration: 0.7, stagger: 0.06, ease: 'expo.out' });
      fromTo([left.querySelector('.cat-sub'), ...left.querySelectorAll('.cat-meta > div')], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.03, delay: 0.1 });
    }
    // fila activa en el índice
    document.querySelectorAll('.cat-row').forEach((r) => r.classList.toggle('active', r.dataset.photo === st.photo?.photo.id));
  };

  on('lock:change', (s) => { st.lock = s; renderFicha(); paintFoot(); });
  on('app:change', (id) => { st.app = id; if (id !== 'photos' && id !== 'hidden') st.photo = null; if (id !== 'videos') st.video = null; renderFicha(); paintFoot(); });
  on('photo:view', (p) => { st.photo = p; renderFicha(); });
  on('photo:close', () => { st.photo = null; renderFicha(); });
  on('video:play', (v) => { st.video = v; renderFicha(); });
  on('video:close', () => { st.video = null; renderFicha(); });
  renderFicha(false);

  // ---------- Índice con imagen flotante ----------
  const float = stage.querySelector('.cat-float');
  const floatImg = float.querySelector('img');
  const pos = { x: 0, y: 0, tx: 0, ty: 0, vx: 0 };
  let floatOn = false;
  let raf = 0;
  const loop = () => {
    const dx = pos.tx - pos.x;
    pos.x += dx * 0.18;
    pos.y += (pos.ty - pos.y) * 0.18;
    pos.vx = dx;
    float.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%) rotate(${Math.max(-12, Math.min(12, pos.vx * 0.15))}deg)`;
    raf = floatOn ? requestAnimationFrame(loop) : 0;
  };
  const list = stage.querySelector('.cat-list');
  list.addEventListener('pointermove', (e) => {
    pos.tx = e.clientX - 150;
    pos.ty = e.clientY;
  });
  list.addEventListener('pointerover', (e) => {
    const row = e.target.closest('.cat-row');
    if (!row || e.pointerType !== 'mouse' || reduced()) return;
    floatImg.src = row.dataset.thumb;
    if (!floatOn) { pos.x = pos.tx = e.clientX - 150; pos.y = pos.ty = e.clientY; }
    floatOn = true;
    float.classList.add('show');
    if (!raf) raf = requestAnimationFrame(loop);
  });
  list.addEventListener('pointerleave', () => { floatOn = false; float.classList.remove('show'); });
  list.addEventListener('click', (e) => {
    const row = e.target.closest('.cat-row');
    if (!row) return;
    if (get('lock') !== 'unlocked') { emit('toast', 'Desbloquea el teléfono para ver la foto'); emit('lock:nudge'); return; }
    emit('app:launch', { id: 'photos', params: { photoId: row.dataset.photo } });
  });

  // ---------- Ahora suena + ondas (Web Audio) ----------
  const canvas = stage.querySelector('.cat-wave');
  const ctx2d = canvas.getContext('2d');
  let waveRaf = 0;
  let bins = null;
  const sizeCanvas = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  };
  const draw = () => {
    const { width: w, height: h } = canvas;
    ctx2d.clearRect(0, 0, w, h);
    const color = getComputedStyle(canvas).color;
    ctx2d.fillStyle = color;
    const n = 48;
    const gap = w / n;
    const analyser = engine.state.playing ? engine.analyser : null;
    if (analyser) {
      bins ||= new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(bins);
    }
    for (let i = 0; i < n; i++) {
      const v = analyser ? bins[Math.floor((i / n) * bins.length * 0.7)] / 255 : 0;
      const bh = Math.max(h * 0.04, v * h);
      ctx2d.fillRect(i * gap, (h - bh) / 2, Math.max(1, gap * 0.45), bh);
    }
    waveRaf = engine.state.playing && !document.hidden ? requestAnimationFrame(draw) : 0;
  };
  const paintNow = () => {
    const { track, playing } = engine.state;
    $('.cat-now-title').textContent = track?.title ?? '—';
    $('.cat-now-sub').textContent = track ? [track.artist, track.albumTitle].filter(Boolean).join(' — ') : 'Abre Música en el teléfono';
    $('.cat-now-state').textContent = !track ? 'En silencio' : playing ? 'Reproduciendo' : 'En pausa';
    stage.querySelector('.cat-now').classList.toggle('is-playing', playing);
    if (!waveRaf) waveRaf = requestAnimationFrame(draw);
  };
  stage.querySelector('.cat-now-main').addEventListener('click', () => {
    if (engine.state.track) engine.toggle();
    else if (get('lock') === 'unlocked') emit('app:launch', { id: 'music', params: {} });
    else emit('toast', 'Desbloquea el teléfono para escuchar');
  });
  on('audio:track', paintNow);
  on('audio:state', paintNow);
  window.addEventListener('resize', () => { sizeCanvas(); draw(); });
  sizeCanvas();
  paintNow();

  // ---------- Pie: hora, estado, coordenadas ----------
  const clock = $('.cat-clock');
  const fmt = new Intl.DateTimeFormat('es', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tick = () => { clock.textContent = fmt.format(new Date()).replace(',', ' ·'); };
  tick();
  setInterval(tick, 1000);
  const paintFoot = () => {
    const lockTxt = { off: 'Pantalla apagada', locked: 'Bloqueado', unlocked: st.app ? `App: ${appName(st.app)}` : 'Inicio' }[st.lock] || '';
    $('.cat-state').textContent = [
      lockTxt,
      `Brillo ${Math.round(getPref('brightness') * 100)} %`,
      getPref('flashlight') ? 'Linterna sí' : 'Linterna no',
      getPref('airplane') ? 'Modo avión' : 'Señal ARTE'
    ].join(' · ');
  };
  ['brightness', 'flashlight', 'airplane'].forEach((k) => on(`pref:${k}`, paintFoot));
  paintFoot();
  const coords = $('.cat-coords');
  window.addEventListener('pointermove', (e) => {
    coords.textContent = `X ${String(Math.round(e.clientX)).padStart(4, '0')} · Y ${String(Math.round(e.clientY)).padStart(4, '0')}`;
  }, { passive: true });
}
