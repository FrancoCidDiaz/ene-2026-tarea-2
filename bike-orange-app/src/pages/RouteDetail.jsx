// RF-03 Navegación guiada en tiempo real (+ check-in RF-07 y valoración RF-08).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useApp, operatorOf } from '../store/AppStore';
import { buildNavigation, nearbyPoi, routeMetrics, pathKm } from '../lib/routing';
import { t } from '../lib/i18n';
import MapView from '../components/MapView';
import ReviewSection from '../components/ReviewSection';
import { Alert } from '../components/ui';
import { setPosition, getPosition } from '../store/position';

const STEP_SAMPLES = 2; // muestras de ~60 m que avanza cada "tick" del GPS simulado

export default function RouteDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { state, actions, currentUser } = useApp();
  const lang = currentUser.profile.language;

  const passed = location.state || {};
  const catalogRoute = state.routes.find((r) => r.id === id);
  const startStation = catalogRoute && state.stations.find((s) => s.id === catalogRoute.startStationId);
  const start = passed.start || (startStation ? { lat: startStation.lat, lng: startStation.lng, name: startStation.name } : { ...getPosition(), name: 'Mi ubicación' });
  const baseRoute = passed.route && passed.route.id === id ? passed.route : catalogRoute;

  const route = useMemo(() => {
    if (!baseRoute) return null;
    const m = routeMetrics(baseRoute, { pois: state.pois, start, level: currentUser.profile.level });
    return { ...baseRoute, ...m };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseRoute?.id, state.pois]);

  const navData = useMemo(() => (route ? buildNavigation(start, route.pois, lang) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [route, lang]);

  const [active, setActive] = useState(false);
  const [idx, setIdx] = useState(0);
  const [notified, setNotified] = useState([]);
  const [nearPoi, setNearPoi] = useState(null);
  const [finished, setFinished] = useState(false);
  const [auto, setAuto] = useState(false);
  const [msg, setMsg] = useState(null);
  const timer = useRef(null);

  const track = navData?.track || [];
  const pos = active || finished ? track[Math.min(idx, track.length - 1)] : null;
  const leg = pos ? navData.legs[pos.leg] : null;
  const atEnd = idx >= track.length - 1;

  useEffect(() => {
    if (!pos) return;
    setPosition(pos);
    const near = nearbyPoi(pos, route.pois, notified);
    if (near) {
      setNotified((n) => [...n, near.id]);
      setNearPoi(near);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, active]);

  const advance = () => setIdx((i) => Math.min(i + STEP_SAMPLES, track.length - 1));

  useEffect(() => {
    if (!auto || !active) return undefined;
    timer.current = setInterval(advance, 700);
    return () => clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, active, track.length]);

  useEffect(() => { if (atEnd && auto) setAuto(false); }, [atEnd, auto]);

  if (!route) return <p>Ruta no encontrada. <Link to="/rutas">Volver</Link></p>;
  const op = operatorOf(state, route.operatorId);

  const startNav = () => { setActive(true); setIdx(0); setNotified([]); setFinished(false); setMsg(null); };
  const finish = () => {
    const km = Math.round(pathKm([start, ...route.pois]) * 10) / 10;
    actions.completeRoute(route.id, km);
    setActive(false); setAuto(false); setFinished(true);
    setMsg({ kind: 'success', text: `¡Ruta completada! Sumaste ${km} km a tu historial.` });
  };
  const doCheckin = (poi) => {
    const r = actions.checkin(poi.id, getPosition());
    setMsg(r.ok ? { kind: 'success', text: `Check-in realizado en ${poi.name}. +10 puntos` } : { kind: 'error', text: r.error });
    setNearPoi(null);
  };
  const checkedIds = (currentUser.checkins || []).map((c) => c.poiId);

  return (
    <div className="stack">
      <Link to="/rutas" className="small">← Volver a rutas</Link>
      <div className="row between">
        <h2>{route.name}</h2>
        <span className="op-chip" style={{ background: op.color }}>{op.logo} {op.name}</span>
      </div>
      <div className="metrics">
        <span>📏 {route.km} km</span><span>⏱️ {route.minutes} min</span><span>⛰️ {route.difficulty}</span>
      </div>

      <MapView pois={route.pois} highlight={route.poiIds} path={[start, ...route.pois]} position={pos} height={250} />

      {!active && !finished && (
        <button className="btn" onClick={startNav}>▶ {t(lang, 'startNav')}</button>
      )}

      {active && (
        <section className="nav-panel" aria-label="Navegación">
          <div className="instruction" data-testid="instruction" aria-live="polite">
            {atEnd ? '🏁 Has llegado al último punto de la ruta.' : `➡️ ${leg.instruction}`}
          </div>
          <div className="small muted">Prioriza ciclovías y calles seguras · Progreso {Math.round((idx / (track.length - 1)) * 100)}%</div>
          <progress max={track.length - 1} value={idx} aria-label="Progreso de la ruta" />
          {nearPoi && (
            <div className="near-alert" role="alert">
              📍 {lang === 'en' ? 'You are approaching' : 'Te acercas a'} <b>{nearPoi.name}</b>
              <div className="row gap">
                <Link className="btn sm ghost" to={`/lugar/${nearPoi.id}`}>Ver contenido</Link>
                {!checkedIds.includes(nearPoi.id) && <button className="btn sm" onClick={() => doCheckin(nearPoi)}>{t(lang, 'checkin')}</button>}
              </div>
            </div>
          )}
          <div className="row gap">
            {!atEnd && <button className="btn sm ghost" onClick={advance}>{t(lang, 'advance')} (simular GPS)</button>}
            {!atEnd && <button className="btn sm ghost" onClick={() => setAuto((a) => !a)}>{auto ? '⏸ Pausar' : '⏩ Recorrido automático'}</button>}
            {atEnd && <button className="btn sm" onClick={finish}>{t(lang, 'finish')}</button>}
          </div>
        </section>
      )}

      <Alert kind={msg?.kind}>{msg?.text}</Alert>

      <section className="card">
        <h3>Indicaciones paso a paso</h3>
        <ol className="steps">
          {navData.legs.map((l) => (
            <li key={l.index} className={leg && leg.index === l.index ? 'current' : ''}>{l.instruction}</li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h3>Puntos de interés</h3>
        <ol className="poi-list">
          {route.pois.map((p) => (
            <li key={p.id}><Link to={`/lugar/${p.id}`}>{p.name}</Link> {checkedIds.includes(p.id) && <span className="tag sm">✔ check-in</span>}</li>
          ))}
        </ol>
      </section>

      {!route.generated && <ReviewSection targetType="ruta" targetId={route.id} title="Califica esta ruta" />}
    </div>
  );
}
