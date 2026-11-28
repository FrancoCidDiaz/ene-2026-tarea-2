// RF-05 Reserva y arriendo de bicicletas / tours con pago en línea (simulado).
import { useState } from 'react';
import { useApp, operatorOf } from '../store/AppStore';
import { BIKE_HOURLY_PRICE } from '../data/mockData';
import { clp } from '../lib/reports';
import MapView from '../components/MapView';
import { Alert, Modal } from '../components/ui';
import ReviewSection from '../components/ReviewSection';

const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };

export default function Reserve() {
  const { state, actions, currentUser } = useApp();
  const [type, setType] = useState('bicicleta');
  const [stationId, setStationId] = useState('');
  const [tourId, setTourId] = useState('');
  const [date, setDate] = useState(tomorrow());
  const [time, setTime] = useState('10:00');
  const [hours, setHours] = useState(2);
  const [pay, setPay] = useState({ card: '', exp: '', cvv: '' });
  const [error, setError] = useState(null);
  const [confirmed, setConfirmed] = useState(null);
  const [rateTour, setRateTour] = useState(null);

  const station = state.stations.find((s) => s.id === stationId);
  const tour = state.tours.find((x) => x.id === tourId);
  const amount = type === 'tour' ? (tour?.price || 0) : BIKE_HOURLY_PRICE * hours;
  const mine = state.reservations.filter((r) => r.userId === currentUser.id).slice().reverse();

  const submit = (e) => {
    e.preventDefault();
    const r = actions.reserve({ type, stationId, tourId, date, time, hours, payment: pay });
    if (!r.ok) return setError(r.error);
    setError(null);
    setConfirmed(r.reservation);
    setPay({ card: '', exp: '', cvv: '' });
  };

  return (
    <div className="stack">
      <h2>Reservar</h2>
      <p className="muted small">Toca una estación en el mapa para ver su disponibilidad. Verde = con bicicletas; gris = sin disponibilidad.</p>
      <MapView stations={state.stations} onSelectStation={setStationId} selectedStationId={stationId} height={230} />

      <ul className="station-list" aria-label="Disponibilidad por estación">
        {state.stations.map((s) => (
          <li key={s.id} className={s.id === stationId ? 'sel' : ''}>
            <button type="button" onClick={() => setStationId(s.id)}>
              <span>{s.name}</span>
              <span className={s.available ? 'ok' : 'none'} data-testid={`avail-${s.id}`}>{s.available}/{s.capacity} disponibles</span>
            </button>
          </li>
        ))}
      </ul>

      {confirmed ? (
        <section className="card confirm" aria-label="Reserva confirmada">
          <h3>✅ ¡Reserva confirmada!</h3>
          <p>Código: <b data-testid="reservation-code">{confirmed.id}</b></p>
          <p className="small">{confirmed.type === 'tour' ? `Tour: ${state.tours.find((x) => x.id === confirmed.tourId)?.name}` : `Bicicleta por ${confirmed.hours} h`} · {confirmed.date} {confirmed.time}</p>
          <p className="small">Retiro en {state.stations.find((s) => s.id === confirmed.stationId)?.name} · Pagado {clp(confirmed.amount)} con {confirmed.paidWith}</p>
          <button className="btn ghost" onClick={() => setConfirmed(null)}>Hacer otra reserva</button>
        </section>
      ) : (
        <form className="card stack" onSubmit={submit} aria-label="Formulario de reserva" noValidate>
          <div className="tabs" role="tablist">
            <button type="button" role="tab" aria-selected={type === 'bicicleta'} onClick={() => setType('bicicleta')}>🚲 Bicicleta</button>
            <button type="button" role="tab" aria-selected={type === 'tour'} onClick={() => { setType('tour'); setTime(''); }}>🧭 Tour</button>
          </div>
          <label>Estación de retiro
            <select aria-label="Estación de retiro" value={stationId} onChange={(e) => setStationId(e.target.value)}>
              <option value="">Selecciona…</option>
              {state.stations.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.available} disp.)</option>)}
            </select>
          </label>
          {station && station.available === 0 && type === 'bicicleta' && <Alert>Esta estación no tiene bicicletas disponibles.</Alert>}

          {type === 'tour' && (
            <label>Tour
              <select aria-label="Tour" value={tourId} onChange={(e) => { setTourId(e.target.value); setTime(''); }}>
                <option value="">Selecciona…</option>
                {state.tours.map((x) => <option key={x.id} value={x.id}>{x.name} · {operatorOf(state, x.operatorId).name} · {clp(x.price)}</option>)}
              </select>
            </label>
          )}

          <div className="row gap">
            <label className="grow">Fecha<input type="date" aria-label="Fecha" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} /></label>
            {type === 'tour' ? (
              <label className="grow">Horario
                <select aria-label="Horario" value={time} onChange={(e) => setTime(e.target.value)}>
                  <option value="">—</option>
                  {(tour?.schedule || []).map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
            ) : (
              <label className="grow">Hora<input type="time" aria-label="Hora" value={time} onChange={(e) => setTime(e.target.value)} /></label>
            )}
          </div>
          {type === 'bicicleta' && (
            <label>Horas de arriendo
              <select aria-label="Horas de arriendo" value={hours} onChange={(e) => setHours(Number(e.target.value))}>
                {[1, 2, 3, 4, 6, 8].map((h) => <option key={h} value={h}>{h} h · {clp(h * BIKE_HOURLY_PRICE)}</option>)}
              </select>
            </label>
          )}

          <fieldset className="stack pay">
            <legend>Pago en línea · Webpay (simulado)</legend>
            <input aria-label="Número de tarjeta" inputMode="numeric" placeholder="Número de tarjeta (16 dígitos)" value={pay.card} onChange={(e) => setPay({ ...pay, card: e.target.value })} />
            <div className="row gap">
              <input aria-label="Expiración" placeholder="MM/AA" value={pay.exp} onChange={(e) => setPay({ ...pay, exp: e.target.value })} />
              <input aria-label="CVV" placeholder="CVV" inputMode="numeric" value={pay.cvv} onChange={(e) => setPay({ ...pay, cvv: e.target.value })} />
            </div>
            <p className="small muted">Prueba con 4051 8856 0044 6623 · 12/28 · 123</p>
          </fieldset>

          <div className="row between total"><span>Total</span><b data-testid="total">{clp(amount)}</b></div>
          <Alert>{error}</Alert>
          <button className="btn" type="submit">Pagar y reservar</button>
        </form>
      )}

      <section className="card">
        <h3>Mis reservas</h3>
        {mine.length === 0 && <p className="muted small">Aún no tienes reservas.</p>}
        <ul className="res-list" data-testid="my-reservations">
          {mine.map((r) => (
            <li key={r.id}>
              <div><b>{r.id}</b> · {r.type === 'tour' ? state.tours.find((x) => x.id === r.tourId)?.name : `Bicicleta ${r.hours} h`}</div>
              <div className="small muted">{r.date} {r.time} · {clp(r.amount)} · <span className={`status ${r.status}`}>{r.status}</span></div>
              {r.status === 'confirmada' && <button className="link small" onClick={() => actions.cancelReservation(r.id)}>Cancelar</button>}
              {r.type === 'tour' && r.status === 'completada' && (
                <button className="link small" onClick={() => setRateTour(r.tourId)}>⭐ Calificar tour</button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {rateTour && (
        <Modal title="Calificar tour" onClose={() => setRateTour(null)}>
          <p><b>{state.tours.find((x) => x.id === rateTour)?.name}</b></p>
          <ReviewSection targetType="tour" targetId={rateTour} title="Opiniones del tour" />
        </Modal>
      )}
    </div>
  );
}
