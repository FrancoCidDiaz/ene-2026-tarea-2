import { useEffect } from 'react';

export function Stars({ value = 0, onChange, size = 22, label = 'Calificación' }) {
  return (
    <div className="stars" role={onChange ? 'radiogroup' : 'img'} aria-label={onChange ? label : `${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} estrella${n > 1 ? 's' : ''}`}
            className={n <= value ? 'star on' : 'star'} style={{ fontSize: size }} onClick={() => onChange(n)}>★</button>
        ) : (
          <span key={n} className={n <= Math.round(value) ? 'star on' : 'star'} style={{ fontSize: size }}>★</span>
        ))}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" aria-label="Cerrar" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Alert({ kind = 'error', children }) {
  if (!children) return null;
  return <div className={`alert ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</div>;
}

export function ImageCard({ image, alt, height = 150 }) {
  return (
    <div className="img-card" role="img" aria-label={alt} style={{ height, background: `linear-gradient(135deg, ${image.from}, ${image.to})` }}>
      <span>{image.emoji}</span>
    </div>
  );
}

export function avgRating(reviews, type, id) {
  const r = reviews.filter((x) => x.targetType === type && x.targetId === id);
  if (!r.length) return { avg: 0, count: 0 };
  return { avg: Math.round((r.reduce((s, x) => s + x.rating, 0) / r.length) * 10) / 10, count: r.length };
}
