# SPEC — ARTE / Archivo Visual v2

> Documento de especificación (spec-driven development). Nada se implementa sin estar aquí.
> Estado: **COMPLETADO** · Fecha: 2026-11-23 · F0–F8 ✅

---

## 1. Visión

Un archivo personal de fotos y sonido de Leo, vivido a través de un **teléfono de 2016 (estética iPhone 6 / iOS 9)** que es el centro de la experiencia. Alrededor del teléfono, en escritorio, la página es un **catálogo vivo** estilo galería/museo (inspiración: saintgeesusgallery): numeración, metadatos, líneas finas, cursor raro, todo reaccionando a lo que pasa dentro del teléfono.

**Principio:** se *inspira* en la estética de la época; no copia marcas. Sin logo de Apple ni nombres de producto: el logo de arranque y los iconos son propios ("ARTE").

## 2. Decisiones tomadas

| Tema | Decisión |
|---|---|
| Stack | Vite + JavaScript (vanilla, ES modules) + GSAP |
| Contenido | Archivos en carpetas + archivos de datos (`photos.js`, `media.js`). Todos los visitantes ven lo mismo. Sin backend. |
| Teléfono | Se conserva y evoluciona como pieza central |
| Estética | Nostalgia iOS 9 + layout de catálogo + cursor/hover raros |
| Intro | Encendido del teléfono → desbloqueo |
| Reproductor | App "Música" dentro del teléfono |
| Multimedia | Música, video, notas de voz, playlists/álbumes |
| Interacción extra | Centro de control, sonidos de UI, fondos de pantalla, código secreto |
| Móvil real | El marco desaparece; la pantalla del teléfono es la web completa |
| Audio en segundo plano | Sigue sonando al salir de Música (como iOS) |
| Alrededor (desktop) | Catálogo vivo reactivo + cursor personalizado |
| Metadatos | Archivos de datos con campos de ejemplo que Leo rellena después |
| Audios | Se generan audios de prueba libres de derechos; Leo los reemplaza |
| Hosting | Netlify o Vercel (build estático `dist/`) |

## 3. Requisitos funcionales

Cada requisito tiene criterios de aceptación (CA) verificables.

### R1 — Intro: encendido y desbloqueo
1. Al cargar: pantalla del teléfono negra → logo "ARTE" de arranque con barra de progreso que refleja la **precarga real** de imágenes clave.
2. Aparece la **pantalla de bloqueo**: hora/fecha reales, fondo de pantalla, texto "desliza para desbloquear" con brillo animado.
3. Deslizar (arrastre o swipe) desbloquea → los iconos de la pantalla de inicio entran escalonados (animación tipo iOS).
4. Mientras tanto, el catálogo exterior se revela (tipografía entrando por líneas).

- **CA1.1** La intro dura ≤ 4 s hasta la pantalla de bloqueo en conexión normal.
- **CA1.2** Botón/tecla "saltar intro"; en visitas repetidas (sessionStorage) la intro se acorta.
- **CA1.3** Con `prefers-reduced-motion` se usan fundidos simples, sin movimiento. Ajustes › «Animaciones completas» permite ignorar esa opción del sistema (por defecto se respeta).
- **CA1.4** Se puede desbloquear con ratón, dedo y teclado (Enter/Espacio).
- **Decisión F2:** "Saltar intro" (botón o Esc) lleva directo al inicio desbloqueado. Un clic sin arrastrar en el bloqueo da un empujón de pista, como iOS.
- **Decisión F2:** botón de encendido del marco apaga/enciende la pantalla; el botón de inicio enciende la pantalla apagada. La hora del bloqueo se reemplaza por un candado en la barra de estado.

### R2 — Pantalla de inicio (springboard)
Apps propias con iconos diseñados en el estilo de la época: **Fotos, Música, Videos, Notas de voz, Ajustes** (+ la app oculta del R8). Dock inferior con 4 apps. Varias páginas con puntos indicadores y swipe (se conserva la lógica actual).

- **CA2.1** Abrir una app hace zoom desde el icono; cerrar (botón de inicio, swipe arriba o Esc) vuelve al icono.
- **CA2.2** Barra de estado con hora real, batería y señal.
- ~~**Decisión F1:** las fotos también aparecen como iconos en las páginas del inicio.~~ **Cambio (2026-12-01):** el inicio solo muestra apps; las fotos viven en la app Fotos. Dock: Fotos, Música, Videos, Ajustes. Inicio: Notas de voz, Lomo, Notas, Reloj, Calculadora (+ Oculto tras el código).
- **Cambio (2026-12-01) — estética:** todos los iconos rehechos en estilo skeuomórfico de mediados de los 2000/2010 (brillo curvo, cromo, texturas, guiños Y2K) y dock de repisa de cristal con reflejos. Apps nuevas: **Lomo** (filtros de fotografía experimental sobre las fotos del archivo, con sello de fecha y «Guardar»), **Notas** (cuero cosido y papel rayado; se guardan en el navegador), **Reloj** (esfera con bisel cromado y cronómetro) y **Calculadora** (teclas brillantes, también con teclado).
- **Decisión F1:** en móvil real (sin botón físico) hay un botón flotante arrastrable tipo AssistiveTouch que hace de botón de inicio. Las animaciones de apertura/cierre se pueden interrumpir.

### R3 — App Fotos (galería de fotos)
1. Vista de **álbumes** y vista **"Todas"** en grilla tipo Fotos de iOS 9.
2. Tocar una foto → visor a pantalla completa del teléfono con swipe izquierda/derecha, doble toque para zoom, metadatos (título, fecha, lugar, descripción).
3. **Sonido de obturador** al abrir una foto (si el sonido está activo).
4. Fuera del teléfono, el catálogo muestra la ficha grande de la foto abierta (número, título, fecha, dimensiones).

- **CA3.1** Las 24 fotos actuales de `/images` aparecen sin tocar código, solo con `photos.js`.
- **CA3.2** Carga diferida (lazy) y miniaturas; el visor no salta de tamaño al cargar.
- **CA3.3** Flechas del teclado navegan en el visor.
- **Decisión F3:** pestañas "Fotos" (todas) y "Álbumes"; el álbum oculto aparece en Álbumes solo tras el código secreto (F6). Visor estilo iOS 9: fondo blanco con barras; un toque pasa a modo inmersivo (negro, sin barras ni barra de estado). Zoom con doble toque, pellizco o rueda; arrastrar hacia abajo cierra; tecla `i` o botón ⓘ muestra la información (incluye archivo y dimensiones).
- **Decisión F3:** las miniaturas y dimensiones se generan solas (`npm run gen:thumbs`, también antes de `dev` y `build`) con `sharp`. Al añadir fotos nuevas no hay que hacer nada más que editar `photos.js`.
- **Decisión F3:** los cambios de estado (abrir/cerrar apps, desbloqueo, intro) se fijan con temporizadores y no dependen de que termine una animación.

### R4 — App Música (reproductor)
1. Biblioteca con pestañas: **Playlists, Álbumes, Canciones**.
2. Pantalla "Ahora suena": portada grande, título/artista, barra de progreso arrastrable, tiempo, anterior/play-pausa/siguiente, volumen, aleatorio, repetir.
3. Cola de reproducción a partir de la playlist/álbum elegido.
4. Al abrir **cualquier** archivo de audio desde cualquier app (Música, Notas de voz, notificación del catálogo), se abre el reproductor.

- **CA4.1** Soporta mp3 y wav (y m4a/ogg si el navegador lo permite).
- **CA4.2** Al pasar a la siguiente pista no hay corte de UI; la cola avanza sola al terminar.
- **CA4.3** Integración con **Media Session API**: controles del sistema/teclas multimedia del PC y pantalla de bloqueo del móvil real.

- **Decisión F4:** acento rosado de la app Música de la época; Álbumes como cuadrícula; mini-reproductor sobre la barra de pestañas; la portada se encoge al pausar. Espacio = reproducir/pausa, Esc cierra "Ahora suena". Para abrir un audio desde otra app se usa `openAudio(lista, i)` (`src/audio/open.js`).
- **Decisión F4:** los botones de volumen del marco cambian el volumen en 16 pasos y muestran el recuadro de volumen de la época.

### R5 — Audio en segundo plano
- Un único motor de audio global (no ligado a la app abierta).
- Mientras suena: indicador en barra de estado, mini-controles en el **centro de control** y en la **pantalla de bloqueo** del teléfono.
- **CA5.1** Salir de Música, abrir Fotos o bloquear el teléfono no detiene la reproducción.
- **CA5.2** El catálogo exterior muestra "AHORA SUENA" con una visualización de ondas reactiva (Web Audio Analyser).

### R6 — App Videos
- Grilla de videos con miniatura y duración; reproductor dentro del teléfono con opción de **girar a horizontal** (el teléfono rota con animación) y pantalla completa real.
- **CA6.1** Si suena música y se reproduce un video, la música se pausa y se retoma al cerrar el video.

- **Decisión F5:** si el video no trae `poster`, la portada se captura de un fotograma. Con marco (escritorio) el botón de giro acuesta el teléfono; en móvil real usa la pantalla completa nativa. El botón de inicio o de encendido primero devuelven el teléfono a vertical. Teclado: Espacio, ←/→ (±5 s), `r` girar, `f` pantalla completa, Esc.

### R7 — App Notas de voz
- Lista estilo "Notas de voz" con forma de onda, fecha y duración. Se reproducen con el motor global (R5) pero se muestran con su propia UI compacta, no como canciones.

- **Decisión F5:** la forma de onda se calcula del audio real. Tocar o arrastrar sobre la onda salta a ese punto. Las notas no abren el reproductor de Música (su propia interfaz compacta, como pide R7), pero sí aparecen en el bloqueo y siguen sonando fuera de la app.

### R8 — Ajustes, fondos y código secreto
1. **Ajustes**: elegir fondo de pantalla (bloqueo e inicio) de una lista; activar/desactivar sonidos de UI. Se guarda en `localStorage`.
2. **Código secreto**: en la pantalla de bloqueo, "Introducir código" abre un teclado numérico de 4–6 dígitos con vibración del teclado al fallar. El código correcto revela un **álbum oculto** (app nueva en el inicio).
- **CA8.1** El código y el contenido oculto se definen en el archivo de datos.
- **Nota:** es un "easter egg", no seguridad real; el contenido oculto sigue siendo descargable por quien inspeccione el código. Nada privado debe ir ahí.

- **Decisión F6:** el código se introduce con el botón de llave (abajo a la izquierda del bloqueo) o tecleando los dígitos. El álbum oculto queda visible solo durante la sesión del navegador; se puede volver a ocultar desde la app «Oculto» o en Ajustes. Fondos: los de `src/data/wallpapers.js` más cualquier foto de la galería, para bloqueo, inicio o ambas.

### R9 — Centro de control
Deslizar desde el borde inferior de la pantalla (o botón en desktop) abre el panel:
- Mini-reproductor (R5), slider de **volumen** (afecta al audio real), slider de **brillo** (oscurece el teléfono y el sitio entero), **linterna** (efecto de luz que sigue al cursor en el catálogo exterior), **modo avión** (silencia todo y pone "sin señal").
- **CA9.1** Se cierra con swipe abajo, clic fuera o Esc.

- **Decisión F6:** en apps, deslizar desde abajo sigue cerrando la app (CA2.1); el Centro de control se abre desde el inicio o el bloqueo con el gesto, con la tecla `C`, con el botón exterior "Centro de control" o desde el menú del botón flotante en móvil (Inicio · Centro de control · Bloquear). El botón de inicio también lo cierra.

### R10 — Sonidos de UI
Clic de bloqueo/desbloqueo, teclado numérico, obturador, apertura de app. Sintetizados o archivos cortos propios (sin samples con copyright).
- **CA10.1** Desactivados hasta la primera interacción (política de autoplay); botón de silencio visible en el catálogo.

### R11 — Catálogo vivo (exterior, solo escritorio)
- Tipografía grande + columnas de metadatos con numeración (`N.º 014 / 024`), líneas finas, timestamp.
- Reacciona al estado: app abierta, foto en visor, canción sonando, brillo, linterna.
- **Cursor personalizado**: punto + anillo que cambia según lo que hay debajo (VER, PLAY, ARRASTRA); imagen que sigue al cursor al pasar por los índices del catálogo.
- Inclinación 3D sutil del teléfono siguiendo al ratón.
- **CA11.1** El cursor personalizado se desactiva en táctil y con `prefers-reduced-motion`.

- **Decisión F7:** tres columnas en escritorio ancho (ficha | teléfono | índice + Ahora suena); por debajo de 1180 px se oculta el índice y por debajo de 900 px también la ficha. El título de la ficha se ajusta solo al ancho sin partir palabras. La linterna oscurece toda la página salvo el haz y el teléfono. Hacer clic en una fila del índice abre esa foto en el teléfono.
- **Decisión F7:** las animaciones "desde → hasta" fijan su estado inicial al instante (`src/ui/anim.js`) para que un navegador lento no deshaga el estado final.

- **Cambio (2026-12-01):** a petición de Leo se quitaron la ficha de la izquierda y el índice + «Ahora suena» de la derecha. En escritorio queda solo el teléfono en el centro y la cabecera (título «Vault» y botón «Centro de control»). También se quitaron el pie de estado (fecha, estado, coordenadas), los textos «Unidad de memoria 01 / 2008 — 2026» y el botón exterior «Sonido» (sustituye a CA10.1): el sonido se controla desde el teléfono (Ajustes › Sonidos, Centro de control, interruptor de silencio y botones de volumen). Se mantienen el cursor, la inclinación y la linterna.

### R12 — Móvil real
- Ancho < 768 px o dispositivo táctil: sin marco, la pantalla del teléfono ocupa el viewport (`100dvh`), el catálogo exterior se oculta o pasa a una sección inferior simple.
- **CA12.1** Usable con una mano; sin scroll horizontal; zonas táctiles ≥ 44 px.

- **Decisión F6:** el interruptor de silencio del marco activa/desactiva los sonidos (con su recuadro «Timbre/Silencio»), igual que Ajustes, el Centro de control y el botón exterior «Sonido».

## 4. Requisitos no funcionales

- **Rendimiento:** Lighthouse Performance ≥ 85 en móvil; JS propio < 150 KB gzip (GSAP aparte). Imágenes en webp, miniaturas generadas.
- **Accesibilidad:** navegación completa con teclado, foco visible, roles ARIA en diálogos, textos alternativos desde `photos.js`, contraste AA en textos del catálogo.
- **Navegadores:** Chrome, Edge, Firefox, Safari (últimas 2 versiones), iOS Safari y Chrome Android.
- **Sin backend, sin rastreo**, sin cookies.
- **Idioma:** español.

### Resultado F8 (medido)

- **Lighthouse móvil** (build de producción): Rendimiento 93 · Accesibilidad 100 · Buenas prácticas 100 · SEO 100. LCP 3,0 s: casi todo es la intro de arranque (intencionada).
- **JS:** 61 KB gzip en total, GSAP incluido (límite: 150 KB sin GSAP).
- **axe-core** (WCAG 2.2 AA) en bloqueo, código, inicio, centro de control y todas las apps con sus subpantallas: sin violaciones reales.
- **Decisión F8:** los grises, el azul y el rosa de la época se oscurecieron lo justo para contraste AA sobre blanco (`--ios-gray-text`, `--ios-blue-text`, acento de Música); en fondos oscuros se mantienen los originales.
- **Decisión F8:** el inicio calcula cuántas filas de iconos caben (de 4 a 7) según la altura real; los iconos usan miniaturas de 132 px. Zonas seguras (muesca) respetadas en móvil. Icono propio, manifiesto web y meta etiquetas para «Añadir a pantalla de inicio».
- **Publicación:** `netlify.toml` y `vercel.json` listos (build, carpeta `dist`, caché de recursos). Instrucciones en `README.md`.

## 5. Arquitectura

```
galeria_imagenes/
├─ index.html
├─ package.json / vite.config.js
├─ public/
│  ├─ images/        fotos (las 24 actuales se mueven aquí)
│  ├─ thumbs/        miniaturas generadas
│  ├─ music/         canciones
│  ├─ voice/         notas de voz
│  ├─ videos/        video1.mp4 …
│  ├─ covers/        portadas de álbum
│  ├─ wallpapers/    fondos de pantalla
│  └─ sfx/           sonidos de UI
└─ src/
   ├─ main.js        arranque
   ├─ state.js       estado global + eventos (store simple pub/sub)
   ├─ data/
   │  ├─ photos.js   fotos y álbumes  ← Leo edita
   │  └─ media.js    canciones, playlists, videos, notas de voz, código secreto  ← Leo edita
   ├─ phone/         marco, barra de estado, bloqueo, springboard, centro de control
   ├─ apps/          photos/, music/, videos/, voice/, settings/, hidden/
   ├─ audio/         motor global (HTMLAudio + Web Audio Analyser + Media Session), sfx
   ├─ catalog/       catálogo exterior, cursor, linterna
   ├─ intro/         secuencia de arranque (GSAP timeline)
   └─ styles/        tokens.css, phone.css, apps/*.css, catalog.css
```

**Flujo de estado:** las apps y el catálogo no se hablan entre sí; publican/escuchan eventos del `state` (`app:open`, `photo:view`, `track:play`, `brightness:change`…). Así el catálogo reacciona sin acoplarse.

### Modelo de datos

```js
// photos.js
{ id: 'p001', file: 'imagen1.webp', title: 'Recuerdo 001', date: '2016-07-14',
  place: '', description: '', album: 'verano', hidden: false }

// media.js
tracks:    [{ id, file, title, artist, album, cover, duration? }]
playlists: [{ id, title, cover, trackIds: [] }]
videos:    [{ id, file, title, poster, date }]
voice:     [{ id, file, title, date }]
secret:    { code: '2310', albumTitle: 'Oculto' }
```

## 6. Fuera de alcance (v2)

- Subida de archivos por visitantes / panel de administración.
- Notificaciones simuladas (descartadas por ahora; fácil de añadir luego).
- Lectura automática de EXIF / etiquetas ID3.
- Cuentas, comentarios, likes.

## 7. Fases de implementación

| Fase | Entrega | Verificación |
|---|---|---|
| **F0** | Proyecto Vite, migración de assets a `public/`, `photos.js` / `media.js`, audios de prueba | `npm run dev` muestra las 24 fotos |
| **F1** | Marco del teléfono, barra de estado, springboard, apertura/cierre de apps | R2 |
| **F2** | Intro: arranque + bloqueo + desbloqueo | R1 |
| **F3** | App Fotos + visor | R3 |
| **F4** | Motor de audio + app Música + segundo plano | R4, R5 |
| **F5** | Videos + Notas de voz | R6, R7 |
| **F6** | Centro de control + Ajustes + código secreto + sonidos UI | R8, R9, R10 |
| **F7** | Catálogo vivo + cursor + linterna + tilt | R11 |
| **F8** | Móvil real, accesibilidad, rendimiento, config Netlify/Vercel | R12, §4 |

Al final de cada fase: revisión en navegador (escritorio y móvil emulado) y check contra sus CA.

## 8. Preguntas abiertas

1. ¿Nombre final del sitio: "ARTE / Archivo Visual" o otro?
2. ¿Algún color de acento además de negro/blanco/gris (p. ej. el azul de iOS de la época)?
3. ¿Qué código secreto quieres? (de momento uno de ejemplo en `media.js`)
4. ¿Los álbumes de fotos cómo se agrupan (por año, por tema)? Mientras tanto: un solo álbum "Todas".
