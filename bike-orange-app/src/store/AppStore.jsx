import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import * as mock from '../data/mockData';
import { distanceMeters } from '../lib/geo';
import { NEAR_METERS } from '../lib/routing';

const STORAGE_KEY = 'bike-orange-state-v1';
const clone = (x) => JSON.parse(JSON.stringify(x));

export function createInitialState() {
  return clone({
    users: mock.USERS,
    pois: mock.POIS,
    routes: mock.ROUTES,
    tours: mock.TOURS,
    stations: mock.STATIONS,
    operators: mock.OPERATORS,
    reservations: mock.RESERVATIONS,
    reviews: mock.REVIEWS,
    alerts: [],
    incidents: [],
    currentUserId: null,
    seq: 1,
  });
}

function loadState() {
  try {
    const raw = typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* datos corruptos: se reinicia */ }
  return createInitialState();
}

const updateUser = (state, id, fn) => ({ ...state, users: state.users.map((u) => (u.id === id ? fn(u) : u)) });

function reducer(state, action) {
  const s = { ...state, seq: state.seq + 1 };
  const nextId = (prefix) => `${prefix}-${Date.now().toString(36)}${state.seq}`;
  switch (action.type) {
    case 'REGISTER':
      return { ...s, users: [...s.users, action.user], currentUserId: action.user.id };
    case 'LOGIN':
      return { ...s, currentUserId: action.userId };
    case 'LOGOUT':
      return { ...s, currentUserId: null };
    case 'UPDATE_PROFILE':
      return updateUser(s, s.currentUserId, (u) => ({ ...u, ...action.fields, profile: { ...u.profile, ...action.profile } }));
    case 'CHECKIN':
      return updateUser(s, s.currentUserId, (u) => ({
        ...u,
        checkins: [...(u.checkins || []), { poiId: action.poiId, at: new Date().toISOString() }],
        visited: [...new Set([...(u.visited || []), action.poiId])],
      }));
    case 'COMPLETE_ROUTE':
      return updateUser(s, s.currentUserId, (u) => ({
        ...u,
        km: Math.round(((u.km || 0) + action.km) * 10) / 10,
        completedRoutes: [...(u.completedRoutes || []), action.routeId],
      }));
    case 'RESERVE':
      return {
        ...s,
        reservations: [...s.reservations, action.reservation],
        stations: s.stations.map((st) =>
          st.id === action.reservation.stationId && action.reservation.type === 'bicicleta'
            ? { ...st, available: st.available - 1 }
            : st),
      };
    case 'CANCEL_RESERVATION': {
      const r = s.reservations.find((x) => x.id === action.id);
      return {
        ...s,
        reservations: s.reservations.map((x) => (x.id === action.id ? { ...x, status: 'cancelada' } : x)),
        stations: s.stations.map((st) =>
          r && r.type === 'bicicleta' && st.id === r.stationId ? { ...st, available: st.available + 1 } : st),
      };
    }
    case 'ADD_REVIEW':
      return { ...s, reviews: [...s.reviews, { id: nextId('rv'), ...action.review }] };
    case 'SEND_ALERT':
      return { ...s, alerts: [...s.alerts, { id: nextId('al'), ...action.alert }] };
    case 'REPORT_INCIDENT':
      return { ...s, incidents: [...s.incidents, { id: nextId('in'), ...action.incident }] };
    case 'UPSERT': {
      const list = s[action.collection];
      const exists = list.some((x) => x.id === action.item.id);
      return { ...s, [action.collection]: exists ? list.map((x) => (x.id === action.item.id ? action.item : x)) : [...list, action.item] };
    }
    case 'DELETE':
      return { ...s, [action.collection]: s[action.collection].filter((x) => x.id !== action.id) };
    case 'RESET':
      return createInitialState();
    default:
      return state;
  }
}

const Ctx = createContext(null);

export function AppProvider({ children, initialState, persist = true }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState || (persist ? loadState() : createInitialState()));
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    if (persist) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, persist]);

  const actions = useMemo(() => {
    const cur = () => ref.current;
    const me = () => cur().users.find((u) => u.id === cur().currentUserId);
    const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

    return {
      // RF-01
      register({ name, email, password }) {
        if (!name?.trim()) return { ok: false, error: 'Ingresa tu nombre.' };
        if (!emailOk(email || '')) return { ok: false, error: 'Ingresa un correo electrónico válido.' };
        if (!password || password.length < 6) return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
        if (cur().users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, error: 'Ya existe una cuenta con ese correo.' };
        const user = {
          id: uid('u'), name: name.trim(), email: email.trim(), password, role: 'usuario', provider: 'email',
          profile: null, visited: [], checkins: [], km: 0, completedRoutes: [],
        };
        dispatch({ type: 'REGISTER', user });
        return { ok: true, user };
      },
      login(email, password) {
        const u = cur().users.find((x) => x.email.toLowerCase() === (email || '').trim().toLowerCase());
        if (!u || u.password !== password) return { ok: false, error: 'Correo o contraseña incorrectos.' };
        dispatch({ type: 'LOGIN', userId: u.id });
        return { ok: true, user: u };
      },
      loginWithGoogle() {
        // Simulación de OAuth con Google: crea o reutiliza una cuenta de demostración.
        const email = 'invitado.google@gmail.com';
        const existing = cur().users.find((u) => u.email === email);
        if (existing) { dispatch({ type: 'LOGIN', userId: existing.id }); return { ok: true, user: existing }; }
        const user = { id: uid('u'), name: 'Invitado Google', email, password: null, role: 'usuario', provider: 'google', profile: null, visited: [], checkins: [], km: 0, completedRoutes: [] };
        dispatch({ type: 'REGISTER', user });
        return { ok: true, user };
      },
      logout: () => dispatch({ type: 'LOGOUT' }),
      saveProfile(profile, fields = {}) {
        if (!profile.type) return { ok: false, error: 'Selecciona si eres turista o ciudadano.' };
        if (!profile.interests?.length) return { ok: false, error: 'Selecciona al menos un interés.' };
        dispatch({ type: 'UPDATE_PROFILE', profile, fields });
        return { ok: true };
      },
      // RF-07
      checkin(poiId, position) {
        const poi = cur().pois.find((p) => p.id === poiId);
        if (!poi) return { ok: false, error: 'Lugar no encontrado.' };
        if (position && distanceMeters(position, poi) > NEAR_METERS) return { ok: false, error: 'Debes estar a menos de 150 m del lugar para hacer check-in.' };
        if ((me()?.checkins || []).some((c) => c.poiId === poiId)) return { ok: false, error: 'Ya hiciste check-in en este lugar.' };
        dispatch({ type: 'CHECKIN', poiId });
        return { ok: true };
      },
      completeRoute: (routeId, km) => dispatch({ type: 'COMPLETE_ROUTE', routeId, km }),
      // RF-05
      reserve({ type, stationId, tourId, date, time, hours = 1, payment }) {
        const st = cur().stations.find((x) => x.id === stationId);
        if (!st) return { ok: false, error: 'Selecciona una estación de retiro.' };
        if (!date || !time) return { ok: false, error: 'Selecciona fecha y hora.' };
        const when = new Date(`${date}T${time}`);
        if (when.getTime() < Date.now()) return { ok: false, error: 'La fecha y hora deben ser futuras.' };
        if (type === 'bicicleta' && st.available <= 0) return { ok: false, error: 'No hay bicicletas disponibles en esta estación.' };
        let amount; let tour = null;
        if (type === 'tour') {
          tour = cur().tours.find((x) => x.id === tourId);
          if (!tour) return { ok: false, error: 'Selecciona un tour.' };
          if (!tour.schedule.includes(time)) return { ok: false, error: 'Selecciona un horario disponible del tour.' };
          amount = tour.price;
        } else {
          amount = mock.BIKE_HOURLY_PRICE * hours;
        }
        const card = (payment?.card || '').replace(/\s/g, '');
        if (!/^\d{16}$/.test(card)) return { ok: false, error: 'El número de tarjeta debe tener 16 dígitos.' };
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(payment?.exp || '')) return { ok: false, error: 'La fecha de expiración debe tener formato MM/AA.' };
        if (!/^\d{3}$/.test(payment?.cvv || '')) return { ok: false, error: 'El CVV debe tener 3 dígitos.' };
        const reservation = {
          id: 'R-' + Math.floor(2000 + Math.random() * 7999), userId: cur().currentUserId, type, stationId,
          tourId: tour?.id, routeId: tour?.routeId, operatorId: tour ? tour.operatorId : 'op-bo',
          date, time, hours: type === 'bicicleta' ? hours : undefined, amount, status: 'confirmada', paidWith: '**** ' + card.slice(-4),
        };
        dispatch({ type: 'RESERVE', reservation });
        return { ok: true, reservation };
      },
      cancelReservation: (id) => dispatch({ type: 'CANCEL_RESERVATION', id }),
      // RF-08
      addReview({ targetType, targetId, rating, comment }) {
        if (!rating || rating < 1 || rating > 5) return { ok: false, error: 'Selecciona una calificación de 1 a 5 estrellas.' };
        const u = me();
        dispatch({ type: 'ADD_REVIEW', review: { userId: u.id, userName: u.name, targetType, targetId, rating, comment: (comment || '').trim(), date: new Date().toISOString().slice(0, 10) } });
        return { ok: true };
      },
      // RF-10
      sendAlert({ recipient, position }) {
        const u = me();
        const to = recipient === 'contacto' ? (u.profile?.emergencyContact || 'Contacto de emergencia') : 'Central del operador';
        const alert = { userId: u.id, userName: u.name, recipient, to, lat: position.lat, lng: position.lng, at: new Date().toISOString(), status: 'enviada' };
        dispatch({ type: 'SEND_ALERT', alert });
        return { ok: true, alert };
      },
      reportIncident({ kind, description, position }) {
        if (!kind) return { ok: false, error: 'Selecciona el tipo de incidencia.' };
        const u = me();
        dispatch({ type: 'REPORT_INCIDENT', incident: { userId: u.id, userName: u.name, kind, description: (description || '').trim(), lat: position.lat, lng: position.lng, at: new Date().toISOString(), status: 'abierta' } });
        return { ok: true };
      },
      // RF-09
      upsert(collection, item) {
        if (!item.name?.trim()) return { ok: false, error: 'El nombre es obligatorio.' };
        const full = { ...item, id: item.id || uid(collection.slice(0, 3)) };
        dispatch({ type: 'UPSERT', collection, item: full });
        return { ok: true, item: full };
      },
      remove: (collection, id) => dispatch({ type: 'DELETE', collection, id }),
      reset: () => dispatch({ type: 'RESET' }),
    };
  }, []);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) || null;
  const value = useMemo(() => ({ state, actions, currentUser }), [state, actions, currentUser]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp debe usarse dentro de AppProvider');
  return v;
}

export function operatorOf(state, id) {
  return state.operators.find((o) => o.id === id) || state.operators[0];
}
