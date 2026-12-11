/**
 * MULTIMEDIA — edita este archivo para música, videos y notas de voz.
 *
 * Carpetas (dentro de /public):
 *   music/   canciones      voice/   notas de voz
 *   videos/  videos         covers/  portadas (jpg, png, webp o svg)
 *
 * Los archivos "prueba-*" son audios generados libres de derechos:
 * reemplázalos por los tuyos y cambia aquí título/artista/portada.
 * Para convertir WAV a MP3 (mucho más ligero): npm run wav2mp3 -- "ruta/cancion.wav"
 */

export const tracks = [
  { id: 't01', file: 'prueba-01.wav', title: 'Pista de prueba 01', artist: 'Vault', album: 'a01', cover: 'a01.svg' },
  { id: 't02', file: 'prueba-02.wav', title: 'Pista de prueba 02', artist: 'Vault', album: 'a01', cover: 'a01.svg' },
  { id: 't03', file: 'prueba-03.wav', title: 'Pista de prueba 03', artist: 'Vault', album: 'a01', cover: 'a01.svg' },
  { id: 't04', file: 'prueba-04.wav', title: 'Pista de prueba 04', artist: 'Leo', album: 'a02', cover: 'a02.svg' },
  { id: 't05', file: 'prueba-05.wav', title: 'Pista de prueba 05', artist: 'Leo', album: 'a02', cover: 'a02.svg' },

  // 👀 — beats de Leo (convertidos de WAV a MP3 con `npm run wav2mp3`)
  { id: 'e01', file: 'el-plugg-ha-revivido-y-astro-lo-revivio.mp3', title: 'el plugg ha revivido y astro lo revivio', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e02', file: 'traphollics-dmaj.mp3', title: 'TRAPHOLLICS Dmaj', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e03', file: 'bbw-fmajor.mp3', title: 'bbw Fmajor', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e04', file: 'diskoteka-d.mp3', title: 'diskoteka D', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e05', file: 'gms-fsmin.mp3', title: 'GMS F#min', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e06', file: 'w2k.mp3', title: 'W2K', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e07', file: 's3pr3nd3elp4ry-emin.mp3', title: 'S3Pr3nD3eLp4rY Emin', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e08', file: 'undertaker-fmin.mp3', title: 'Undertaker Fmin', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e09', file: 'introregge-gmin.mp3', title: 'INTROREGGE Gmin', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e10', file: 'w2kkk2.mp3', title: 'W2KKK2', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e11', file: 'wsg.mp3', title: 'WSG', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e12', file: 'freestyle.mp3', title: 'Freestyle', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e13', file: 'wiroz-type-beat-dsmin.mp3', title: 'Wiroz type beat D#min', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e14', file: 'yoshio-suzuki.mp3', title: 'YOSHIO SUZUKI', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e15', file: 'zzzz.mp3', title: 'zzzz', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e16', file: 'shaft.mp3', title: 'SHAFT', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e17', file: 'jxb.mp3', title: 'JXB', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e18', file: 'drumless.mp3', title: 'DRUMLESS', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e19', file: 'h4us3-wirozzzzz.mp3', title: 'H4US3 Wirozzzzz', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e20', file: 'pt2-bmin.mp3', title: ';( pt2 Bmin', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e21', file: 'farru-gsmin.mp3', title: 'farru G#min', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e22', file: 'ak.mp3', title: 'AK', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e23', file: 'fntwy.mp3', title: 'FNTWY', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e24', file: 'drke-fsmin.mp3', title: 'DRKE F#min', artist: 'Leo', album: '', cover: 'ojos.webp' },

  // astro07 — beats de Leo
  { id: 'e25', file: 'jerkino.mp3', title: 'jerkiño', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e26', file: 'el-hombre-hace-planes-su-dios-se-rie.mp3', title: 'el hombre hace planes su dios se rie', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e27', file: 'deprimido-en-el-antro.mp3', title: 'dEpriMIdo en el Antro', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e28', file: 'waveradio88-00fm.mp3', title: 'WAVERADIO88.00FM', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e29', file: 'alaikum-salaam.mp3', title: 'alaikum salaam', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e30', file: 'futuree.mp3', title: 'futuree', artist: 'Leo', album: '', cover: 'astro07.webp' }
];

export const musicAlbums = [
  { id: 'a01', title: 'Volumen 01', artist: 'Vault', year: '2016', cover: 'a01.svg' },
  { id: 'a02', title: 'Cintas', artist: 'Leo', year: '2016', cover: 'a02.svg' }
];

export const playlists = [
  { id: 'pl01', title: 'MAÑANA ES TARDE/EP', cover: 'manana-es-tarde.webp', trackIds: ['t02', 't04', 't01'] },
  { id: 'pl02', title: '👀', cover: 'ojos.webp', trackIds: ['e01', 'e02', 'e03', 'e04', 'e05', 'e06', 'e07', 'e08', 'e09', 'e10', 'e11', 'e12', 'e13', 'e14', 'e15', 'e16', 'e17', 'e18', 'e19', 'e20', 'e21', 'e22', 'e23', 'e24'] },
  { id: 'pl03', title: 'astro07', cover: 'astro07.webp', trackIds: ['e25', 'e26', 'e27', 'e28', 'e29', 'e30'] }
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
