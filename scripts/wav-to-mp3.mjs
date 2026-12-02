// Convierte archivos WAV a MP3 (192 kbps) para la web, sin instalar nada en el sistema.
// Uso:  npm run wav2mp3 -- "C:\ruta\cancion.wav" "C:\ruta\otra.wav"
//       (los MP3 se guardan en public/music/ con un nombre seguro para URLs; los WAV no se tocan)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Mp3Encoder } from '@breezystack/lamejs';

const KBPS = 192;
const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'music');
mkdirSync(outDir, { recursive: true });

/** Nombre de archivo seguro: sin acentos, espacios, #, ; ni paréntesis. */
export const slug = (name) => name
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/#/g, 's')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '') || 'pista';

function readWav(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') throw new Error('no es un WAV');
  let i = 12;
  let fmt = null;
  let data = null;
  while (i + 8 <= buf.length) {
    const id = buf.toString('ascii', i, i + 4);
    const size = buf.readUInt32LE(i + 4);
    if (id === 'fmt ') {
      let code = buf.readUInt16LE(i + 8);
      if (code === 0xfffe) code = buf.readUInt16LE(i + 32); // WAVE_FORMAT_EXTENSIBLE
      fmt = { code, channels: buf.readUInt16LE(i + 10), rate: buf.readUInt32LE(i + 12), bits: buf.readUInt16LE(i + 22) };
    }
    if (id === 'data') { data = buf.subarray(i + 8, Math.min(buf.length, i + 8 + size)); break; }
    i += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error('WAV sin datos');
  const bytes = fmt.bits / 8;
  const frames = Math.floor(data.length / (bytes * fmt.channels));
  const left = new Int16Array(frames);
  const right = new Int16Array(frames);
  const read = (off) => {
    if (fmt.code === 3) return Math.max(-1, Math.min(1, bytes === 4 ? data.readFloatLE(off) : data.readDoubleLE(off))) * 32767;
    if (fmt.bits === 16) return data.readInt16LE(off);
    if (fmt.bits === 24) return data.readIntLE(off, 3) >> 8;
    if (fmt.bits === 32) return data.readInt32LE(off) >> 16;
    if (fmt.bits === 8) return (data[off] - 128) << 8;
    throw new Error(`profundidad no soportada: ${fmt.bits} bits`);
  };
  for (let f = 0; f < frames; f++) {
    const base = f * bytes * fmt.channels;
    left[f] = read(base);
    right[f] = fmt.channels > 1 ? read(base + bytes) : left[f];
  }
  return { left, right, rate: fmt.rate, seconds: frames / fmt.rate };
}

function encode({ left, right, rate }) {
  const enc = new Mp3Encoder(2, rate, KBPS);
  const chunks = [];
  const BLOCK = 1152 * 8;
  for (let i = 0; i < left.length; i += BLOCK) {
    const out = enc.encodeBuffer(left.subarray(i, i + BLOCK), right.subarray(i, i + BLOCK));
    if (out.length) chunks.push(Buffer.from(out));
  }
  const end = enc.flush();
  if (end.length) chunks.push(Buffer.from(end));
  return Buffer.concat(chunks);
}

const inputs = process.argv.slice(2);
if (!inputs.length) { console.log('Uso: npm run wav2mp3 -- "ruta/cancion.wav" …'); process.exit(1); }
const used = new Set();
for (const input of inputs) {
  const title = basename(input).replace(/\.wav$/i, '');
  let name = slug(title);
  while (used.has(name)) name += '-2';
  used.add(name);
  const t0 = Date.now();
  try {
    const wav = readWav(readFileSync(input));
    const mp3 = encode(wav);
    writeFileSync(join(outDir, `${name}.mp3`), mp3);
    console.log(`OK|${name}.mp3|${title}|${wav.seconds.toFixed(1)}|${(mp3.length / 1048576).toFixed(1)}MB|${((Date.now() - t0) / 1000).toFixed(1)}s`);
  } catch (e) {
    console.log(`ERROR|${title}|${e.message}`);
  }
}
