// RF-02 Generación de rutas personalizadas (y acceso a RF-06 para ciudadanos).
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp, operatorOf } from '../store/AppStore';
import { suggestRoutes, discoverPlaces } from '../lib/routing';
import { t } from '../lib/i18n';
import { usePosition } from '../store/position';
import { avgRating } from '../components/ui';

const TIMES = [60, 90, 120, 180, 240];

export function RouteCard({ route, start, state, lang }) {
  const op = operatorOf(state, route.operatorId);
  const { avg, count } = avgRating(state.reviews, 'ruta', route.id);
  return (
    <article className="route-card" aria-label={route.name}>
      <div className="row between">
        <h3>{route.generated && '✨ '}{route.name}</h3>
        <span className="op-chip" style={{ background: op.color }}>{op.logo} {op.name}</span>
      </div>
      <p className="muted small">{route.description}</p>
      <div className="metrics">
        <span data-testid="metric-km">📏 {route.km} {t(lang, 'km')}</span>
        <span data-testid="metric-min">⏱️ {route.minutes} {t(lang, 'min')}</span>
        <span data-testid="metric-diff">⛰️ {t(lang, 'difficulty')}: {route.difficulty}</span>
      </div>
      <ol className="poi-list">
        {route.pois.map((p) => <li key={p.id}>{p.name}{p.hidden && <span className="tag sm">oculto</span>}</li>)}
      </ol>
      <div className="row between">
        <span className="muted small">{count ? `★ ${avg} (${count})` : 'Nueva'}</span>
        <Link className="btn sm" to={`/ruta/${route.id}`} state={{ start, route }}>{t(lang, 'viewRoute')}</Link>
      </div>
    </article>
  );
}

export default function Home() {
  const { state, currentUser } = useApp();
  const position = usePosition();
  const profile = currentUser.profile;
  const lang = profile.language;
  const [minutes, setMinutes] = useState(120);
  const [startId, setStartId] = useState('gps');

  const start = useMemo(() => {
    if (startId === 'gps') return { ...position, name: 'Mi ubicación' };
    const st = state.stations.find((s) => s.id === startId);
    return { lat: st.lat, lng: st.lng, name: st.name };
  }, [startId, position, state.stations]);

  const routes = useMemo(
    () => suggestRoutes({ profile, minutes, start, routes: state.routes, pois: state.pois, visited: currentUser.visited }),
    [profile, minutes, start, state.routes, state.pois, currentUser.visited],
  );

  const discover = profile.type === 'ciudadano'
    ? discoverPlaces({ pois: state.pois, visited: currentUser.visited, interests: profile.interests }, 3)
    : [];

  return (
    <div className="stack">
      <div>
        <h2>{t(lang, 'hello')}, {currentUser.name.split(' ')[0]} 👋</h2>
        <p className="muted">{profile.type === 'turista' ? 'Lo imperdible de Santiago, a tu ritmo y sin bus.' : 'Hoy es un buen día para salir de la rutina.'}</p>
      </div>

      <section className="card stack" aria-label="Preferencias de ruta">
        <label>{t(lang, 'time')}
          <select aria-label="Tiempo disponible" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
            {TIMES.map((m) => <option key={m} value={m}>{m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`}</option>)}
          </select>
        </label>
        <label>{t(lang, 'start')}
          <select aria-label="Punto de partida" value={startId} onChange={(e) => setStartId(e.target.value)}>
            <option value="gps">📍 Mi ubicación actual</option>
            {state.stations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <p className="small muted">Intereses: {profile.interests.join(', ')} · Nivel: {profile.level}</p>
      </section>

      {discover.length > 0 && (
        <section className="card discover-teaser" aria-label="Descubre tu ciudad">
          <h3>🧭 {t(lang, 'discoverTitle')}</h3>
          <p className="small muted">{t(lang, 'discoverSub')}</p>
          <ul className="inline-list">
            {discover.map((p) => <li key={p.id}><Link to={`/lugar/${p.id}`}>{p.name}</Link></li>)}
          </ul>
          <Link to="/descubre" className="small">Ver más recomendaciones →</Link>
        </section>
      )}

      <h3>{t(lang, 'suggested')} ({routes.length})</h3>
      {routes.length === 0 && <p className="muted">No hay rutas que calcen con tu tiempo disponible. Prueba con más tiempo.</p>}
      <div className="stack" data-testid="route-list">
        {routes.map((r) => <RouteCard key={r.id} route={r} start={start} state={state} lang={lang} />)}
      </div>
    </div>
  );
}
