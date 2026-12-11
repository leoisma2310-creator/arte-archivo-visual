/**
 * FOTOS — edita este archivo para añadir o describir fotos.
 *
 * 1. Copia la imagen a /public/images/
 * 2. Añade una entrada a `photos` con su nombre de archivo.
 * Campos vacíos ('') se ocultan en la interfaz.
 *
 *   file        nombre del archivo en /public/images/   (obligatorio)
 *   title       título visible
 *   date        'AAAA-MM-DD' (o solo 'AAAA')
 *   place       lugar
 *   description texto largo del visor
 *   album       id de un álbum de `albums`
 *   hidden      true = solo aparece en el álbum oculto (código secreto)
 */

export const albums = [
  { id: 'archivo', title: 'Archivo', cover: 'foto-01.webp' }
  // { id: 'verano-2016', title: 'Verano 2016', cover: 'imagen5.webp' },
];

const files = Array.from({ length: 11 }, (_, i) => `foto-${String(i + 1).padStart(2, '0')}.webp`);

export const photos = files.map((file, i) => ({
  id: `p${String(i + 1).padStart(3, '0')}`,
  file,
  title: `Recuerdo ${String(i + 1).padStart(3, '0')}`,
  date: '',
  place: '',
  description: '',
  album: 'archivo',
  hidden: false
}));

// Para personalizar una foto concreta sin reescribir la lista:
// Object.assign(photos[0], { date: '2016-07-14', place: 'Bogotá', description: '...' });

// Las fotos 6 y 7 son de la pantalla de una cámara que marca 2025-12-12
Object.assign(photos[5], { date: '2025-12-12' });
Object.assign(photos[6], { date: '2025-12-12' });

// ---- No hace falta editar debajo de esta línea ----
import meta from './photo-meta.json';

const base = import.meta.env.BASE_URL;
export const photoSrc = (photo) => `${base}images/${photo.file}`;
/** Miniatura cuadrada generada por `npm run gen:thumbs` (cae a la original si no existe). */
export const thumbSrc = (photo) => (meta[photo.file] ? `${base}thumbs/${meta[photo.file].thumb}` : photoSrc(photo));
/** Miniatura pequeña para los iconos del inicio. */
export const iconSrc = (photo) => (meta[photo.file] ? `${base}thumbs/sm/${meta[photo.file].thumb}` : thumbSrc(photo));
/** Proporción ancho/alto real de la foto (1 si se desconoce). */
export const photoRatio = (photo) => (meta[photo.file] ? meta[photo.file].w / meta[photo.file].h : 1);
/** Dimensiones reales { w, h } o null. */
export const photoSize = (photo) => (meta[photo.file] ? { w: meta[photo.file].w, h: meta[photo.file].h } : null);
