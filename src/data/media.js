/**
 * MULTIMEDIA — edita este archivo para música, videos y notas de voz.
 *
 * Carpetas (dentro de /public):
 *   music/   canciones      voice/   notas de voz
 *   videos/  videos         covers/  portadas (jpg, png, webp o svg)
 *
 * Para meter una canción en un álbum, pon el id del álbum en su campo `album`.
 * Para convertir WAV a MP3 (mucho más ligero): npm run wav2mp3 -- "ruta/cancion.wav"
 */

export const tracks = [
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
  { id: 'e31', file: 'tr44ak-dsmin.mp3', title: 'TR44AK D#min', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e32', file: 'maniakk-akawirozz-gmaj.mp3', title: 'MANIAKK(AKAWIROZZ) Gmaj', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e33', file: 'ninja-csmin.mp3', title: 'ninja C#min', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e34', file: 'mi-tio-cube-gsmin.mp3', title: 'mi tio cube G#min', artist: 'Leo', album: '', cover: 'ojos.webp' },
  { id: 'e35', file: 'todomide5madr3.mp3', title: 'todomide5madr3', artist: 'Leo', album: '', cover: 'ojos.webp' },

  // astro07 — beats de Leo
  { id: 'e25', file: 'jerkino.mp3', title: 'jerkiño', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e26', file: 'el-hombre-hace-planes-su-dios-se-rie.mp3', title: 'el hombre hace planes su dios se rie', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e27', file: 'deprimido-en-el-antro.mp3', title: 'dEpriMIdo en el Antro', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e28', file: 'waveradio88-00fm.mp3', title: 'WAVERADIO88.00FM', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e29', file: 'alaikum-salaam.mp3', title: 'alaikum salaam', artist: 'Leo', album: '', cover: 'astro07.webp' },
  { id: 'e30', file: 'futuree.mp3', title: 'futuree', artist: 'Leo', album: '', cover: 'astro07.webp' },

  // MAÑANA ES TARDE/EP — en este orden
  { id: 'f05', file: 'g-s-y-w-s.mp3', title: 'G\'s y W\'s', artist: 'Leo', album: 'mananaestarde', cover: 'manana-es-tarde.webp' },
  { id: 'f03', file: 'ese-entonces.mp3', title: 'Ese entonces', artist: 'Leo', album: 'mananaestarde', cover: 'manana-es-tarde.webp' },
  { id: 'f02', file: 'ywl.mp3', title: 'YWL', artist: 'Leo', album: 'mananaestarde', cover: 'manana-es-tarde.webp' },
  { id: 'f04', file: 'n0morewzzz.mp3', title: 'no mas paties con los waves', artist: 'Leo', album: 'mananaestarde', cover: 'manana-es-tarde.webp' },
  { id: 'f01', file: 'alocate.mp3', title: 'alocate', artist: 'Leo', album: 'mananaestarde', cover: 'manana-es-tarde.webp' },
  { id: 'f06', file: 'alocate-jerseyclub.mp3', title: 'ALOCATE #jerseyclub', artist: 'Leo', album: 'mananaestarde', cover: 'manana-es-tarde.webp' },

  // barajas ag
  { id: 'e36', file: 'gnggy-emin.mp3', title: 'GNGGY Emin', artist: 'Leo', album: '', cover: 'barajas-ag.webp' },
  { id: 'e37', file: 'ag-emin.mp3', title: 'AG Emin', artist: 'Leo', album: '', cover: 'barajas-ag.webp' }
];

export const musicAlbums = [
  { id: 'mananaestarde', title: 'MAÑANA ES TARDE/EP', artist: 'Leo', year: '', cover: 'manana-es-tarde.webp' }
];

// note: texto opcional que aparece en un bloc de notas dentro de la playlist
export const playlists = [
  { id: 'pl02', title: '👀', cover: 'ojos.webp', trackIds: ['e01', 'e02', 'e03', 'e04', 'e05', 'e06', 'e07', 'e08', 'e09', 'e10', 'e11', 'e12', 'e13', 'e14', 'e15', 'e16', 'e17', 'e18', 'e19', 'e20', 'e21', 'e22', 'e23', 'e24', 'e31', 'e32', 'e33', 'e34', 'e35'] },
  { id: 'pl03', title: 'astro07', cover: 'astro07.webp', trackIds: ['e25', 'e26', 'e27', 'e28', 'e29', 'e30'] },
  { id: 'pl04', title: 'barajas ag', cover: 'barajas-ag.webp', trackIds: ['e36', 'e37'] },
  { id: 'pl05', title: 'mintix', cover: 'mintix.webp', trackIds: [], note: 'working to deliver the best (no spoilers).... :)' }
];

// poster: imagen opcional en /public/videos/ (si se deja vacío, se usa un fotograma del video)
export const videos = [
  { id: 'v01', file: 'video1.mp4', title: 'Fragmento 01', poster: '', date: '' },
  { id: 'v02', file: 'video-02.mp4', title: 'Fragmento 02', poster: '', date: '2026-12-10' },
  { id: 'v03', file: 'video-03.mp4', title: 'Fragmento 03', poster: '', date: '2026-12-10' },
  { id: 'v04', file: 'video-04.mp4', title: 'Fragmento 04', poster: '', date: '2026-12-10' },
  { id: 'v05', file: 'video-05.mp4', title: 'Fragmento 05', poster: '', date: '2026-12-10' }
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
