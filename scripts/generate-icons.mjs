// Genera el icono de la web (favicon, icono de "Añadir a inicio" y manifiesto).
// Uso: node scripts/generate-icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
mkdirSync(out, { recursive: true });

const svg = (pad = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#0a0a0a"/>
<g transform="translate(${pad} ${pad}) scale(${(512 - pad * 2) / 512})">
<text x="256" y="300" text-anchor="middle" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700" font-size="124" letter-spacing="-7" fill="#f2f0eb">VAULT</text>
<circle cx="455" cy="214" r="12" fill="#ff2d55"/>
<rect x="106" y="338" width="300" height="3" fill="#f2f0eb" opacity=".35"/>
</g></svg>`;

writeFileSync(join(out, 'favicon.svg'), svg());
for (const [name, size, pad] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['icon-maskable-512.png', 512, 70], ['apple-touch-icon.png', 180, 20]]) {
  await sharp(Buffer.from(svg(pad))).resize(size, size).png().toFile(join(out, name));
}
console.log('Iconos generados en /public/icons');
