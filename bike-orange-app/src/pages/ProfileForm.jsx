// RF-01 Definición del perfil: tipo de usuario, idioma, intereses y nivel.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { INTERESTS, LEVELS } from '../data/mockData';
import { Alert } from '../components/ui';

export default function ProfileForm({ onboarding = false }) {
  const { currentUser, actions } = useApp();
  const nav = useNavigate();
  const p = currentUser.profile || {};
  const [type, setType] = useState(p.type || '');
  const [language, setLanguage] = useState(p.language || 'es');
  const [interests, setInterests] = useState(p.interests || []);
  const [level, setLevel] = useState(p.level || 'principiante');
  const [emergencyContact, setEmergency] = useState(p.emergencyContact || '');
  const [msg, setMsg] = useState(null);

  const toggle = (id) => setInterests((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));

  const submit = (e) => {
    e.preventDefault();
    const r = actions.saveProfile({ type, language, interests, level, emergencyContact });
    if (!r.ok) return setMsg({ kind: 'error', text: r.error });
    if (onboarding) nav('/rutas');
    else setMsg({ kind: 'success', text: 'Perfil actualizado.' });
  };

  return (
    <form className="stack" onSubmit={submit}>
      {onboarding && (
        <div>
          <h2>¡Bienvenido/a, {currentUser.name}!</h2>
          <p className="muted">Cuéntanos sobre ti para recomendarte las mejores rutas.</p>
        </div>
      )}

      <fieldset className="card stack">
        <legend>¿Cómo vas a recorrer Santiago?</legend>
        <div className="choice-grid">
          <button type="button" className={`choice ${type === 'turista' ? 'on' : ''}`} aria-pressed={type === 'turista'} onClick={() => setType('turista')}>
            <span>🧳</span><b>Turista</b><small>Quiero ver lo típico de forma entretenida</small>
          </button>
          <button type="button" className={`choice ${type === 'ciudadano' ? 'on' : ''}`} aria-pressed={type === 'ciudadano'} onClick={() => setType('ciudadano')}>
            <span>🏙️</span><b>Ciudadano</b><small>Quiero salir de mi rutina y conocer lo diferente</small>
          </button>
        </div>
      </fieldset>

      <fieldset className="card stack">
        <legend>Idioma preferido</legend>
        <select aria-label="Idioma preferido" value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="es">Español</option>
          <option value="en">English</option>
        </select>
      </fieldset>

      <fieldset className="card stack">
        <legend>Intereses</legend>
        <div className="chips">
          {INTERESTS.map((i) => (
            <button type="button" key={i.id} className={`chip ${interests.includes(i.id) ? 'on' : ''}`} aria-pressed={interests.includes(i.id)} onClick={() => toggle(i.id)}>
              {i.icon} {i.es}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="card stack">
        <legend>Nivel de experiencia en bicicleta</legend>
        <select aria-label="Nivel de experiencia" value={level} onChange={(e) => setLevel(e.target.value)}>
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.es}</option>)}
        </select>
      </fieldset>

      <fieldset className="card stack">
        <legend>Contacto de emergencia (opcional)</legend>
        <input aria-label="Contacto de emergencia" placeholder="+56 9 ..." value={emergencyContact} onChange={(e) => setEmergency(e.target.value)} />
      </fieldset>

      <Alert kind={msg?.kind}>{msg?.text}</Alert>
      <button className="btn" type="submit">{onboarding ? 'Comenzar a explorar' : 'Guardar perfil'}</button>
    </form>
  );
}
