/**
 * MULTIMEDIA — edita este archivo para música, videos y notas de voz.
 *
 * Carpetas (dentro de /public):
 *   music/   canciones      voice/   notas de voz
 *   videos/  videos         covers/  portadas (jpg, png, webp o svg)
 *
 * Los archivos "prueba-*" son audios generados libres de derechos:
 * reemplázalos por los tuyos y cambia aquí título/artista/portada.
 */

export const tracks = [
  { id: 't01', file: 'prueba-01.wav', title: 'Pista de prueba 01', artist: 'ARTE', album: 'a01', cover: 'a01.svg' },
  { id: 't02', file: 'prueba-02.wav', title: 'Pista de prueba 02', artist: 'ARTE', album: 'a01', cover: 'a01.svg' },
  { id: 't03', file: 'prueba-03.wav', title: 'Pista de prueba 03', artist: 'ARTE', album: 'a01', cover: 'a01.svg' },
  { id: 't04', file: 'prueba-04.wav', title: 'Pista de prueba 04', artist: 'Leo', album: 'a02', cover: 'a02.svg' },
  { id: 't05', file: 'prueba-05.wav', title: 'Pista de prueba 05', artist: 'Leo', album: 'a02', cover: 'a02.svg' }
];

export const musicAlbums = [
  { id: 'a01', title: 'Volumen 01', artist: 'ARTE', year: '2016', cover: 'a01.svg' },
  { id: 'a02', title: 'Cintas', artist: 'Leo', year: '2016', cover: 'a02.svg' }
];

export const playlists = [
  { id: 'pl01', title: 'Noches', cover: 'pl01.svg', trackIds: ['t02', 't04', 't01'] },
  { id: 'pl02', title: 'Todo el archivo', cover: 'pl02.svg', trackIds: ['t01', 't02', 't03', 't04', 't05'] }
];

// poster: imagen opcional en /public/videos/ (si se deja vacío, se usa un fotograma del video)
export const videos = [
  { id: 'v01', file: 'video1.mp4', title: 'Fragmento 01', poster: '', date: '' }
];

export const voiceNotes = [
  { id: 'n01', file: 'nota-01.wav', title: 'Nota 01', date: '2016-03-02' },
  { id: 'n02', file: 'nota-02.wav', title: 'Nota 02', date: '2016-08-19' }
];

/**
 * Código secreto de la pantalla de bloqueo (4–6 dígitos).
 * OJO: es un juego, no seguridad. Cualquiera que mire el código del sitio
 * puede ver el contenido oculto. No pongas nada privado.
 */
export const secret = {
  code: '2016',
  albumTitle: 'Oculto'
};

const base = import.meta.env.BASE_URL;
export const mediaSrc = {
  track: (t) => `${base}music/${t.file}`,
  voice: (n) => `${base}voice/${n.file}`,
  video: (v) => `${base}videos/${v.file}`,
  /** Portada opcional del video (archivo en /public/videos/). Si no hay, se captura un fotograma. */
  poster: (v) => (v.poster ? `${base}videos/${v.poster}` : ''),
  cover: (file) => (file ? `${base}covers/${file}` : '')
};
