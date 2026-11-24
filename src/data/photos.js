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
  { id: 'archivo', title: 'Archivo', cover: 'imagen1.webp' }
  // { id: 'verano-2016', title: 'Verano 2016', cover: 'imagen5.webp' },
];

const files = Array.from({ length: 24 }, (_, i) => `imagen${i + 1}.webp`);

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

export const photoSrc = (photo) => `${import.meta.env.BASE_URL}images/${photo.file}`;
