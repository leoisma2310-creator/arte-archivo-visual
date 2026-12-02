// Genera audios, sonidos de UI y portadas de prueba (sintetizados, libres de derechos).
// Uso: npm run gen:audio
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const SR = 22050;

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(s * 32767), i * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const save = (dir, name, buf) => { mkdirSync(join(root, dir), { recursive: true }); writeFileSync(join(root, dir, name), buf); };
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function song({ bpm, seconds, root: r, prog, scale, wave, seedVal }) {
  seed = seedVal;
  const out = new Float32Array(SR * seconds);
  const beat = 60 / bpm;
  const bar = beat * 4;
  const osc = (f, t) => {
    const p = (f * t) % 1;
    if (wave === 'square') return p < 0.5 ? 0.6 : -0.6;
    if (wave === 'tri') return 1 - 4 * Math.abs(p - 0.5);
    return Math.sin(2 * Math.PI * p);
  };
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const barIdx = Math.floor(t / bar);
    const chordRoot = r + prog[barIdx % prog.length];
    // pad
    let s = 0;
    for (const iv of [0, 3 + (scale === 'major' ? 1 : 0), 7]) s += Math.sin(2 * Math.PI * midi(chordRoot + iv) * t) * 0.07;
    // bass
    const bt = t % beat;
    s += Math.sin(2 * Math.PI * midi(chordRoot - 12) * t) * 0.18 * Math.exp(-bt * 3);
    // arp
    const step = Math.floor(t / (beat / 2));
    const arpNotes = [0, 7, 12, 3 + (scale === 'major' ? 1 : 0), 7, 15];
    const at = t % (beat / 2);
    s += osc(midi(chordRoot + 12 + arpNotes[step % arpNotes.length]), t) * 0.08 * Math.exp(-at * 8);
    // kick
    if (barIdx > 0) {
      const kt = t % beat;
      s += Math.sin(2 * Math.PI * (50 + 90 * Math.exp(-kt * 30)) * kt) * 0.35 * Math.exp(-kt * 9);
      // hat
      const ht = (t + beat / 2) % beat;
      s += rand() * 0.05 * Math.exp(-ht * 60);
    }
    // fade in/out
    const env = Math.min(1, t / 1.5, (seconds - t) / 2.5);
    out[i] = s * env;
  }
  return out;
}

function voiceNote(seconds, seedVal) {
  seed = seedVal;
  const out = new Float32Array(SR * seconds);
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const syll = 0.5 + 0.5 * Math.sin(2 * Math.PI * 3.3 * t + Math.sin(t * 1.7) * 2);
    const gate = Math.sin(2 * Math.PI * 0.4 * t) > -0.6 ? 1 : 0.1;
    const f0 = 140 + 30 * Math.sin(t * 2.1);
    const voiced = Math.sin(2 * Math.PI * f0 * t) * 0.5 + Math.sin(2 * Math.PI * f0 * 2.6 * t) * 0.2;
    lp += (rand() - lp) * 0.1;
    out[i] = (voiced * syll * gate * 0.35 + lp * 0.03) * Math.min(1, t * 4, (seconds - t) * 4);
  }
  return out;
}

function sfx(fn, seconds) {
  const out = new Float32Array(Math.round(SR * seconds));
  for (let i = 0; i < out.length; i++) out[i] = fn(i / SR);
  return out;
}

// Canciones
const songs = [
  { bpm: 92, seconds: 32, root: 57, prog: [0, -4, 3, -2], scale: 'minor', wave: 'tri', seedVal: 11 },
  { bpm: 120, seconds: 30, root: 60, prog: [0, 5, -3, 7], scale: 'major', wave: 'square', seedVal: 22 },
  { bpm: 76, seconds: 34, root: 52, prog: [0, 3, 5, 3], scale: 'minor', wave: 'sine', seedVal: 33 },
  { bpm: 104, seconds: 30, root: 62, prog: [0, -5, -3, -7], scale: 'major', wave: 'tri', seedVal: 44 },
  { bpm: 84, seconds: 32, root: 55, prog: [0, -2, -4, -5], scale: 'minor', wave: 'square', seedVal: 55 }
];
songs.forEach((cfg, i) => save('music', `prueba-0${i + 1}.wav`, wav(song(cfg))));

// Notas de voz
save('voice', 'nota-01.wav', wav(voiceNote(9, 3)));
save('voice', 'nota-02.wav', wav(voiceNote(14, 9)));

// Sonidos de UI
seed = 99;
save('sfx', 'lock.wav', wav(sfx((t) => (Math.sin(2 * Math.PI * 1800 * t) * 0.5 + rand() * 0.4) * Math.exp(-t * 90), 0.08)));
save('sfx', 'unlock.wav', wav(sfx((t) => Math.sin(2 * Math.PI * (900 + 900 * t * 10) * t) * 0.35 * Math.exp(-t * 25), 0.15)));
save('sfx', 'key.wav', wav(sfx((t) => (rand() * 0.5 + Math.sin(2 * Math.PI * 2400 * t) * 0.3) * Math.exp(-t * 160), 0.04)));
save('sfx', 'shutter.wav', wav(sfx((t) => rand() * 0.6 * (Math.exp(-t * 70) + 0.7 * Math.exp(-Math.max(0, t - 0.09) * 60) * (t > 0.09 ? 1 : 0)), 0.22)));
save('sfx', 'open.wav', wav(sfx((t) => Math.sin(2 * Math.PI * 660 * t) * 0.2 * Math.exp(-t * 18), 0.18)));
save('sfx', 'error.wav', wav(sfx((t) => Math.sin(2 * Math.PI * 180 * t) * 0.4 * Math.exp(-t * 6) * (t % 0.12 < 0.08 ? 1 : 0), 0.36)));

// Portadas SVG
const cover = (title, sub, a, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .12 0"/></filter></defs>
<rect width="600" height="600" fill="url(#g)"/><rect width="600" height="600" filter="url(#n)"/>
<text x="40" y="520" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="64" fill="#fff" letter-spacing="-2">${title}</text>
<text x="42" y="560" font-family="Helvetica, Arial, sans-serif" font-size="22" fill="#fff" opacity=".7" letter-spacing="4">${sub}</text>
</svg>`;
save('covers', 'a01.svg', cover('VOLUMEN 01', 'VAULT / 2016', '#1b1b1f', '#5a5f6b'));
save('covers', 'a02.svg', cover('CINTAS', 'LEO / 2016', '#3a1f14', '#c2794d'));
save('covers', 'pl01.svg', cover('NOCHES', 'PLAYLIST', '#0b1530', '#3c5aa6'));
save('covers', 'pl02.svg', cover('TODO', 'PLAYLIST', '#111', '#888'));

console.log('Media de prueba generada en /public');

// Fondos de pantalla abstractos (manchas de color difuminadas, al estilo de la época)
const blobs = (bg, colors) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 1334" preserveAspectRatio="xMidYMid slice">
<defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter>
<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .06 0"/></filter></defs>
<rect width="750" height="1334" fill="${bg}"/>
<g filter="url(#b)">${colors.map(([c, x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}</g>
<rect width="750" height="1334" filter="url(#n)"/></svg>`;
save('wallpapers', 'aurora.svg', blobs('#0b1a2e', [['#2fd1c5', 160, 300, 260], ['#5b4bdb', 600, 620, 300], ['#ff6fa8', 260, 1100, 260]]));
save('wallpapers', 'marea.svg', blobs('#06263b', [['#1e88e5', 600, 220, 280], ['#00c2a8', 150, 760, 300], ['#0d47a1', 560, 1180, 280]]));
save('wallpapers', 'brasa.svg', blobs('#2a0a0a', [['#ff7a18', 180, 260, 260], ['#d7263d', 620, 700, 300], ['#ffb347', 300, 1150, 240]]));
save('wallpapers', 'grafito.svg', blobs('#121214', [['#3a3a40', 200, 300, 280], ['#6b6b75', 600, 800, 260], ['#2a2a30', 300, 1200, 300]]));
console.log('Fondos generados en /public/wallpapers');
