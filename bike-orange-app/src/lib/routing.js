// RF-02 Generación de rutas personalizadas, RF-03 navegación, RF-06 descubrimiento.
import { LEVELS, BIKE_LANES } from '../data/mockData';
import { streetKm, distanceMeters, bearing, cardinal, interpolate } from './geo';

export const STOP_MINUTES = 15; // tiempo de visita por punto de interés

export function levelSpeed(levelId) {
  return (LEVELS.find((l) => l.id === levelId) || LEVELS[0]).speedKmh;
}

const DIFF_ORDER = ['Baja', 'Media', 'Alta'];

export function difficultyFor(km) {
  if (km <= 4) return 'Baja';
  if (km <= 8) return 'Media';
  return 'Alta';
}

const MAX_DIFF_BY_LEVEL = { principiante: 'Media', intermedio: 'Alta', avanzado: 'Alta' };

export function pathKm(points) {
  let km = 0;
  for (let i = 1; i < points.length; i++) km += streetKm(points[i - 1], points[i]);
  return km;
}

// Calcula métricas de una ruta a partir del punto de partida elegido por el usuario.
export function routeMetrics(route, { pois, start, level }) {
  const routePois = route.poiIds.map((id) => pois.find((p) => p.id === id)).filter(Boolean);
  const points = [start, ...routePois];
  const km = pathKm(points);
  const rideMin = (km / levelSpeed(level)) * 60;
  const minutes = Math.round(rideMin + routePois.length * STOP_MINUTES);
  return { km: Math.round(km * 10) / 10, minutes, difficulty: difficultyFor(km), pois: routePois };
}

/**
 * Genera y ordena rutas sugeridas para un usuario.
 * @param {object} params { profile, minutes, start, routes, pois, visited }
 * @returns lista de rutas con métricas y puntaje; incluye una "Ruta a tu medida" generada.
 */
export function suggestRoutes({ profile, minutes, start, routes, pois, visited = [] }) {
  const { interests = [], level = 'principiante', type } = profile;
  const maxDiff = DIFF_ORDER.indexOf(MAX_DIFF_BY_LEVEL[level] || 'Media');

  const catalog = routes.map((route) => {
    const m = routeMetrics(route, { pois, start, level });
    const matches = m.pois.filter((p) => interests.includes(p.category)).length;
    const unseen = m.pois.filter((p) => !visited.includes(p.id)).length;
    let score = matches * 10 + (type === 'ciudadano' ? unseen * 4 + m.pois.filter((p) => p.hidden).length * 5 : 0);
    if (type === 'turista') score += m.pois.filter((p) => !p.hidden).length * 3;
    const fitsTime = m.minutes <= minutes;
    const fitsLevel = DIFF_ORDER.indexOf(m.difficulty) <= maxDiff;
    return { ...route, ...m, score, matches, fitsTime, fitsLevel, generated: false };
  });

  const suitable = catalog
    .filter((r) => r.fitsTime && r.fitsLevel)
    .sort((a, b) => b.score - a.score || a.minutes - b.minutes);

  const custom = buildCustomRoute({ profile, minutes, start, pois, visited });
  return custom ? [custom, ...suitable] : suitable;
}

// Ruta generada a medida: vecino más cercano entre los lugares que coinciden con los intereses,
// respetando el tiempo disponible.
export function buildCustomRoute({ profile, minutes, start, pois, visited = [] }) {
  const { interests = [], level = 'principiante', type } = profile;
  const speed = levelSpeed(level);
  let candidates = pois.filter((p) => interests.includes(p.category));
  if (type === 'ciudadano') candidates = candidates.filter((p) => !visited.includes(p.id));
  if (type === 'turista') candidates = candidates.filter((p) => !p.hidden);
  const chosen = [];
  let current = start;
  let total = 0;
  let km = 0;
  const pool = [...candidates];
  while (pool.length) {
    pool.sort((a, b) => distanceMeters(current, a) - distanceMeters(current, b));
    const next = pool[0];
    const legKm = streetKm(current, next);
    const legMin = (legKm / speed) * 60 + STOP_MINUTES;
    if (total + legMin > minutes) break;
    chosen.push(next);
    total += legMin;
    km += legKm;
    current = next;
    pool.shift();
  }
  if (chosen.length < 2) return null;
  const roundedKm = Math.round(km * 10) / 10;
  return {
    id: 'rt-custom',
    name: 'Ruta a tu medida',
    operatorId: 'op-bo',
    description: 'Generada según tus intereses, tu tiempo disponible y tu punto de partida.',
    poiIds: chosen.map((p) => p.id),
    pois: chosen,
    km: roundedKm,
    minutes: Math.round(total),
    difficulty: difficultyFor(roundedKm),
    generated: true,
    fitsTime: true,
    fitsLevel: true,
    score: Infinity,
    price: 0,
  };
}

// RF-06: recomendaciones de lugares no visitados, priorizando los "ocultos".
export function discoverPlaces({ pois, visited = [], interests = [] }, limit = 4) {
  return pois
    .filter((p) => !visited.includes(p.id))
    .map((p) => ({ ...p, score: (p.hidden ? 10 : 0) + (interests.includes(p.category) ? 5 : 0) }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function discoverRoutes({ routes, visited = [] }) {
  return routes.filter((r) => r.poiIds.every((id) => !visited.includes(id)));
}

// RF-03: navegación. Construye una ruta densa (puntos intermedios) con instrucciones por tramo.
export const SAMPLE_METERS = 60;
export const NEAR_METERS = 150;

export function buildNavigation(start, routePois, lang = 'es') {
  const waypoints = [{ ...start, name: start.name || 'Inicio' }, ...routePois];
  const legs = [];
  const track = [];
  for (let i = 1; i < waypoints.length; i++) {
    const a = waypoints[i - 1];
    const b = waypoints[i];
    const via = BIKE_LANES[(i - 1) % BIKE_LANES.length];
    const dir = cardinal(bearing(a, b), lang);
    const meters = distanceMeters(a, b) * 1.3;
    const here = meters < 50;
    legs.push({
      index: i - 1,
      to: b,
      via,
      meters: Math.round(meters),
      instruction: here
        ? (lang === 'en' ? `You are at ${b.name}: start your ride here` : `Estás en ${b.name}: comienza aquí tu recorrido`)
        : lang === 'en'
        ? `Head ${dir} on ${via} towards ${b.name} (${(meters / 1000).toFixed(1)} km)`
        : `Avanza hacia el ${dir} por ${via} en dirección a ${b.name} (${(meters / 1000).toFixed(1)} km)`,
    });
    // un tramo de menos de 50 m (el usuario ya está en el lugar) aporta un solo punto a la traza
    const steps = here ? 1 : Math.max(2, Math.ceil(distanceMeters(a, b) / SAMPLE_METERS));
    for (let s = i === 1 && !here ? 0 : 1; s <= steps; s++) track.push({ ...interpolate(a, b, s / steps), leg: i - 1 });
  }
  return { legs, track };
}

// Devuelve el punto de interés cercano (a menos de NEAR_METERS) a una posición.
export function nearbyPoi(position, routePois, alreadyNotified = []) {
  return routePois.find((p) => !alreadyNotified.includes(p.id) && distanceMeters(position, p) <= NEAR_METERS) || null;
}
