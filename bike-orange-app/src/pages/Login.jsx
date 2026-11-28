// RF-01 Registro e inicio de sesión (correo electrónico o cuenta de Google).
import { useState } from 'react';
import { useApp } from '../store/AppStore';
import { Alert } from '../components/ui';
import { DEMO_PASSWORD } from '../data/mockData';

const DEMOS = [
  ['turista@demo.cl', 'Turista'],
  ['ciudadano@demo.cl', 'Ciudadano'],
  ['operador@demo.cl', 'Operador'],
  ['admin@demo.cl', 'Gerencia'],
];

export default function Login() {
  const { actions } = useApp();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const r = mode === 'login' ? actions.login(form.email, form.password) : actions.register(form);
    if (!r.ok) setError(r.error);
  };

  return (
    <div className="phone">
      <main className="screen login">
        <div className="hero">
          <div className="hero-logo">🚲</div>
          <h1>Bike Orange <span>Tour</span></h1>
          <p>Recorre Santiago a tu ritmo: libre, interactivo y en bicicleta.</p>
        </div>

        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'login'} onClick={() => { setMode('login'); setError(null); }}>Iniciar sesión</button>
          <button role="tab" aria-selected={mode === 'register'} onClick={() => { setMode('register'); setError(null); }}>Crear cuenta</button>
        </div>

        <form className="stack card" onSubmit={submit} noValidate>
          {mode === 'register' && (
            <label>Nombre<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
          )}
          <label>Correo electrónico<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
          <label>Contraseña<input type="password" value={form.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
          <Alert>{error}</Alert>
          <button className="btn" type="submit">{mode === 'login' ? 'Ingresar' : 'Registrarme'}</button>
          <div className="divider"><span>o</span></div>
          <button type="button" className="btn google" onClick={() => actions.loginWithGoogle()}>
            <b className="g">G</b> Continuar con Google
          </button>
        </form>

        <div className="card demo">
          <p className="small"><b>Cuentas de prueba</b> (contraseña <code>{DEMO_PASSWORD}</code>):</p>
          <div className="chips">
            {DEMOS.map(([email, label]) => (
              <button key={email} className="chip" onClick={() => actions.login(email, DEMO_PASSWORD)}>{label}</button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
