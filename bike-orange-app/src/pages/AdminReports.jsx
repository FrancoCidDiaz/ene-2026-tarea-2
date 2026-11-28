// RF-11 Reportes y estadísticas para la toma de decisiones de la gerencia.
import { useState } from 'react';
import { useApp } from '../store/AppStore';
import { buildReports, clp } from '../lib/reports';

// Barras horizontales de una sola serie: un solo tono, etiqueta directa del valor y tooltip al pasar el cursor.
function BarList({ title, rows, format = (v) => v, max, unit = '' }) {
  const u = (v) => (typeof unit === 'function' ? unit(v) : unit);
  const [asTable, setAsTable] = useState(false);
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="card chart" aria-label={title}>
      <div className="row between">
        <h3>{title}</h3>
        <button className="link small" onClick={() => setAsTable((x) => !x)}>{asTable ? 'Ver gráfico' : 'Ver tabla'}</button>
      </div>
      {rows.length === 0 && <p className="muted small">Sin datos en el período.</p>}
      {asTable ? (
        <table className="table"><tbody>{rows.map((r) => <tr key={r.label}><td>{r.label}</td><td className="num">{format(r.value)}{u(r.value)}</td></tr>)}</tbody></table>
      ) : (
        <ul className="bars">
          {rows.map((r) => (
            <li key={r.label} className="bar-row" data-tip={`${r.label}: ${format(r.value)}${u(r.value)}${r.extra ? ' · ' + r.extra : ''}`}>
              <span className="bar-label">{r.label}</span>
              <span className="bar-track">
                <span className="bar-fill" style={{ width: `${Math.max(1, (r.value / top) * 100)}%` }} />
              </span>
              <span className="bar-value">{format(r.value)}{u(r.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AdminReports() {
  const { state } = useApp();
  const [from, setFrom] = useState('2026-11-01');
  const [to, setTo] = useState('2026-12-31');
  const r = buildReports(state, { from, to });

  return (
    <div className="stack">
      <div className="row between wrap">
        <h2>📊 Reportes de gestión</h2>
        <div className="row gap filters">
          <label>Desde<input type="date" aria-label="Desde" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label>Hasta<input type="date" aria-label="Hasta" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
      </div>

      <div className="tiles four">
        <div className="tile"><span className="tile-v" data-testid="kpi-reservas">{r.reservationsCount}</span><span className="tile-l">Reservas</span></div>
        <div className="tile"><span className="tile-v" data-testid="kpi-ingresos">{clp(r.totalRevenue)}</span><span className="tile-l">Ingresos totales</span></div>
        <div className="tile"><span className="tile-v" data-testid="kpi-satisfaccion">{r.avgRating ? `${r.avgRating} ★` : '—'}</span><span className="tile-l">Satisfacción promedio ({r.reviewsCount} opiniones)</span></div>
        <div className="tile"><span className="tile-v" data-testid="kpi-flota">{r.fleetUsage}%</span><span className="tile-l">Uso de la flota ahora</span></div>
      </div>

      <div className="grid2 desk-grid">
        <BarList title="Ingresos por operador" format={clp}
          rows={r.revenueByOperator.map((o) => ({ label: o.name, value: o.gross, extra: `comisión Bike Orange ${clp(o.commission)}` }))} />
        <BarList title="Rutas más recorridas (reservas)" unit={(v) => (v === 1 ? ' reserva' : ' reservas')}
          rows={r.topRoutes.map((x) => ({ label: x.name, value: x.count }))} />
        <BarList title="Distribución de calificaciones" unit={(v) => (v === 1 ? ' opinión' : ' opiniones')}
          rows={r.ratingDist.map((x) => ({ label: '★'.repeat(x.stars), value: x.count }))} />
        <BarList title="Uso de la flota por estación" unit="%" max={100}
          rows={r.fleet.map((s) => ({ label: s.name.replace('Estación ', ''), value: s.usage, extra: `${s.inUse} de ${s.capacity} bicicletas en uso` }))} />
      </div>
    </div>
  );
}
