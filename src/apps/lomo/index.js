import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { photos, photoSrc, thumbSrc } from '../../data/photos.js';
import { emit, get } from '../../state.js';
import '../../styles/lomo.css';

/**
 * Lomo: fotografía experimental sobre las fotos del archivo.
 * Cada filtro = filtro CSS + capas (tinte, viñeta, grano, líneas VHS, fuga de luz, duotono).
 * "Guardar" reproduce lo mismo en un canvas y descarga la imagen.
 */
const FILTERS = [
  { id: 'original', name: 'Original', css: 'none', layers: [] },
  { id: 'cruzado', name: 'Cruzado', css: 'contrast(1.35) saturate(1.6) hue-rotate(-12deg) brightness(1.05)', layers: [['tint', '#d8ff6a', 'multiply', 0.28], ['vignette', 0.55], ['grain', 0.18]] },
  { id: 'lomo', name: 'Lomo', css: 'saturate(1.7) contrast(1.45) brightness(.98)', layers: [['vignette', 0.85], ['grain', 0.15]] },
  { id: 'vhs', name: 'VHS', css: 'saturate(1.35) contrast(1.1) brightness(1.05) blur(.4px)', layers: [['tint', '#ff2bd6', 'screen', 0.12], ['scan', 0.35], ['grain', 0.22], ['vignette', 0.35]] },
  { id: 'xerox', name: 'Xerox', css: 'grayscale(1) contrast(2.4) brightness(1.15)', layers: [['grain', 0.45], ['tint', '#f3eee0', 'multiply', 0.5]] },
  { id: 'infrarrojo', name: 'Infrarrojo', css: 'hue-rotate(160deg) saturate(2.2) contrast(1.15) brightness(1.08)', layers: [['tint', '#ff3d7f', 'soft-light', 0.45], ['grain', 0.15]] },
  { id: 'quemado', name: 'Quemado', css: 'sepia(.35) saturate(1.3) contrast(1.1)', layers: [['leak', 0.85], ['vignette', 0.45], ['grain', 0.2]] },
  { id: 'duotono', name: 'Duotono', css: 'grayscale(1) contrast(1.25)', layers: [['duo', 0.9], ['grain', 0.12]] },
  { id: 'desvaido', name: 'Desvaído', css: 'contrast(.82) brightness(1.12) saturate(.8) sepia(.18)', layers: [['tint', '#ffffff', 'screen', 0.1], ['grain', 0.14]] },
  { id: 'nocturno', name: 'Nocturno', css: 'brightness(.85) contrast(1.3) saturate(.6) hue-rotate(185deg)', layers: [['tint', '#2b6bff', 'multiply', 0.35], ['scan', 0.18], ['vignette', 0.7]] }
];

const GRAIN_URL = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.2 -.1'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const layersHTML = (f) => f.layers.map(([type, a, b, c]) => {
  if (type === 'tint') return `<i class="lo-l" style="background:${a};mix-blend-mode:${b};opacity:${c}"></i>`;
  if (type === 'vignette') return `<i class="lo-l lo-vig" style="opacity:${a}"></i>`;
  if (type === 'grain') return `<i class="lo-l lo-grain" style="opacity:${a};background-image:url(&quot;${GRAIN_URL}&quot;)"></i>`;
  if (type === 'scan') return `<i class="lo-l lo-scan" style="opacity:${a}"></i>`;
  if (type === 'leak') return `<i class="lo-l lo-leak" style="opacity:${a}"></i>`;
  if (type === 'duo') return `<i class="lo-l lo-duo" style="opacity:${a}"></i>`;
  return '';
}).join('');

// Sello de fecha naranja de las cámaras desechables: 'AA MM DD
const stamp = (photo) => {
  const d = photo?.date && !Number.isNaN(new Date(`${photo.date}T12:00:00`).getTime()) ? new Date(`${photo.date}T12:00:00`) : new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `'${p(d.getFullYear() % 100)} ${p(d.getMonth() + 1)} ${p(d.getDate())}`;
};

/** Reproduce el filtro en un canvas para descargarlo. */
async function exportImage(photo, f) {
  const img = new Image();
  img.src = photoSrc(photo);
  await img.decode();
  const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.filter = f.css;
  ctx.drawImage(img, 0, 0, w, h);
  ctx.filter = 'none';
  for (const [type, a, b, cc] of f.layers) {
    ctx.save();
    if (type === 'tint') { ctx.globalCompositeOperation = b; ctx.globalAlpha = cc; ctx.fillStyle = a; ctx.fillRect(0, 0, w, h); }
    if (type === 'vignette') {
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.55);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.85 * a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    if (type === 'grain') {
      const n = document.createElement('canvas'); n.width = n.height = 160;
      const nc = n.getContext('2d'); const id = nc.createImageData(160, 160);
      for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
      nc.putImageData(id, 0, 0);
      ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a;
      ctx.fillStyle = ctx.createPattern(n, 'repeat'); ctx.fillRect(0, 0, w, h);
    }
    if (type === 'scan') { ctx.globalAlpha = a * 0.6; ctx.fillStyle = '#000'; for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.5); }
    if (type === 'leak') {
      ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(w * 0.08, h * 0.15, 0, w * 0.08, h * 0.15, Math.max(w, h) * 0.7);
      g.addColorStop(0, 'rgba(255,120,40,.95)'); g.addColorStop(0.35, 'rgba(255,40,60,.45)'); g.addColorStop(1, 'rgba(255,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    if (type === 'duo') {
      ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = a;
      const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ff2bd6'); g.addColorStop(1, '#1ec8ff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }
  // sello de fecha
  ctx.font = `700 ${Math.round(h * 0.045)}px "Courier New", monospace`;
  ctx.fillStyle = '#ff8a1f';
  ctx.shadowColor = 'rgba(255,120,0,.8)';
  ctx.shadowBlur = h * 0.01;
  ctx.textAlign = 'right';
  ctx.fillText(stamp(photo), w * 0.95, h * 0.94);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `vault-lomo-${photo.id}-${f.id}.jpg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

let inst = null;

registerApp({
  id: 'lomo',
  name: 'Lomo',
  icon: icons.lomo,
  theme: 'dark',

  mount(el) {
    const list = photos.filter((p) => !p.hidden || get('secret') === true);
    let pi = Math.floor(Math.random() * list.length);
    let fi = 1;

    el.innerHTML = `
      <header class="lo-bar"><h1>Lomo</h1><span class="lo-count"></span></header>
      <div class="lo-stage">
        <div class="lo-film">
          <div class="lo-frame"><img class="lo-img" alt="" draggable="false"><div class="lo-layers"></div><span class="lo-stamp"></span></div>
        </div>
      </div>
      <div class="lo-tools">
        <button class="lo-btn" type="button" data-act="prev" aria-label="Foto anterior">‹</button>
        <button class="lo-btn lo-btn-wide" type="button" data-act="random">Aleatorio</button>
        <button class="lo-btn lo-btn-wide lo-btn-red" type="button" data-act="save">Guardar</button>
        <button class="lo-btn" type="button" data-act="next" aria-label="Foto siguiente">›</button>
      </div>
      <div class="lo-strip" role="listbox" aria-label="Filtros">${FILTERS.map((f, i) => `
        <button class="lo-chip" type="button" role="option" data-i="${i}" aria-selected="false">
          <span class="lo-chip-img"><img alt="" draggable="false"><span class="lo-chip-layers">${layersHTML(f)}</span></span>
          <span class="lo-chip-name">${esc(f.name)}</span>
        </button>`).join('')}</div>`;

    const img = el.querySelector('.lo-img');
    const frame = el.querySelector('.lo-frame');
    const render = () => {
      const photo = list[pi];
      const f = FILTERS[fi];
      img.src = photoSrc(photo);
      img.alt = `${photo.title} con filtro ${f.name}`;
      img.style.filter = f.css;
      el.querySelector('.lo-layers').innerHTML = layersHTML(f);
      el.querySelector('.lo-stamp').textContent = stamp(photo);
      el.querySelector('.lo-count').textContent = `${String(pi + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')} · ${f.name}`;
      el.querySelectorAll('.lo-chip').forEach((chip, i) => {
        chip.querySelector('img').src = thumbSrc(photo);
        chip.querySelector('img').style.filter = FILTERS[i].css;
        chip.setAttribute('aria-selected', i === fi);
        chip.classList.toggle('on', i === fi);
      });
      frame.classList.remove('lo-flash');
      void frame.offsetWidth;
      frame.classList.add('lo-flash');
    };
    const step = (d) => { pi = (pi + d + list.length) % list.length; render(); };

    el.querySelector('.lo-strip').addEventListener('click', (e) => {
      const chip = e.target.closest('.lo-chip');
      if (!chip) return;
      fi = Number(chip.dataset.i);
      emit('sfx', 'shutter');
      render();
    });
    el.querySelector('.lo-tools').addEventListener('click', async (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'prev') step(-1);
      if (act === 'next') step(1);
      if (act === 'random') { pi = Math.floor(Math.random() * list.length); fi = 1 + Math.floor(Math.random() * (FILTERS.length - 1)); emit('sfx', 'shutter'); render(); }
      if (act === 'save') {
        const btn = e.target.closest('button');
        btn.disabled = true;
        btn.textContent = 'Revelando…';
        try { await exportImage(list[pi], FILTERS[fi]); emit('toast', 'Foto guardada en Descargas'); } catch { emit('toast', 'No se pudo guardar la foto'); }
        btn.disabled = false;
        btn.textContent = 'Guardar';
      }
    });

    // Deslizar sobre la foto cambia de foto
    let sx = null;
    const stage = el.querySelector('.lo-stage');
    stage.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    });

    const onKey = (e) => {
      if (get('lock') !== 'unlocked') return;
      if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
    };
    window.addEventListener('keydown', onKey);
    inst = { onKey };
    render();
  },

  unmount() {
    if (inst) window.removeEventListener('keydown', inst.onKey);
    inst = null;
  }
});
