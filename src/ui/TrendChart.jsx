import { parseISO, formatDate } from '../domain/dates.js';

// Graphique sobre en SVG. Chaque série a un style distinct (forme du marqueur + trait),
// pour que le GMI (estimation) et l'HbA1c biologique ne soient JAMAIS confondus : la
// distinction ne repose pas que sur la couleur.
//
// series : [{ id, label, points:[{date:'AAAA-MM-JJ', value:number}], marker:'circle'|'square', dashed?:boolean, color }]

const W = 640;
const H = 230;
const M = { top: 16, right: 16, bottom: 34, left: 46 };

export default function TrendChart({ series, formatY = (v) => String(v), yLabel, caption }) {
  const all = series.flatMap((s) => s.points);
  if (all.length === 0) {
    return <div className="chart-empty muted">Pas encore de données à afficher.</div>;
  }

  const xs = all.map((p) => parseISO(p.date).getTime());
  const ys = all.map((p) => p.value);
  let xMin = Math.min(...xs);
  let xMax = Math.max(...xs);
  if (xMin === xMax) {
    xMin -= 15 * 86400000;
    xMax += 15 * 86400000;
  }
  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);
  const pad = (yMax - yMin || 1) * 0.2;
  yMin -= pad;
  yMax += pad;

  const px = (t) => M.left + ((t - xMin) / (xMax - xMin)) * (W - M.left - M.right);
  const py = (v) => H - M.bottom - ((v - yMin) / (yMax - yMin)) * (H - M.top - M.bottom);

  const yTicks = [0, 1, 2, 3].map((i) => yMin + ((yMax - yMin) * i) / 3);
  const xTicks = [xMin, (xMin + xMax) / 2, xMax];
  const fmtX = (t) =>
    new Date(t).toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={caption ?? 'Graphique'} className="chart-svg">
        {yTicks.map((v, i) => (
          <g key={i}>
            <line x1={M.left} x2={W - M.right} y1={py(v)} y2={py(v)} className="chart-grid" />
            <text x={M.left - 8} y={py(v) + 4} textAnchor="end" className="chart-axis">
              {formatY(v)}
            </text>
          </g>
        ))}
        {xTicks.map((t, i) => (
          <text key={i} x={px(t)} y={H - 10} textAnchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'} className="chart-axis">
            {fmtX(t)}
          </text>
        ))}
        {yLabel && (
          <text x={M.left} y={10} className="chart-axis">
            {yLabel}
          </text>
        )}
        {series.map((s) => {
          const pts = [...s.points].sort((a, b) => a.date.localeCompare(b.date));
          const d = pts.map((p, i) => `${i ? 'L' : 'M'}${px(parseISO(p.date).getTime())},${py(p.value)}`).join(' ');
          return (
            <g key={s.id} style={{ color: s.color }}>
              {pts.length > 1 && (
                <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray={s.dashed ? '6 5' : undefined} />
              )}
              {pts.map((p, i) => {
                const cx = px(parseISO(p.date).getTime());
                const cy = py(p.value);
                return s.marker === 'square' ? (
                  <rect key={`${p.date}-${i}`} x={cx - 5} y={cy - 5} width="10" height="10" fill="currentColor">
                    <title>{`${s.label} — ${formatDate(p.date)} : ${formatY(p.value)}`}</title>
                  </rect>
                ) : (
                  <circle key={`${p.date}-${i}`} cx={cx} cy={cy} r="5" fill="#fff" stroke="currentColor" strokeWidth="2.5">
                    <title>{`${s.label} — ${formatDate(p.date)} : ${formatY(p.value)}`}</title>
                  </circle>
                );
              })}
            </g>
          );
        })}
      </svg>
      <figcaption className="chart-legend">
        {series.map((s) => (
          <span key={s.id} className="legend-item" style={{ color: s.color }}>
            <svg width="26" height="12" aria-hidden="true">
              <line x1="0" x2="26" y1="6" y2="6" stroke="currentColor" strokeWidth="2" strokeDasharray={s.dashed ? '5 4' : undefined} />
              {s.marker === 'square' ? (
                <rect x="8" y="1" width="10" height="10" fill="currentColor" />
              ) : (
                <circle cx="13" cy="6" r="4.5" fill="#fff" stroke="currentColor" strokeWidth="2.5" />
              )}
            </svg>
            <span className="legend-text">{s.label}</span>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
