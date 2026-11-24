const photos = [
  ['imagen1.webp', 'RECUERDO 001', ],
  ['imagen2.webp', 'RECUERDO 002', ],
  ['imagen3.webp', 'RECUERDO 003', ],
  ['imagen4.webp', 'RECUERDO 004', ],
  ['imagen5.webp', 'RECUERDO 005', ],
  ['imagen6.webp', 'RECUERDO 006', ],
  ['imagen7.webp', 'RECUERDO 007', ],
  ['imagen8.webp', 'RECUERDO 008', ],
  ['imagen9.webp', 'RECUERDO 009', ],
  ['imagen10.webp', 'RECUERDO 010', ],
  ['imagen11.webp', 'RECUERDO 011', ],
  ['imagen12.webp', 'RECUERDO 012', ],
  ['imagen13.webp', 'RECUERDO 013', ],
  ['imagen14.webp', 'RECUERDO 014', ],
  ['imagen15.webp', 'RECUERDO 015', ],
  ['imagen16.webp', 'RECUERDO 016', ],
  ['imagen17.webp', 'RECUERDO 017', ],
  ['imagen18.webp', 'RECUERDO 018', ],
  ['imagen19.webp', 'RECUERDO 019', ],
  ['imagen20.webp', 'RECUERDO 020', ],
  ['imagen21.webp', 'RECUERDO 021', ],
  ['imagen22.webp', 'RECUERDO 022', ],
  ['imagen23.webp', 'RECUERDO 023', ],
  ['imagen24.webp', 'RECUERDO 024', ]
].map(([image, title, description]) => ({ image: `images/${image}`, title, description}));

const pageSize = 8;
const pageCount = Math.ceil(photos.length / pageSize);
let currentPage = 0;
let currentPhoto = 0;
const apps = document.querySelector('#apps');
const phoneScreen = document.querySelector('.screen');
const lightbox = document.querySelector('#lightbox');
const image = document.querySelector('#lightboxImage');
const title = document.querySelector('#lightboxTitle');
const description = document.querySelector('#lightboxDescription');
const meta = document.querySelector('#lightboxMeta');
const position = document.querySelector('#photoPosition');

function renderPages() {
  const pagePhotos = photos.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  apps.innerHTML = pagePhotos.map((photo, index) => `<button class="app" type="button" data-index="${currentPage * pageSize + index}" aria-label="Abrir ${photo.title}"><span class="app-icon"><img src="${photo.image}" alt="" loading="lazy"><span class="shine"></span></span><span class="app-label">${photo.title.replace('RECUERDO ', 'Recuerdo')}</span></button>`).join('');
  document.querySelector('#pageLabel').textContent = `PÁGINA ${String(currentPage + 1).padStart(2, '0')} / ${String(pageCount).padStart(2, '0')}`;
  document.querySelector('#pageIndicator').innerHTML = Array.from({ length: pageCount }, (_, page) => `<button class="page-dot ${page === currentPage ? 'active' : ''}" type="button" aria-label="Ir a la página ${page + 1}" data-page="${page}"></button>`).join('');
  apps.querySelectorAll('.app').forEach(app => app.addEventListener('click', () => openLightbox(Number(app.dataset.index))));
  document.querySelectorAll('.page-dot').forEach(dot => dot.addEventListener('click', () => { currentPage = Number(dot.dataset.page); renderPages(); }));
}
function changePage(direction) {
  currentPage = (currentPage + direction + pageCount) % pageCount;
  renderPages();
}
function openLightbox(index) { currentPhoto = index; const photo = photos[currentPhoto]; image.src = photo.image; image.alt = photo.title; title.textContent = photo.title; description.textContent = photo.description; meta.textContent = `${photo.category} / ${photo.year}`; position.textContent = `${String(currentPhoto + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`; lightbox.classList.add('active'); lightbox.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open'); }
function closeLightbox() { lightbox.classList.remove('active'); lightbox.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); }
function stepPhoto(direction) { openLightbox((currentPhoto + direction + photos.length) % photos.length); }
document.querySelector('#previousPage').addEventListener('click', () => changePage(-1));
document.querySelector('#nextPage').addEventListener('click', () => changePage(1));
let swipeStart = null;
let suppressSwipeClick = false;
phoneScreen.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('.phone-nav')) return;
  swipeStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
});
phoneScreen.addEventListener('pointerup', event => {
  if (!swipeStart || swipeStart.pointerId !== event.pointerId) return;
  const deltaX = event.clientX - swipeStart.x;
  const deltaY = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
  changePage(deltaX < 0 ? 1 : -1);
  suppressSwipeClick = true;
  window.setTimeout(() => { suppressSwipeClick = false; }, 0);
});
phoneScreen.addEventListener('pointercancel', () => { swipeStart = null; });
phoneScreen.addEventListener('click', event => {
  if (!suppressSwipeClick) return;
  event.preventDefault();
  event.stopPropagation();
  suppressSwipeClick = false;
}, true);
document.querySelector('#closeLightbox').addEventListener('click', closeLightbox);
document.querySelector('#previousPhoto').addEventListener('click', () => stepPhoto(-1));
document.querySelector('#nextPhoto').addEventListener('click', () => stepPhoto(1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLightbox(); if (lightbox.classList.contains('active') && event.key === 'ArrowLeft') stepPhoto(-1); if (lightbox.classList.contains('active') && event.key === 'ArrowRight') stepPhoto(1); });
function updateDeviceTime() {
  document.querySelector('#deviceTime').textContent = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}
updateDeviceTime();
setInterval(updateDeviceTime, 1000);
document.querySelector('#archiveCount').textContent = `${photos.length} fotografías / ${String(pageCount).padStart(2, '0')} páginas`;
function connectMediaPicker(pickerId, mediaId, nameId) {
  const picker = document.querySelector(`#${pickerId}`);
  const media = document.querySelector(`#${mediaId}`);
  picker.addEventListener('change', () => {
    const file = picker.files[0];
    if (!file) return;
    video.src = URL.createObjectURL(file);
    media.load();
    if (nameId) document.querySelector(`#${nameId}`).textContent = file.name.toUpperCase();
  });
}
connectMediaPicker('videoPicker', 'archiveVideo');
connectMediaPicker('audioPicker', 'archiveAudio', 'audioName');
renderPages();
