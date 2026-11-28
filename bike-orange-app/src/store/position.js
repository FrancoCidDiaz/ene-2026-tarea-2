// Posición GPS simulada del usuario (en el prototipo se mueve con la navegación).
import { useSyncExternalStore } from 'react';

export const DEFAULT_POSITION = { lat: -33.4378, lng: -70.6504 }; // Plaza de Armas
let position = DEFAULT_POSITION;
const listeners = new Set();

export function setPosition(p) {
  position = { lat: p.lat, lng: p.lng };
  listeners.forEach((l) => l());
}
export function getPosition() { return position; }
export function resetPosition() { setPosition(DEFAULT_POSITION); }

export function usePosition() {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, getPosition, getPosition);
}
