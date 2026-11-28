// RF-06 Descubrimiento de lugares nuevos ("Descubre tu ciudad").
import { Link } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { discoverPlaces, discoverRoutes, routeMetrics } from '../lib/routing';
import { INTERESTS } from '../data/mockData';
import { t } from '../lib/i18n';
import { ImageCard } from '../components/ui';
import { RouteCard } from './Home';

export default function Discover() {
  const { state, currentUser } = useApp();
  const { profile, visited = [] } = currentUser;
  const lang = profile.language;
  const places = discoverPlaces({ pois: state.pois, visited, interests: profile.interests }, 6);
  const newRoutes = discoverRoutes({ routes: state.routes, visited }).map((r) => {
    const st = state.stations.find((s) => s.id === r.startStationId);
    const start = { lat: st.lat, lng: st.lng, name: st.name };
    return { ...r, ...routeMetrics(r, { pois: state.pois, start, level: profile.level }), start };
  });

  return (
    <div className="stack">
      <div>
        <h2>🧭 {t(lang, 'discoverTitle')}</h2>
        <p className="muted">{t(lang, 'discoverSub')} Has visitado {visited.length} de {state.pois.length} lugares.</p>
        <progress max={state.pois.length} value={visited.length} aria-label="Lugares visitados" />
      </div>

      <h3>Lugares recomendados</h3>
      <div className="grid2" data-testid="discover-places">
        {places.map((p) => {
          const cat = INTERESTS.find((i) => i.id === p.category);
          return (
            <Link key={p.id} to={`/lugar/${p.id}`} className="place-card" aria-label={p.name}>
              <ImageCard image={p.images[0]} alt="" height={80} />
              <b>{p.name}</b>
              <span className="small muted">{cat.icon} {cat.es}{p.hidden ? ' · oculto' : ''}</span>
            </Link>
          );
        })}
      </div>
      {places.length === 0 && <p className="muted">¡Ya conoces todos los lugares! Pronto agregaremos más.</p>}

      <h3>Rutas 100 % nuevas para ti</h3>
      <div className="stack" data-testid="discover-routes">
        {newRoutes.map((r) => <RouteCard key={r.id} route={r} start={r.start} state={state} lang={lang} />)}
      </div>
    </div>
  );
}
