import { Navigate, Route, Routes, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from './store/AppStore';
import { t } from './lib/i18n';
import SosButton from './components/SosButton';
import Login from './pages/Login';
import ProfileForm from './pages/ProfileForm';
import Home from './pages/Home';
import RouteDetail from './pages/RouteDetail';
import PoiDetail from './pages/PoiDetail';
import Discover from './pages/Discover';
import Reserve from './pages/Reserve';
import Achievements from './pages/Achievements';
import Profile from './pages/Profile';
import OperatorPanel from './pages/OperatorPanel';
import AdminReports from './pages/AdminReports';

function homeFor(user) {
  if (!user) return '/login';
  if (user.role === 'operador') return '/operador';
  if (user.role === 'admin') return '/gerencia';
  if (!user.profile) return '/onboarding';
  return '/rutas';
}

function UserShell({ children }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== 'usuario') return <Navigate to={homeFor(currentUser)} replace />;
  if (!currentUser.profile) return <Navigate to="/onboarding" replace />;
  const lang = currentUser.profile.language;
  const items = [
    ['/rutas', '🗺️', t(lang, 'routes')],
    ['/descubre', '🧭', t(lang, 'discover')],
    ['/reservar', '🚲', t(lang, 'reserve')],
    ['/logros', '🏅', t(lang, 'achievements')],
    ['/perfil', '👤', t(lang, 'profile')],
  ];
  return (
    <div className="phone">
      <header className="topbar">
        <span className="brand-mark">🚲 Bike Orange <b>Tour</b></span>
      </header>
      <main className="screen">{children}</main>
      <SosButton />
      <nav className="bottom-nav" aria-label="Navegación principal">
        {items.map(([to, icon, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
            <span aria-hidden="true">{icon}</span>{label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

function RoleShell({ role, children }) {
  const { currentUser, actions } = useApp();
  const nav = useNavigate();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== role) return <Navigate to={homeFor(currentUser)} replace />;
  return (
    <div className="desk">
      <header className="desk-top">
        <span className="brand-mark">🚲 Bike Orange <b>Tour</b> · {role === 'operador' ? 'Panel de operador' : 'Gerencia'}</span>
        <span className="row gap">
          <span className="muted">{currentUser.name}</span>
          <button className="btn ghost sm" onClick={() => { actions.logout(); nav('/login'); }}>Cerrar sesión</button>
        </span>
      </header>
      <main className="desk-main">{children}</main>
    </div>
  );
}

function Onboarding() {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  return (
    <div className="phone">
      <header className="topbar"><span className="brand-mark">🚲 Bike Orange <b>Tour</b></span></header>
      <main className="screen"><ProfileForm onboarding /></main>
    </div>
  );
}

export default function App() {
  const { currentUser } = useApp();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={homeFor(currentUser)} replace />} />
      <Route path="/login" element={currentUser ? <Navigate to={homeFor(currentUser)} replace /> : <Login />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/rutas" element={<UserShell><Home /></UserShell>} />
      <Route path="/ruta/:id" element={<UserShell><RouteDetail /></UserShell>} />
      <Route path="/lugar/:id" element={<UserShell><PoiDetail /></UserShell>} />
      <Route path="/descubre" element={<UserShell><Discover /></UserShell>} />
      <Route path="/reservar" element={<UserShell><Reserve /></UserShell>} />
      <Route path="/logros" element={<UserShell><Achievements /></UserShell>} />
      <Route path="/perfil" element={<UserShell><Profile /></UserShell>} />
      <Route path="/operador" element={<RoleShell role="operador"><OperatorPanel /></RoleShell>} />
      <Route path="/gerencia" element={<RoleShell role="admin"><AdminReports /></RoleShell>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
