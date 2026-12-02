# Vault

Un archivo personal de fotos y sonido de Leo, vivido a través de un teléfono de 2016.
Especificación completa: [SPEC.md](SPEC.md).

## Arrancar

Requiere Node 20.19 o superior.

```powershell
npm install
npm run dev
```

Abre la dirección que muestra la terminal (normalmente http://localhost:5173).

## Añadir contenido

Todo vive en dos sitios: los archivos en `public/` y las listas en `src/data/`.

| Qué | Archivo en | Se lista en |
|---|---|---|
| Fotos | `public/images/` | `src/data/photos.js` |
| Canciones | `public/music/` (mp3 recomendado) | `src/data/media.js` › `tracks` |
| Portadas | `public/covers/` | `media.js` (campo `cover`) |
| Playlists y álbumes | — | `media.js` › `playlists`, `musicAlbums` |
| Videos | `public/videos/` | `media.js` › `videos` |
| Notas de voz | `public/voice/` | `media.js` › `voiceNotes` |
| Fondos de pantalla | `public/wallpapers/` | `src/data/wallpapers.js` |
| Código secreto | — | `media.js` › `secret` |

- **Fotos:** título, fecha (`AAAA-MM-DD`), lugar y descripción son opcionales. Las miniaturas y las medidas se generan solas al arrancar o publicar.
- **Álbum oculto:** marca fotos con `hidden: true`; solo aparecen tras introducir el código en la pantalla de bloqueo. Es un juego, no seguridad: no pongas nada privado.
- **Audios de prueba:** `prueba-*.wav`, `nota-*.wav` y las portadas `a01.svg`… son de relleno. Sustitúyelos por los tuyos y cambia los nombres en `media.js`. Los WAV pesan mucho; para música usa mp3.

## Publicar

La web es estática: `npm run build` genera la carpeta `dist/`.

**Netlify o Vercel (recomendado):** sube el proyecto a un repositorio de GitHub e impórtalo en Netlify o Vercel. La configuración ya está en `netlify.toml` y `vercel.json`, así que no hay que tocar nada: cada cambio que subas se publica solo.

**Probar la versión publicada en tu PC:**

```powershell
npm run build
npm run preview
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Versión para publicar en `dist/` |
| `npm run preview` | Sirve `dist/` para probarla |
| `npm run gen:thumbs` | Regenera miniaturas y medidas (también es automático) |
| `npm run gen:audio` | Regenera audios, sonidos, portadas y fondos de prueba |
| `npm run gen:icons` | Regenera el icono de la web |

## Atajos de teclado

| Tecla | Acción |
|---|---|
| Enter / Espacio | Desbloquear |
| Esc | Saltar intro · cerrar visor, subpantalla o app |
| ← → | Páginas del inicio · fotos en el visor |
| C | Centro de control |
| I | Información de la foto |
| Espacio | Reproducir / pausar (Música, video) |
| R · F | Girar · pantalla completa (video) |

## Estructura

```
src/
  data/       ← lo que se edita: fotos, multimedia, fondos
  phone/      marco, bloqueo, inicio, centro de control, gestor de apps
  apps/       Fotos, Música, Videos, Notas de voz, Ajustes, Lomo, Notas, Reloj, Calculadora, Oculto
  audio/      motor de audio global, sonidos de interfaz, ondas
  catalog/    catálogo exterior, cursor e inclinación
  intro/      arranque
  system/     preferencias y efectos (brillo, linterna, modo avión)
  styles/
legacy/       la versión anterior del sitio, como referencia
```
