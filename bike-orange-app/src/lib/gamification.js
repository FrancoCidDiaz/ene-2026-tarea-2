// RF-07 Gamificación: puntos, insignias, desafíos, km y CO2 evitado.
import { CHALLENGES } from '../data/mockData';

export const POINTS_PER_CHECKIN = 10;
export const POINTS_PER_KM = 2;
// Emisión promedio de un automóvil particular: ~0,12 kg de CO2 por km.
export const CO2_KG_PER_KM = 0.12;

export function co2Saved(km) {
  return Math.round(km * CO2_KG_PER_KM * 100) / 100;
}

export function challengeProgress(user, pois) {
  const checkedIds = [...new Set((user.checkins || []).map((c) => c.poiId))];
  const checked = checkedIds.map((id) => pois.find((p) => p.id === id)).filter(Boolean);
  const progress = {
    'ch-first': { current: (user.completedRoutes || []).length, target: 1 },
    'ch-3checkins': { current: checked.length, target: 3 },
    'ch-hidden': { current: checked.filter((p) => p.hidden).length, target: 2 },
    'ch-nature': { current: checked.filter((p) => p.category === 'naturaleza').length, target: 2 },
    'ch-20km': { current: Math.floor(user.km || 0), target: 20 },
  };
  return CHALLENGES.map((c) => {
    const p = progress[c.id];
    return { ...c, current: Math.min(p.current, p.target), target: p.target, done: p.current >= p.target };
  });
}

export function computeStats(user, pois) {
  const challenges = challengeProgress(user, pois);
  const uniqueCheckins = new Set((user.checkins || []).map((c) => c.poiId)).size;
  const badges = challenges.filter((c) => c.done);
  const points =
    uniqueCheckins * POINTS_PER_CHECKIN +
    Math.round((user.km || 0) * POINTS_PER_KM) +
    badges.reduce((s, b) => s + b.points, 0);
  return {
    points,
    km: Math.round((user.km || 0) * 10) / 10,
    co2: co2Saved(user.km || 0),
    checkins: uniqueCheckins,
    badges,
    challenges,
  };
}
