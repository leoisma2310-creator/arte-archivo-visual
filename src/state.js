// Estado global mínimo con pub/sub. Apps y catálogo se comunican solo por aquí.
const listeners = new Map();
const state = {};

export function on(event, fn) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(fn);
  return () => listeners.get(event).delete(fn);
}

export function emit(event, payload) {
  listeners.get(event)?.forEach((fn) => fn(payload));
  listeners.get('*')?.forEach((fn) => fn(event, payload));
}

export function get(key) { return state[key]; }

export function set(key, value) {
  if (state[key] === value) return;
  state[key] = value;
  emit(`${key}:change`, value);
}
