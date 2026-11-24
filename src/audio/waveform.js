// Calcula la forma de onda real de un audio (picos normalizados 0..1), con caché.
const cache = new Map();

export function getPeaks(src, bars = 64) {
  const key = `${src}|${bars}`;
  if (cache.has(key)) return cache.get(key);
  const p = (async () => {
    try {
      const buf = await fetch(src).then((r) => r.arrayBuffer());
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const audio = await new OAC(1, 1, 22050).decodeAudioData(buf);
      const data = audio.getChannelData(0);
      const size = Math.floor(data.length / bars);
      const peaks = [];
      for (let i = 0; i < bars; i++) {
        let max = 0;
        for (let j = i * size; j < (i + 1) * size; j += 8) max = Math.max(max, Math.abs(data[j]));
        peaks.push(max);
      }
      const top = Math.max(...peaks) || 1;
      return { peaks: peaks.map((v) => Math.max(0.06, v / top)), duration: audio.duration };
    } catch {
      return { peaks: Array.from({ length: bars }, () => 0.15), duration: NaN };
    }
  })();
  cache.set(key, p);
  return p;
}
