// RF-04 Contenido interactivo de puntos de interés (texto, imágenes, audioguía, historia; ES/EN).
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { INTERESTS } from '../data/mockData';
import { t } from '../lib/i18n';
import { ImageCard, Alert } from '../components/ui';
import ReviewSection from '../components/ReviewSection';
import { usePosition } from '../store/position';
import { distanceMeters } from '../lib/geo';

export default function PoiDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { state, actions, currentUser } = useApp();
  const position = usePosition();
  const poi = state.pois.find((p) => p.id === id);
  const [lang, setLang] = useState(currentUser.profile.language || 'es');
  const [imgIdx, setImgIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => () => { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); }, []);

  if (!poi) return <p>Lugar no encontrado. <Link to="/rutas">Volver</Link></p>;
  const category = INTERESTS.find((i) => i.id === poi.category);
  const text = poi.content[lang] || poi.content.es;
  const history = poi.history?.[lang];
  const distance = Math.round(distanceMeters(position, poi));
  const checked = (currentUser.checkins || []).some((c) => c.poiId === poi.id);

  const toggleAudio = () => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    if (!synth || typeof window.SpeechSynthesisUtterance === 'undefined') {
      setMsg({ kind: 'error', text: 'Tu navegador no permite reproducir la audioguía.' });
      return;
    }
    if (playing) { synth.cancel(); setPlaying(false); return; }
    const u = new window.SpeechSynthesisUtterance(`${poi.name}. ${text} ${history || ''}`);
    u.lang = lang === 'en' ? 'en-US' : 'es-CL';
    u.onend = () => setPlaying(false);
    synth.cancel();
    synth.speak(u);
    setPlaying(true);
  };

  const checkin = () => {
    const r = actions.checkin(poi.id, position);
    setMsg(r.ok ? { kind: 'success', text: `Check-in realizado en ${poi.name}. +10 puntos` } : { kind: 'error', text: r.error });
  };

  return (
    <div className="stack">
      <button className="link small" onClick={() => nav(-1)}>← Volver</button>
      <div className="carousel">
        <ImageCard image={poi.images[imgIdx]} alt={`Imagen ${imgIdx + 1} de ${poi.name}`} height={170} />
        <div className="carousel-ctrl">
          <button className="icon-btn" aria-label="Imagen anterior" onClick={() => setImgIdx((i) => (i - 1 + poi.images.length) % poi.images.length)}>‹</button>
          <span className="small">{imgIdx + 1} / {poi.images.length}</span>
          <button className="icon-btn" aria-label="Imagen siguiente" onClick={() => setImgIdx((i) => (i + 1) % poi.images.length)}>›</button>
        </div>
      </div>

      <div className="row between">
        <h2>{poi.name}</h2>
        <div className="lang-switch" role="group" aria-label={t(lang, 'language')}>
          <button aria-pressed={lang === 'es'} onClick={() => setLang('es')}>ES</button>
          <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
        </div>
      </div>
      <div className="row gap">
        <span className="tag">{category.icon} {category[lang]}</span>
        {poi.hidden && <span className="tag">🔎 {lang === 'en' ? 'Hidden gem' : 'Lugar oculto'}</span>}
        <span className="muted small">a {distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} m`}</span>
      </div>

      <p data-testid="poi-text">{text}</p>
      {history && <div className="card history"><b>📜 {t(lang, 'history')}:</b> {history}</div>}

      <button className="btn ghost" onClick={toggleAudio} aria-pressed={playing}>
        {playing ? `⏹ ${t(lang, 'stopAudio')}` : `🎧 ${t(lang, 'audioguide')}`}
      </button>
      <button className="btn" onClick={checkin} disabled={checked}>{checked ? '✔ Check-in realizado' : `📍 ${t(lang, 'checkin')}`}</button>
      <Alert kind={msg?.kind}>{msg?.text}</Alert>

      <ReviewSection targetType="poi" targetId={poi.id} title={t(lang, 'reviews')} />
    </div>
  );
}
