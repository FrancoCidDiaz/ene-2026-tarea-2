// Mapa esquemático de Santiago en SVG (sin dependencias externas ni conexión a internet).
const BOUNDS = { north: -33.418, south: -33.492, west: -70.692, east: -70.612 };
const W = 300;
const H = 300;

export function project({ lat, lng }) {
  const x = ((lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * W;
  const y = ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * H;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

const RIVER = [[-33.4285, -70.692], [-33.4305, -70.670], [-33.4330, -70.655], [-33.4345, -70.645], [-33.4330, -70.636], [-33.4270, -70.625], [-33.4220, -70.612]];
const ALAMEDA = [[-33.4440, -70.692], [-33.4430, -70.660], [-33.4410, -70.645], [-33.4372, -70.6345], [-33.4290, -70.612]];
const line = (pts) => pts.map(([lat, lng]) => project({ lat, lng }).join(',')).join(' ');

export default function MapView({ pois = [], stations = [], path = [], position = null, highlight = [], onSelectStation, selectedStationId, height = 260 }) {
  return (
    <svg className="map" viewBox={`0 0 ${W} ${H}`} style={{ maxHeight: height * 1.6 }} role="img" aria-label="Mapa de Santiago">
      <rect width={W} height={H} fill="#F3EFE7" />
      {/* Parque Metropolitano */}
      <ellipse cx={project({ lat: -33.424, lng: -70.632 })[0]} cy={project({ lat: -33.424, lng: -70.632 })[1]} rx="26" ry="16" fill="#D7E8C8" />
      <polyline points={line(RIVER)} fill="none" stroke="#9CC6E0" strokeWidth="6" strokeLinecap="round" />
      <polyline points={line(ALAMEDA)} fill="none" stroke="#D9D2C5" strokeWidth="5" strokeLinecap="round" />
      <text x="6" y={project({ lat: -33.4305, lng: -70.67 })[1] - 6} fontSize="8" fill="#5C88A8">Río Mapocho</text>
      <text x="6" y={project({ lat: -33.4440, lng: -70.69 })[1] + 12} fontSize="8" fill="#8A8173">Alameda</text>

      {path.length > 1 && (
        <polyline data-testid="route-path" points={path.map((p) => project(p).join(',')).join(' ')} fill="none" stroke="var(--brand)" strokeWidth="3" strokeDasharray="6 3" strokeLinecap="round" />
      )}

      {stations.map((s) => {
        const [x, y] = project(s);
        const selected = s.id === selectedStationId;
        return (
          <g key={s.id} role="button" aria-label={`${s.name}: ${s.available} bicicletas disponibles`} tabIndex={0}
            onClick={() => onSelectStation && onSelectStation(s.id)} style={{ cursor: onSelectStation ? 'pointer' : 'default' }}>
            <rect x={x - 9} y={y - 9} width="18" height="18" rx="4" fill={s.available > 0 ? '#2E7D32' : '#9E9E9E'} stroke={selected ? '#111' : '#fff'} strokeWidth={selected ? 2.5 : 1.5} />
            <text x={x} y={y + 3.5} fontSize="9" fontWeight="700" textAnchor="middle" fill="#fff">{s.available}</text>
          </g>
        );
      })}

      {pois.map((p) => {
        const [x, y] = project(p);
        const on = highlight.includes(p.id);
        return (
          <g key={p.id} aria-label={p.name}>
            <circle cx={x} cy={y} r={on ? 7 : 5} fill={on ? 'var(--brand)' : '#fff'} stroke="var(--brand)" strokeWidth="2" />
            {on && <text x={x} y={y + 3} fontSize="8" fontWeight="700" textAnchor="middle" fill="#fff">{highlight.indexOf(p.id) + 1}</text>}
          </g>
        );
      })}

      {position && (() => {
        const [x, y] = project(position);
        return (
          <g data-testid="user-position">
            <circle cx={x} cy={y} r="10" fill="#1E88E5" opacity="0.25" />
            <circle cx={x} cy={y} r="5" fill="#1E88E5" stroke="#fff" strokeWidth="2" />
          </g>
        );
      })()}
    </svg>
  );
}
