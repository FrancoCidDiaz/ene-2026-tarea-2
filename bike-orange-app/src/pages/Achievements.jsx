// RF-07 Gamificación: puntos, insignias, desafíos, km recorridos y CO2 evitado.
import { useApp } from '../store/AppStore';
import { computeStats } from '../lib/gamification';

export default function Achievements() {
  const { state, currentUser } = useApp();
  const s = computeStats(currentUser, state.pois);
  const poiName = (id) => state.pois.find((p) => p.id === id)?.name || id;

  return (
    <div className="stack">
      <h2>🏅 Mis logros</h2>
      <div className="tiles">
        <div className="tile"><span className="tile-v" data-testid="stat-points">{s.points}</span><span className="tile-l">Puntos</span></div>
        <div className="tile"><span className="tile-v" data-testid="stat-km">{s.km}</span><span className="tile-l">km recorridos</span></div>
        <div className="tile green"><span className="tile-v" data-testid="stat-co2">{s.co2}</span><span className="tile-l">kg de CO₂ evitados</span></div>
        <div className="tile"><span className="tile-v" data-testid="stat-checkins">{s.checkins}</span><span className="tile-l">Check-ins</span></div>
      </div>

      <section className="card">
        <h3>Insignias ({s.badges.length}/{s.challenges.length})</h3>
        <div className="badges" data-testid="badges">
          {s.challenges.map((c) => (
            <div key={c.id} className={`badge ${c.done ? 'on' : ''}`} title={c.description} aria-label={`${c.name}${c.done ? ' (obtenida)' : ' (bloqueada)'}`}>
              <span>{c.icon}</span><small>{c.name}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>Desafíos</h3>
        <ul className="challenges">
          {s.challenges.map((c) => (
            <li key={c.id}>
              <div className="row between"><b>{c.icon} {c.name}</b><span className="small">{c.done ? '✔ Completado' : `${c.current}/${c.target}`}</span></div>
              <div className="small muted">{c.description} · +{c.points} pts</div>
              <progress max={c.target} value={c.current} aria-label={`Progreso ${c.name}`} />
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3>Historial de check-ins</h3>
        <ul className="res-list">
          {(currentUser.checkins || []).slice().reverse().map((c, i) => (
            <li key={i}>📍 {poiName(c.poiId)} <span className="small muted">· {new Date(c.at).toLocaleString('es-CL')}</span></li>
          ))}
        </ul>
      </section>
      <p className="small muted">El CO₂ evitado se calcula frente a un automóvil particular (0,12 kg por km).</p>
    </div>
  );
}
