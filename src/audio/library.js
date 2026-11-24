// Biblioteca resuelta a partir de media.js: añade URLs de audio y portada a cada pista.
import { tracks, musicAlbums, playlists, voiceNotes, mediaSrc } from '../data/media.js';

const albumById = Object.fromEntries(musicAlbums.map((a) => [a.id, a]));

export const songs = tracks.map((t) => ({
  ...t,
  kind: 'music',
  src: mediaSrc.track(t),
  albumTitle: albumById[t.album]?.title || '',
  coverUrl: mediaSrc.cover(t.cover || albumById[t.album]?.cover)
}));

const byId = Object.fromEntries(songs.map((s) => [s.id, s]));

export const albums = musicAlbums.map((a) => ({
  ...a,
  coverUrl: mediaSrc.cover(a.cover),
  tracks: songs.filter((s) => s.album === a.id)
}));

export const lists = playlists.map((p) => ({
  ...p,
  coverUrl: mediaSrc.cover(p.cover),
  tracks: p.trackIds.map((id) => byId[id]).filter(Boolean)
}));

export const notes = voiceNotes.map((n) => ({
  ...n,
  kind: 'voice',
  artist: 'Nota de voz',
  albumTitle: '',
  src: mediaSrc.voice(n),
  coverUrl: ''
}));

export const fmtTime = (s) => {
  if (!Number.isFinite(s) || s < 0) return '–:––';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};
