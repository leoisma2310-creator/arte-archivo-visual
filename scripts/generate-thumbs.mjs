// Genera miniaturas cuadradas (public/thumbs) y un archivo con las dimensiones de cada foto
// (src/data/photo-meta.json) para que el visor no salte de tamaño al cargar.
// Uso: npm run gen:thumbs   (se ejecuta solo antes de `npm run dev` y `npm run build`)
import { readdirSync, writeFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const imagesDir = join(root, 'public', 'images');
const thumbsDir = join(root, 'public', 'thumbs');
const metaFile = join(root, 'src', 'data', 'photo-meta.json');
const SIZE = 240;      // grilla de Fotos e índice
const ICON = 132;      // iconos del inicio (60 pt a 2x)

mkdirSync(join(thumbsDir, 'sm'), { recursive: true });
const files = readdirSync(imagesDir).filter((f) => /\.(webp|jpe?g|png|avif)$/i.test(f));
const meta = {};
let made = 0;

for (const file of files) {
  const src = join(imagesDir, file);
  const out = join(thumbsDir, `${parse(file).name}.webp`);
  const { width, height } = await sharp(src).rotate().metadata().then((m) =>
    (m.orientation ?? 1) >= 5 ? { width: m.height, height: m.width } : m);
  meta[file] = { w: width, h: height, thumb: `${parse(file).name}.webp` };
  const outSm = join(thumbsDir, 'sm', `${parse(file).name}.webp`);
  if (!existsSync(out) || statSync(out).mtimeMs < statSync(src).mtimeMs) {
    await sharp(src).rotate().resize(SIZE, SIZE, { fit: 'cover' }).webp({ quality: 72 }).toFile(out);
    made++;
  }
  if (!existsSync(outSm) || statSync(outSm).mtimeMs < statSync(src).mtimeMs) {
    await sharp(src).rotate().resize(ICON, ICON, { fit: 'cover' }).webp({ quality: 70 }).toFile(outSm);
  }
}

writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n');
console.log(`Miniaturas: ${made} nuevas, ${files.length} en total → public/thumbs`);
