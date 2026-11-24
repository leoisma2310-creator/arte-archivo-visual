/**
 * FONDOS DE PANTALLA — los que aparecen en Ajustes › Fondo de pantalla.
 * Copia la imagen a /public/wallpapers/ y añádela aquí. Además se pueden elegir fotos de la galería.
 */
export const wallpapers = [
  { id: 'archivo', file: 'fondo.webp', title: 'Archivo' },
  { id: 'aurora', file: 'aurora.svg', title: 'Aurora' },
  { id: 'marea', file: 'marea.svg', title: 'Marea' },
  { id: 'brasa', file: 'brasa.svg', title: 'Brasa' },
  { id: 'grafito', file: 'grafito.svg', title: 'Grafito' }
];

export const wallpaperSrc = (w) => `${import.meta.env.BASE_URL}wallpapers/${w.file}`;
export const defaultWallpaper = wallpaperSrc(wallpapers[0]);
