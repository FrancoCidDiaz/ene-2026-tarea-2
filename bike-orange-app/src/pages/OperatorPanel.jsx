// RF-09 Gestión de operadores turísticos: rutas, puntos de interés, tours, horarios, precios y marca.
import { useState } from 'react';
import { useApp, operatorOf } from '../store/AppStore';
import { INTERESTS } from '../data/mockData';
import { clp } from '../lib/reports';
import { Alert, Modal } from '../components/ui';
import { INCIDENT_KINDS } from '../components/SosButton';

const TABS = [
  ['routes', 'Rutas'], ['pois', 'Puntos de interés'], ['tours', 'Tours y horarios'], ['brand', 'Marca'], ['alerts', 'Alertas'],
];

function RouteForm({ item, state, onSave, onCancel, error }) {
  const [f, setF] = useState(item);
  const togglePoi = (id) => setF({ ...f, poiIds: f.poiIds.includes(id) ? f.poiIds.filter((x) => x !== id) : [...f.poiIds, id] });
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); onSave({ ...f, price: Number(f.price) }); }}>
      <label>Nombre de la ruta<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label>Descripción<textarea rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
      <div className="row gap">
        <label className="grow">Precio (CLP)<input type="number" min="0" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></label>
        <label className="grow">Estación de inicio
          <select value={f.startStationId} onChange={(e) => setF({ ...f, startStationId: e.target.value })}>
            {state.stations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
      </div>
      <fieldset><legend>Puntos de interés (en orden de selección)</legend>
        <div className="chips">
          {state.pois.map((p) => (
            <button type="button" key={p.id} className={`chip ${f.poiIds.includes(p.id) ? 'on' : ''}`} aria-pressed={f.poiIds.includes(p.id)} onClick={() => togglePoi(p.id)}>
              {f.poiIds.includes(p.id) ? `${f.poiIds.indexOf(p.id) + 1}. ` : ''}{p.name}
            </button>
          ))}
        </div>
      </fieldset>
      <Alert>{error}</Alert>
      <div className="row gap"><button className="btn" type="submit">Guardar</button><button className="btn ghost" type="button" onClick={onCancel}>Cancelar</button></div>
    </form>
  );
}

function PoiForm({ item, onSave, onCancel, error }) {
  const [f, setF] = useState(item);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); onSave({ ...f, lat: Number(f.lat), lng: Number(f.lng) }); }}>
      <label>Nombre del lugar<input value={f.name} onChange={set('name')} /></label>
      <div className="row gap">
        <label className="grow">Categoría
          <select value={f.category} onChange={set('category')}>{INTERESTS.map((i) => <option key={i.id} value={i.id}>{i.es}</option>)}</select>
        </label>
        <label className="grow">Latitud<input type="number" step="0.0001" value={f.lat} onChange={set('lat')} /></label>
        <label className="grow">Longitud<input type="number" step="0.0001" value={f.lng} onChange={set('lng')} /></label>
      </div>
      <label className="radio"><input type="checkbox" checked={f.hidden} onChange={(e) => setF({ ...f, hidden: e.target.checked })} /> Lugar poco conocido ("oculto")</label>
      <label>Descripción en español<textarea rows={2} value={f.content.es} onChange={(e) => setF({ ...f, content: { ...f.content, es: e.target.value } })} /></label>
      <label>Descripción en inglés<textarea rows={2} value={f.content.en} onChange={(e) => setF({ ...f, content: { ...f.content, en: e.target.value } })} /></label>
      <label>Dato histórico (español)<input value={f.history.es} onChange={(e) => setF({ ...f, history: { ...f.history, es: e.target.value } })} /></label>
      <Alert>{error}</Alert>
      <div className="row gap"><button className="btn" type="submit">Guardar</button><button className="btn ghost" type="button" onClick={onCancel}>Cancelar</button></div>
    </form>
  );
}

function TourForm({ item, routes, onSave, onCancel, error }) {
  const [f, setF] = useState({ ...item, scheduleText: item.schedule.join(', ') });
  const save = (e) => {
    e.preventDefault();
    const schedule = f.scheduleText.split(',').map((s) => s.trim()).filter((s) => /^\d{2}:\d{2}$/.test(s));
    const { scheduleText, ...rest } = f;
    onSave({ ...rest, schedule, price: Number(f.price), capacity: Number(f.capacity) });
  };
  return (
    <form className="stack" onSubmit={save}>
      <label>Nombre del tour<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label>Ruta asociada
        <select value={f.routeId} onChange={(e) => setF({ ...f, routeId: e.target.value })}>{routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
      </label>
      <label>Horarios (HH:MM separados por coma)<input value={f.scheduleText} onChange={(e) => setF({ ...f, scheduleText: e.target.value })} /></label>
      <div className="row gap">
        <label className="grow">Precio (CLP)<input type="number" min="0" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></label>
        <label className="grow">Cupos<input type="number" min="1" value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} /></label>
      </div>
      <Alert>{error}</Alert>
      <div className="row gap"><button className="btn" type="submit">Guardar</button><button className="btn ghost" type="button" onClick={onCancel}>Cancelar</button></div>
    </form>
  );
}

export default function OperatorPanel() {
  const { state, actions, currentUser } = useApp();
  const op = operatorOf(state, currentUser.operatorId);
  const [tab, setTab] = useState('routes');
  const [editing, setEditing] = useState(null); // { collection, item }
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [brand, setBrand] = useState({ name: op.name, logo: op.logo, color: op.color });

  const mine = (col) => state[col].filter((x) => x.operatorId === op.id);
  const myRoutes = mine('routes');

  const blank = {
    routes: { name: '', description: '', price: 15000, startStationId: state.stations[0].id, poiIds: [], operatorId: op.id },
    pois: { name: '', category: 'historia', lat: -33.44, lng: -70.65, hidden: false, content: { es: '', en: '' }, history: { es: '', en: '' }, images: [{ emoji: '📍', from: '#FCE5CD', to: op.color }], operatorId: op.id },
    tours: { name: '', routeId: myRoutes[0]?.id || '', schedule: ['10:00'], price: 20000, capacity: 10, operatorId: op.id },
  };

  const save = (collection) => (item) => {
    if (collection === 'routes' && item.poiIds.length < 2) return setError('Una ruta debe tener al menos 2 puntos de interés.');
    if (collection === 'tours' && !item.schedule.length) return setError('Ingresa al menos un horario válido (HH:MM).');
    if (collection === 'tours' && !item.routeId) return setError('Primero crea una ruta para asociar el tour.');
    const r = actions.upsert(collection, item);
    if (!r.ok) return setError(r.error);
    setEditing(null); setError(null);
    setNotice(`"${item.name}" guardado y publicado en la app.`);
  };

  const del = (collection, item) => { actions.remove(collection, item.id); setNotice(`"${item.name}" eliminado.`); };

  const saveBrand = (e) => {
    e.preventDefault();
    const r = actions.upsert('operators', { ...op, ...brand });
    setNotice(r.ok ? 'Marca actualizada. Los usuarios verán tu nombre, logo y color en tus rutas.' : r.error);
  };

  const alerts = [...state.alerts.map((a) => ({ ...a, k: 'SOS' })), ...state.incidents.map((i) => ({ ...i, k: 'Incidencia' }))]
    .sort((a, b) => b.at.localeCompare(a.at));

  const header = (
    <div className="op-header" style={{ background: op.color }}>
      <span className="op-logo">{op.logo}</span>
      <div><h2>{op.name}</h2><small>Gestiona tu oferta turística en Bike Orange</small></div>
    </div>
  );

  return (
    <div className="stack" style={{ '--brand': op.color }}>
      {header}
      <div className="tabs wide" role="tablist">
        {TABS.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setNotice(null); }}>{label}</button>)}
      </div>
      <Alert kind="success">{notice}</Alert>

      {tab === 'routes' && (
        <section className="card">
          <div className="row between"><h3>Mis rutas ({myRoutes.length})</h3><button className="btn sm" onClick={() => { setError(null); setEditing({ collection: 'routes', item: blank.routes }); }}>+ Nueva ruta</button></div>
          <table className="table">
            <thead><tr><th>Ruta</th><th>Puntos de interés</th><th>Precio</th><th /></tr></thead>
            <tbody>
              {myRoutes.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.name}</b><div className="small muted">{r.description}</div></td>
                  <td className="small">{r.poiIds.map((id) => state.pois.find((p) => p.id === id)?.name).join(' → ')}</td>
                  <td>{clp(r.price)}</td>
                  <td className="actions">
                    <button className="link" onClick={() => { setError(null); setEditing({ collection: 'routes', item: r }); }} aria-label={`Editar ${r.name}`}>Editar</button>
                    <button className="link danger" onClick={() => del('routes', r)} aria-label={`Eliminar ${r.name}`}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'pois' && (
        <section className="card">
          <div className="row between"><h3>Mis puntos de interés ({mine('pois').length})</h3><button className="btn sm" onClick={() => { setError(null); setEditing({ collection: 'pois', item: blank.pois }); }}>+ Nuevo lugar</button></div>
          <table className="table">
            <thead><tr><th>Lugar</th><th>Categoría</th><th>Idiomas</th><th /></tr></thead>
            <tbody>
              {mine('pois').map((p) => (
                <tr key={p.id}>
                  <td><b>{p.name}</b>{p.hidden && <span className="tag sm">oculto</span>}</td>
                  <td>{INTERESTS.find((i) => i.id === p.category)?.es}</td>
                  <td>{['es', 'en'].filter((l) => p.content[l]).join(' / ').toUpperCase()}</td>
                  <td className="actions">
                    <button className="link" onClick={() => { setError(null); setEditing({ collection: 'pois', item: p }); }} aria-label={`Editar ${p.name}`}>Editar</button>
                    <button className="link danger" onClick={() => del('pois', p)} aria-label={`Eliminar ${p.name}`}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'tours' && (
        <section className="card">
          <div className="row between"><h3>Mis tours ({mine('tours').length})</h3><button className="btn sm" onClick={() => { setError(null); setEditing({ collection: 'tours', item: blank.tours }); }}>+ Nuevo tour</button></div>
          <table className="table">
            <thead><tr><th>Tour</th><th>Horarios</th><th>Precio</th><th>Cupos</th><th /></tr></thead>
            <tbody>
              {mine('tours').map((x) => (
                <tr key={x.id}>
                  <td><b>{x.name}</b><div className="small muted">{state.routes.find((r) => r.id === x.routeId)?.name}</div></td>
                  <td>{x.schedule.join(', ')}</td>
                  <td>{clp(x.price)}</td>
                  <td>{x.capacity}</td>
                  <td className="actions">
                    <button className="link" onClick={() => { setError(null); setEditing({ collection: 'tours', item: x }); }} aria-label={`Editar ${x.name}`}>Editar</button>
                    <button className="link danger" onClick={() => del('tours', x)} aria-label={`Eliminar ${x.name}`}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'brand' && (
        <section className="card brand-grid">
          <form className="stack" onSubmit={saveBrand}>
            <label>Nombre comercial<input aria-label="Nombre comercial" value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value })} /></label>
            <label>Logo (emoji)<input aria-label="Logo" value={brand.logo} maxLength={4} onChange={(e) => setBrand({ ...brand, logo: e.target.value })} /></label>
            <label>Color de marca<input aria-label="Color de marca" type="color" value={brand.color} onChange={(e) => setBrand({ ...brand, color: e.target.value })} /></label>
            <button className="btn" type="submit">Guardar marca</button>
          </form>
          <div>
            <p className="small muted">Vista previa en la app del usuario:</p>
            <div className="route-card preview">
              <div className="row between"><h3>Ruta de ejemplo</h3><span className="op-chip" style={{ background: brand.color }}>{brand.logo} {brand.name}</span></div>
              <button className="btn sm" type="button" style={{ background: brand.color }}>Ver ruta</button>
            </div>
          </div>
        </section>
      )}

      {tab === 'alerts' && (
        <section className="card">
          <h3>Alertas SOS e incidencias ({alerts.length})</h3>
          {alerts.length === 0 && <p className="muted small">Sin alertas por ahora.</p>}
          <table className="table">
            <thead><tr><th>Tipo</th><th>Usuario</th><th>Detalle</th><th>Ubicación</th><th>Hora</th></tr></thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a.id}>
                  <td><span className={`tag ${a.k === 'SOS' ? 'red' : ''}`}>{a.k}</span></td>
                  <td>{a.userName}</td>
                  <td>{a.k === 'SOS' ? `Enviada a ${a.to}` : `${INCIDENT_KINDS.find((k) => k.id === a.kind)?.label}${a.description ? ': ' + a.description : ''}`}</td>
                  <td className="small">{a.lat.toFixed(4)}, {a.lng.toFixed(4)}</td>
                  <td className="small">{new Date(a.at).toLocaleTimeString('es-CL')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {editing && (
        <Modal title={editing.item.id ? 'Editar' : 'Crear'} onClose={() => setEditing(null)}>
          {editing.collection === 'routes' && <RouteForm item={editing.item} state={state} onSave={save('routes')} onCancel={() => setEditing(null)} error={error} />}
          {editing.collection === 'pois' && <PoiForm item={editing.item} onSave={save('pois')} onCancel={() => setEditing(null)} error={error} />}
          {editing.collection === 'tours' && <TourForm item={editing.item} routes={myRoutes} onSave={save('tours')} onCancel={() => setEditing(null)} error={error} />}
        </Modal>
      )}
    </div>
  );
}
