import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { t } from '../lib/i18n';
import ProfileForm from './ProfileForm';

export default function Profile() {
  const { currentUser, actions } = useApp();
  const nav = useNavigate();
  const lang = currentUser.profile.language;
  return (
    <div className="stack">
      <div className="card row gap">
        <div className="avatar">{currentUser.name[0]}</div>
        <div>
          <b>{currentUser.name}</b>
          <div className="muted small">{currentUser.email} · {currentUser.provider === 'google' ? 'Cuenta Google' : 'Correo'}</div>
          <span className="tag">{currentUser.profile.type === 'turista' ? '🧳 Turista' : '🏙️ Ciudadano'}</span>
        </div>
      </div>
      <ProfileForm />
      <button className="btn ghost" onClick={() => { actions.logout(); nav('/login'); }}>{t(lang, 'logout')}</button>
      <button className="btn ghost sm" onClick={() => { actions.reset(); nav('/login'); }}>Restablecer datos de demostración</button>
    </div>
  );
}
