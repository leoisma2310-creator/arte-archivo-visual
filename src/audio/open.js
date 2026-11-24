import { engine } from './engine.js';
import { emit } from '../state.js';

/**
 * Punto único para "abrir un archivo de audio desde cualquier sitio" (R4.4):
 * reproduce la lista desde `index` y abre la app Música en "Ahora suena".
 */
export function openAudio(list, index = 0) {
  engine.playTrackIn(list, index);
  emit('app:launch', { id: 'music', params: { nowPlaying: true } });
}
