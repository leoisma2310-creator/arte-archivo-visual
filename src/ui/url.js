/**
 * Convierte una ruta relativa (p. ej. './wallpapers/fondo.webp') en una URL absoluta.
 * Necesario para url() dentro de variables CSS: el navegador las resuelve respecto
 * a la hoja de estilos que las usa (/assets/…), no respecto a la página.
 */
export const absUrl = (path) => new URL(path, document.baseURI).href;
