// Iconos de app propios (inspirados en la época, no copias). viewBox 60×60; la máscara redondeada la pone el CSS.
export const icons = {
  photos: `<svg viewBox="0 0 60 60"><defs><linearGradient id="ic-ph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset="1" stop-color="#ff8a3c"/></linearGradient></defs>
    <rect width="60" height="60" fill="url(#ic-ph)"/>
    <g transform="rotate(-12 30 30)"><rect x="15" y="14" width="26" height="30" rx="1.5" fill="#fff" opacity=".55"/></g>
    <g transform="rotate(8 30 30)"><rect x="17" y="15" width="26" height="30" rx="1.5" fill="#fff"/><rect x="20" y="18" width="20" height="18" fill="#2b3a55"/><circle cx="35" cy="23" r="3" fill="#ffd76a"/><path d="M20 36l7-8 5 5 3-3 5 6z" fill="#5fa8d3"/></g></svg>`,

  music: `<svg viewBox="0 0 60 60"><defs><radialGradient id="ic-mu" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2a2a2e"/><stop offset="1" stop-color="#0c0c0e"/></radialGradient></defs>
    <rect width="60" height="60" fill="#121214"/>
    <circle cx="30" cy="30" r="23" fill="url(#ic-mu)"/>
    <g fill="none" stroke="#fff" stroke-opacity=".08"><circle cx="30" cy="30" r="19"/><circle cx="30" cy="30" r="16"/><circle cx="30" cy="30" r="13"/></g>
    <path d="M14 22a18 18 0 0 1 10-9" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <circle cx="30" cy="30" r="8" fill="#ff3b5c"/><circle cx="30" cy="30" r="1.6" fill="#121214"/></svg>`,

  videos: `<svg viewBox="0 0 60 60"><defs><linearGradient id="ic-vi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f4a86"/><stop offset="1" stop-color="#0c1430"/></linearGradient></defs>
    <rect width="60" height="60" fill="url(#ic-vi)"/>
    <rect x="11" y="17" width="38" height="26" rx="4" fill="none" stroke="#fff" stroke-width="2.4"/>
    <g fill="#fff"><rect x="11" y="21" width="3" height="3"/><rect x="11" y="28.5" width="3" height="3"/><rect x="11" y="36" width="3" height="3"/><rect x="46" y="21" width="3" height="3"/><rect x="46" y="28.5" width="3" height="3"/><rect x="46" y="36" width="3" height="3"/></g>
    <path d="M26 24.5v11l9-5.5z" fill="#fff"/></svg>`,

  voice: `<svg viewBox="0 0 60 60"><defs><linearGradient id="ic-vo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f4d4a"/><stop offset="1" stop-color="#0a1f1e"/></linearGradient></defs>
    <rect width="60" height="60" fill="url(#ic-vo)"/>
    <g fill="#fff">${[6, 12, 20, 28, 18, 24, 34, 22, 14, 8].map((h, i) => `<rect x="${12.5 + i * 3.6}" y="${30 - h / 2}" width="2" height="${h}" rx="1"/>`).join('')}</g>
    <rect x="29.2" y="10" width="1.6" height="40" fill="#ff5a4f"/></svg>`,

  settings: `<svg viewBox="0 0 60 60"><defs><linearGradient id="ic-se" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3a8b0"/><stop offset="1" stop-color="#6b7079"/></linearGradient></defs>
    <rect width="60" height="60" fill="url(#ic-se)"/>
    <circle cx="30" cy="30" r="18" fill="none" stroke="#3b3f46" stroke-width="7" stroke-dasharray="4.7 4.7"/>
    <circle cx="30" cy="30" r="14" fill="#d7dade" stroke="#3b3f46" stroke-width="2"/>
    <circle cx="30" cy="30" r="5" fill="#6b7079"/>
    <g stroke="#3b3f46" stroke-width="1.6">${[0, 60, 120].map((a) => `<line x1="30" y1="17" x2="30" y2="43" transform="rotate(${a} 30 30)"/>`).join('')}</g>
    <circle cx="30" cy="30" r="5" fill="#8d929a" stroke="#3b3f46" stroke-width="1.6"/></svg>`
};
