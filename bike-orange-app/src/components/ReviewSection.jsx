// RF-08 Valoración de experiencias (rutas, tours y puntos de interés).
import { useState } from 'react';
import { useApp } from '../store/AppStore';
import { Stars, Alert, avgRating } from './ui';

export default function ReviewSection({ targetType, targetId, title = 'Opiniones' }) {
  const { state, actions } = useApp();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState(null);
  const list = state.reviews.filter((r) => r.targetType === targetType && r.targetId === targetId).slice().reverse();
  const { avg, count } = avgRating(state.reviews, targetType, targetId);

  const submit = (e) => {
    e.preventDefault();
    const res = actions.addReview({ targetType, targetId, rating, comment });
    if (!res.ok) return setMsg({ kind: 'error', text: res.error });
    setMsg({ kind: 'success', text: '¡Gracias! Tu opinión fue publicada.' });
    setRating(0);
    setComment('');
  };

  return (
    <section className="card" aria-label={title}>
      <div className="row between">
        <h3>{title}</h3>
        <span className="muted" data-testid={`avg-${targetId}`}>{count ? `${avg} ★ (${count})` : 'Sin opiniones'}</span>
      </div>
      <form onSubmit={submit} className="stack">
        <Stars value={rating} onChange={setRating} label="Tu calificación" />
        <textarea aria-label="Comentario" placeholder="Cuéntanos tu experiencia (opcional)" value={comment} onChange={(e) => setComment(e.target.value)} rows={2} />
        <Alert kind={msg?.kind}>{msg?.text}</Alert>
        <button className="btn" type="submit">Publicar opinión</button>
      </form>
      <ul className="reviews">
        {list.map((r) => (
          <li key={r.id}>
            <div className="row between"><strong>{r.userName}</strong><Stars value={r.rating} size={14} /></div>
            {r.comment && <p>{r.comment}</p>}
            <small className="muted">{r.date}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
