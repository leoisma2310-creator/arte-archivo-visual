/**
 * Iconos propios en estilo skeuomórfico de mediados de los 2000/2010: volumen, cromo, texturas
 * y el brillo curvo ("gloss") de la época, con guiños Y2K. viewBox 60×60; la máscara la pone el CSS.
 * Cada icono usa ids con prefijo propio para que sus degradados no choquen entre sí.
 */

// Brillo curvo superior + bisel interior, común a todos los iconos
const finish = (id, strength = 0.55) => `
  <path d="M0 0H60V25Q30 37 0 25Z" fill="url(#${id}-gloss)"/>
  <rect x=".8" y=".8" width="58.4" height="58.4" rx="13" fill="none" stroke="url(#${id}-bevel)" stroke-width="1.6"/>`;
const finishDefs = (id, strength = 0.55) => `
  <linearGradient id="${id}-gloss" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="${strength}"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/>
  </linearGradient>
  <linearGradient id="${id}-bevel" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".35"/>
  </linearGradient>
  <filter id="${id}-drop" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.4" flood-color="#000" flood-opacity=".55"/></filter>`;

const icon = (id, defs, body, strength) => `<svg viewBox="0 0 60 60" aria-hidden="true"><defs>${finishDefs(id, strength)}${defs}</defs>${body}${finish(id, strength)}</svg>`;

export const icons = {
  // Fotos: polaroids sobre cielo turquesa
  photos: icon('ic-ph', `
    <linearGradient id="ic-ph-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd3ff"/><stop offset="1" stop-color="#0c56b8"/></linearGradient>
    <linearGradient id="ic-ph-pic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff5e62"/><stop offset="1" stop-color="#6a2c91"/></linearGradient>`, `
    <rect width="60" height="60" fill="url(#ic-ph-bg)"/>
    <g filter="url(#ic-ph-drop)">
      <g transform="rotate(-14 30 31)"><rect x="15" y="13" width="27" height="32" rx="1.2" fill="#f4f1e8"/><rect x="18" y="16" width="21" height="20" fill="#2b2f3a"/></g>
      <g transform="rotate(9 30 31)"><rect x="17" y="14" width="27" height="32" rx="1.2" fill="#fffdf6"/>
        <rect x="20" y="17" width="21" height="20" fill="url(#ic-ph-pic)"/><circle cx="34" cy="24" r="3.4" fill="#ffe7a0"/>
        <path d="M20 37v-6l5-4 4 3 5-5 7 6v6z" fill="#1d1230"/></g>
    </g>`),

  // Música: vinilo negro con etiqueta Y2K y eje cromado
  music: icon('ic-mu', `
    <linearGradient id="ic-mu-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a52"/><stop offset="1" stop-color="#08080a"/></linearGradient>
    <radialGradient id="ic-mu-rec" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2d2d33"/><stop offset=".85" stop-color="#0d0d10"/><stop offset="1" stop-color="#000"/></radialGradient>
    <linearGradient id="ic-mu-lab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6ec7"/><stop offset="1" stop-color="#ff9f1c"/></linearGradient>
    <linearGradient id="ic-mu-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#9aa0a8"/><stop offset="1" stop-color="#e8ebee"/></linearGradient>`, `
    <rect width="60" height="60" fill="url(#ic-mu-bg)"/>
    <g filter="url(#ic-mu-drop)"><circle cx="30" cy="31" r="23" fill="url(#ic-mu-rec)"/></g>
    <g fill="none" stroke="#fff" stroke-opacity=".07"><circle cx="30" cy="31" r="20"/><circle cx="30" cy="31" r="17"/><circle cx="30" cy="31" r="14"/><circle cx="30" cy="31" r="11.5"/></g>
    <path d="M30 31 13 18a23 23 0 0 1 9-6z" fill="#fff" opacity=".13"/><path d="M30 31 47 44a23 23 0 0 1-9 6z" fill="#fff" opacity=".08"/>
    <circle cx="30" cy="31" r="8.5" fill="url(#ic-mu-lab)"/><circle cx="30" cy="31" r="2.6" fill="url(#ic-mu-chrome)" stroke="#333" stroke-width=".5"/>`),

  // Videos: claqueta de cine
  videos: icon('ic-vi', `
    <linearGradient id="ic-vi-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7bd6"/><stop offset="1" stop-color="#14204a"/></linearGradient>
    <linearGradient id="ic-vi-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a40"/><stop offset="1" stop-color="#0e0e10"/></linearGradient>`, `
    <rect width="60" height="60" fill="url(#ic-vi-bg)"/>
    <g filter="url(#ic-vi-drop)">
      <rect x="11" y="25" width="38" height="24" rx="2.5" fill="url(#ic-vi-body)"/>
      <g transform="rotate(-14 11 23)"><rect x="11" y="16" width="38" height="8" rx="1.5" fill="#f2f2f2"/>
        <g fill="#111">${[0, 1, 2, 3].map((i) => `<path d="M${14 + i * 9} 16h5l-4 8h-5z"/>`).join('')}</g></g>
      <rect x="11" y="25" width="38" height="5" fill="#f2f2f2"/><g fill="#111">${[0, 1, 2, 3].map((i) => `<path d="M${13 + i * 9} 25h5l-3 5h-5z"/>`).join('')}</g>
      <path d="M26 34v10l8.5-5z" fill="#fff" opacity=".9"/>
    </g>`),

  // Ajustes: engranajes de cromo
  settings: icon('ic-se', `
    <linearGradient id="ic-se-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e7eb"/><stop offset="1" stop-color="#7d848e"/></linearGradient>
    <linearGradient id="ic-se-gear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f7f8"/><stop offset=".45" stop-color="#8d939b"/><stop offset=".55" stop-color="#6c727a"/><stop offset="1" stop-color="#d5d9dd"/></linearGradient>`, `
    <rect width="60" height="60" fill="url(#ic-se-bg)"/>
    <g filter="url(#ic-se-drop)">
      <circle cx="27" cy="31" r="15" fill="none" stroke="url(#ic-se-gear)" stroke-width="7" stroke-dasharray="4.4 3.4"/>
      <circle cx="27" cy="31" r="12.5" fill="url(#ic-se-gear)" stroke="#5c6168" stroke-width=".8"/>
      <circle cx="27" cy="31" r="4.6" fill="#4a4f56"/><circle cx="27" cy="31" r="2.2" fill="#c9cdd2"/>
      <circle cx="45" cy="15" r="6.5" fill="none" stroke="url(#ic-se-gear)" stroke-width="4" stroke-dasharray="2.6 2"/>
      <circle cx="45" cy="15" r="5.3" fill="url(#ic-se-gear)" stroke="#5c6168" stroke-width=".6"/><circle cx="45" cy="15" r="1.8" fill="#4a4f56"/>
    </g>`, 0.45),

  // Notas de voz: micrófono cromado de estudio
  voice: icon('ic-vo', `
    <linearGradient id="ic-vo-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6f6a"/><stop offset="1" stop-color="#061615"/></linearGradient>
    <linearGradient id="ic-vo-chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f868e"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".6" stop-color="#a7adb4"/><stop offset="1" stop-color="#5d636a"/></linearGradient>
    <pattern id="ic-vo-mesh" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".55" fill="#2b2f33" opacity=".6"/></pattern>`, `
    <rect width="60" height="60" fill="url(#ic-vo-bg)"/>
    <g filter="url(#ic-vo-drop)">
      <rect x="22" y="10" width="16" height="26" rx="8" fill="url(#ic-vo-chrome)"/><rect x="22" y="10" width="16" height="26" rx="8" fill="url(#ic-vo-mesh)"/>
      <rect x="21" y="22" width="18" height="3" fill="#3c4146"/>
      <path d="M16 27a14 14 0 0 0 28 0" fill="none" stroke="url(#ic-vo-chrome)" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="28.6" y="41" width="2.8" height="7" fill="url(#ic-vo-chrome)"/><rect x="21" y="47" width="18" height="3.4" rx="1.7" fill="url(#ic-vo-chrome)"/>
      <circle cx="46" cy="12" r="3" fill="#ff3b30"/>
    </g>`),

  // Lomo: lente de cámara con reflejos iridiscentes (Y2K)
  lomo: icon('ic-lo', `
    <linearGradient id="ic-lo-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8ad8"/><stop offset=".5" stop-color="#9d8cff"/><stop offset="1" stop-color="#5ff0c8"/></linearGradient>
    <radialGradient id="ic-lo-glass" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#5a4fd1"/><stop offset=".45" stop-color="#1a1440"/><stop offset=".8" stop-color="#05040c"/></radialGradient>
    <linearGradient id="ic-lo-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ecef"/><stop offset=".5" stop-color="#4b5058"/><stop offset="1" stop-color="#c4c9cf"/></linearGradient>
    <linearGradient id="ic-lo-rainbow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff4d6d"/><stop offset=".33" stop-color="#ffd23f"/><stop offset=".66" stop-color="#3bceac"/><stop offset="1" stop-color="#7b5cff"/></linearGradient>`, `
    <rect width="60" height="60" fill="url(#ic-lo-bg)"/>
    <g filter="url(#ic-lo-drop)">
      <circle cx="30" cy="31" r="20" fill="#16161a"/><circle cx="30" cy="31" r="18.5" fill="none" stroke="url(#ic-lo-ring)" stroke-width="3"/>
      <circle cx="30" cy="31" r="14.5" fill="none" stroke="url(#ic-lo-rainbow)" stroke-width="1.2" opacity=".85"/>
      <circle cx="30" cy="31" r="12.5" fill="url(#ic-lo-glass)"/>
      <ellipse cx="25" cy="25" rx="5.5" ry="3.4" fill="#fff" opacity=".55" transform="rotate(-35 25 25)"/>
      <circle cx="35.5" cy="36.5" r="2" fill="#9af7ff" opacity=".6"/><circle cx="31" cy="31" r="3.2" fill="#000" opacity=".55"/>
    </g>`, 0.4),

  // Notas: libreta amarilla con cuero cosido
  notes: icon('ic-no', `
    <linearGradient id="ic-no-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6b3"/><stop offset="1" stop-color="#f3d65b"/></linearGradient>
    <linearGradient id="ic-no-leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5b34"/><stop offset="1" stop-color="#5a2f17"/></linearGradient>`, `
    <rect width="60" height="60" fill="url(#ic-no-paper)"/>
    <g stroke="#7fb2d8" stroke-width=".9" opacity=".8">${[26, 32, 38, 44, 50, 56].map((y) => `<line x1="0" y1="${y}" x2="60" y2="${y}"/>`).join('')}</g>
    <line x1="12" y1="18" x2="12" y2="60" stroke="#e0605a" stroke-width="1"/>
    <path d="M17 30c4-3 7 2 11-1s5-2 8 0M17 36c3-2 6 1 10-1" fill="none" stroke="#2a3a8c" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>
    <rect width="60" height="18" fill="url(#ic-no-leather)"/>
    <line x1="2" y1="14" x2="58" y2="14" stroke="#f1c99a" stroke-width=".9" stroke-dasharray="2.2 1.6"/>
    <rect y="17" width="60" height="2" fill="#000" opacity=".25"/>`, 0.5),

  // Reloj: esfera blanca con bisel de cromo
  clock: icon('ic-cl', `
    <linearGradient id="ic-cl-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3b40"/><stop offset="1" stop-color="#050506"/></linearGradient>
    <linearGradient id="ic-cl-bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#8c939b"/><stop offset="1" stop-color="#e2e5e8"/></linearGradient>
    <radialGradient id="ic-cl-face" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9dde2"/></radialGradient>`, `
    <rect width="60" height="60" fill="url(#ic-cl-bg)"/>
    <g filter="url(#ic-cl-drop)">
      <circle cx="30" cy="30.5" r="22" fill="url(#ic-cl-bezel)"/><circle cx="30" cy="30.5" r="19" fill="url(#ic-cl-face)"/>
      <g stroke="#222" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<line x1="30" y1="${i % 3 ? 13.5 : 12.5}" x2="30" y2="${i % 3 ? 15.5 : 17}" stroke-width="${i % 3 ? 1 : 1.8}" transform="rotate(${i * 30} 30 30.5)"/>`).join('')}</g>
      <line x1="30" y1="30.5" x2="30" y2="19" stroke="#111" stroke-width="2.4" stroke-linecap="round" transform="rotate(305 30 30.5)"/>
      <line x1="30" y1="30.5" x2="30" y2="15" stroke="#111" stroke-width="1.8" stroke-linecap="round" transform="rotate(60 30 30.5)"/>
      <line x1="30" y1="34" x2="30" y2="14" stroke="#e8302a" stroke-width=".9" transform="rotate(160 30 30.5)"/>
      <circle cx="30" cy="30.5" r="1.8" fill="#e8302a"/>
    </g>`, 0.4),

  // Calculadora: teclas brillantes grises y naranja
  calculator: icon('ic-ca', `
    <linearGradient id="ic-ca-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5f66"/><stop offset="1" stop-color="#16181b"/></linearGradient>
    <linearGradient id="ic-ca-key" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ba1a8"/><stop offset="1" stop-color="#4e535a"/></linearGradient>
    <linearGradient id="ic-ca-or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#e2620c"/></linearGradient>
    <linearGradient id="ic-ca-lcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9e6c8"/><stop offset="1" stop-color="#a9bb92"/></linearGradient>`, `
    <rect width="60" height="60" fill="url(#ic-ca-bg)"/>
    <g filter="url(#ic-ca-drop)">
      <rect x="10" y="9" width="40" height="11" rx="2" fill="url(#ic-ca-lcd)"/>
      <text x="47" y="18" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="8" font-weight="700" fill="#2b3320">2016</text>
      ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${10 + c * 10.5}" y="${23.5 + r * 9.5}" width="8.5" height="7.5" rx="1.8" fill="url(#ic-ca-key)"/>`).join('')).join('')}
      <rect x="41.5" y="23.5" width="8.5" height="26.5" rx="1.8" fill="url(#ic-ca-or)"/>
      <path d="M43.5 33h4.5M43.5 37h4.5" stroke="#fff" stroke-width="1.4"/>
    </g>`, 0.45),

  // Oculto: candado cromado sobre rojo profundo
  hidden: icon('ic-hd', `
    <linearGradient id="ic-hd-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3141f"/><stop offset="1" stop-color="#1a0204"/></linearGradient>
    <linearGradient id="ic-hd-chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f868e"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".65" stop-color="#a7adb4"/><stop offset="1" stop-color="#5d636a"/></linearGradient>
    <linearGradient id="ic-hd-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f5f6"/><stop offset=".5" stop-color="#a0a6ad"/><stop offset="1" stop-color="#6c727a"/></linearGradient>`, `
    <rect width="60" height="60" fill="url(#ic-hd-bg)"/>
    <g filter="url(#ic-hd-drop)">
      <path d="M21 28v-6a9 9 0 0 1 18 0v6" fill="none" stroke="url(#ic-hd-chrome)" stroke-width="4"/>
      <rect x="16" y="27" width="28" height="22" rx="3.5" fill="url(#ic-hd-body)"/>
      <circle cx="30" cy="36" r="3" fill="#1a1a1d"/><path d="M28.6 37.5h2.8l.8 6h-4.4z" fill="#1a1a1d"/>
    </g>`, 0.45)
};
