// RF-10 Asistencia y seguridad: botón SOS y reporte de incidencias.
import { useState } from 'react';
import { useApp } from '../store/AppStore';
import { Modal, Alert } from './ui';
import { usePosition } from '../store/position';

const KINDS = [
  { id: 'falla', label: 'Falla mecánica' },
  { id: 'accidente', label: 'Accidente' },
  { id: 'bloqueada', label: 'Ruta bloqueada' },
];

export default function SosButton() {
  const { actions, currentUser } = useApp();
  const position = usePosition();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('sos');
  const [recipient, setRecipient] = useState('operador');
  const [kind, setKind] = useState('');
  const [desc, setDesc] = useState('');
  const [msg, setMsg] = useState(null);

  const close = () => { setOpen(false); setMsg(null); };

  const send = () => {
    const r = actions.sendAlert({ recipient, position });
    setMsg({ kind: 'success', text: `Alerta enviada a ${r.alert.to} con tu ubicación (${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}). Te contactaremos de inmediato.` });
  };
  const report = (e) => {
    e.preventDefault();
    const r = actions.reportIncident({ kind, description: desc, position });
    if (!r.ok) return setMsg({ kind: 'error', text: r.error });
    setMsg({ kind: 'success', text: 'Incidencia reportada. El operador fue notificado.' });
    setKind(''); setDesc('');
  };

  return (
    <>
      <button className="sos-fab" aria-label="Asistencia SOS" onClick={() => setOpen(true)}>SOS</button>
      {open && (
        <Modal title="Asistencia y seguridad" onClose={close}>
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'sos'} onClick={() => { setTab('sos'); setMsg(null); }}>Pedir ayuda</button>
            <button role="tab" aria-selected={tab === 'inc'} onClick={() => { setTab('inc'); setMsg(null); }}>Reportar incidencia</button>
          </div>
          <p className="muted small">Tu ubicación actual: {position.lat.toFixed(4)}, {position.lng.toFixed(4)}</p>
          {tab === 'sos' ? (
            <div className="stack">
              <fieldset className="stack">
                <legend>Enviar mi ubicación a:</legend>
                <label className="radio"><input type="radio" name="rcp" checked={recipient === 'operador'} onChange={() => setRecipient('operador')} /> Central del operador</label>
                <label className="radio"><input type="radio" name="rcp" checked={recipient === 'contacto'} onChange={() => setRecipient('contacto')} /> Mi contacto de emergencia ({currentUser?.profile?.emergencyContact || 'no definido'})</label>
              </fieldset>
              <button className="btn danger" onClick={send}>Enviar alerta con mi ubicación</button>
            </div>
          ) : (
            <form className="stack" onSubmit={report}>
              <label>Tipo de incidencia
                <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Tipo de incidencia">
                  <option value="">Selecciona…</option>
                  {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
                </select>
              </label>
              <label>Descripción
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} aria-label="Descripción de la incidencia" />
              </label>
              <button className="btn" type="submit">Enviar reporte</button>
            </form>
          )}
          <Alert kind={msg?.kind}>{msg?.text}</Alert>
          <a className="btn ghost" href="tel:131">Llamar a emergencias (131)</a>
        </Modal>
      )}
    </>
  );
}

export const INCIDENT_KINDS = KINDS;
