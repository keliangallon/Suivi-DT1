import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../state/AppContext.jsx';
import { Badge, Card, EmptyState, OriginBadge, PageHeader } from '../ui/components.jsx';
import Icon from '../ui/Icon.jsx';
import { EVENT_TYPES, buildTimeline } from '../domain/timeline.js';
import { SENSOR_KEYS } from '../domain/indicators.js';
import { OP_LABELS } from '../domain/goals.js';
import { formatDate, formatPeriod } from '../domain/dates.js';

function Kv({ items }) {
  return (
    <dl className="kv">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function EventBody({ ev }) {
  const { label, fmt, prefs } = useApp();
  const sensorKeys = prefs.indicators.order.filter((k) => SENSOR_KEYS.includes(k));
  const p = ev.payload;

  switch (ev.type) {
    case 'sensor':
      return (
        <>
          <Kv items={sensorKeys.map((k) => [k === 'gmi' ? `${label(k)} (estimation)` : label(k), fmt(k, p[k] ?? null)])} />
          <p className="muted small">
            Période analysée : {formatPeriod(p.measuredFrom, p.measuredTo)}
            {p.coveragePct != null && ` · couverture ${p.coveragePct} %`} · saisi le {formatDate(p.enteredAt)}
          </p>
        </>
      );
    case 'gmi':
      return (
        <>
          <div className="row">
            <OriginBadge origin="sensor-estimate" />
          </div>
          <Kv
            items={[
              [`${label('gmi')} (estimation capteur)`, fmt('gmi', p.value)],
              ['Date de l’estimation', formatDate(p.date)],
              ['Période analysée', p.periodDays ? formatPeriod(p.measuredFrom, p.date) : 'Non précisée'],
              ['Saisie le', formatDate(p.enteredAt)],
            ]}
          />
        </>
      );
    case 'lab':
      return (
        <>
          <div className="row">
            <OriginBadge origin="lab" />
          </div>
          <Kv items={[[label('hba1c'), fmt('hba1c', p.hba1c)], ['Date de la prise de sang', formatDate(p.date)], ['Saisie le', formatDate(p.enteredAt)]]} />
        </>
      );
    case 'reference': {
      const items = [];
      if (p.lab) items.push([`${label('hba1c')} (laboratoire)`, fmt('hba1c', p.lab.hba1c)]);
      if (p.report) {
        items.push([label('tir'), fmt('tir', p.report.tir ?? null)]);
        items.push([`${label('gmi')} (estimation capteur)`, fmt('gmi', p.report.gmi ?? null)]);
      }
      return (
        <>
          <p className="muted small">Cette référence sert de point de comparaison sur le tableau de bord.</p>
          {items.length > 0 && <Kv items={items} />}
        </>
      );
    }
    case 'observation':
      return <p>{p.text}</p>;
    case 'goal':
      return (
        <Kv
          items={[
            ['Cible', `${OP_LABELS[p.op]} ${fmt(p.metric, p.value)}`],
            ['Mesures consécutives requises', String(p.requiredConsecutive ?? 1)],
            ['Échéance', p.deadline ? formatDate(p.deadline) : 'Aucune'],
          ]}
        />
      );
    case 'treatment':
      return (
        <p className="small">
          {p.version.ratios.map((r) => `${r.from}–${r.to} : ${r.value}`).join(' · ')}
          <br />
          <span className="muted">Les valeurs précédentes sont conservées dans « Mon traitement ».</span>
        </p>
      );
    default:
      return null;
  }
}

export default function Historique() {
  const { dataset } = useApp();
  const [filter, setFilter] = useState('all');
  const events = useMemo(() => (dataset ? buildTimeline(dataset) : []), [dataset]);
  if (!dataset) return <p className="muted">Chargement…</p>;

  const shown = filter === 'all' ? events : events.filter((e) => e.type === filter);
  const types = Object.keys(EVENT_TYPES).filter((t) => events.some((e) => e.type === t));

  return (
    <>
      <PageHeader title="Historique" subtitle="Votre chronologie personnelle, du plus récent au plus ancien.">
        <div className="row">
          <Link to="/saisie/observation" className="btn btn-secondary btn-small">
            <Icon name="note" size={16} /> Ajouter une observation
          </Link>
          <Link to="/saisie/reference" className="btn btn-secondary btn-small">
            <Icon name="calendar" size={16} /> Ajouter une référence médicale
          </Link>
        </div>
      </PageHeader>

      {events.length === 0 ? (
        <Card>
          <EmptyState icon="history" title="Votre historique est vide">
            Il se construira au fil de vos bilans, rendez-vous et observations.
          </EmptyState>
        </Card>
      ) : (
        <>
          <div className="tabs" role="group" aria-label="Filtrer la chronologie">
            <button type="button" className={`tab ${filter === 'all' ? 'is-on' : ''}`} onClick={() => setFilter('all')}>
              Tout
            </button>
            {types.map((t) => (
              <button key={t} type="button" className={`tab ${filter === t ? 'is-on' : ''}`} onClick={() => setFilter(t)}>
                {EVENT_TYPES[t].label}
              </button>
            ))}
          </div>

          <ol className="timeline">
            {shown.map((ev) => (
              <li key={ev.id}>
                <details className="event">
                  <summary>
                    <Icon name={EVENT_TYPES[ev.type].icon} className="event-icon" />
                    <span>
                      <span className="event-title">{ev.title}</span>
                      <br />
                      <span className="event-date">
                        {formatDate(ev.date)}
                        {ev.subtitle && ` · ${ev.subtitle}`}
                      </span>
                    </span>
                    <Icon name="chevron" className="chev" />
                  </summary>
                  <div className="event-body">
                    <EventBody ev={ev} />
                    {ev.related.length > 0 && (
                      <div className="related">
                        {ev.related.map((r) => (
                          <span key={r}>↳ {r}</span>
                        ))}
                      </div>
                    )}
                    <div>
                      <Badge tone="amber">{ev.userEntry ? 'Saisie de démonstration' : 'Donnée fictive'}</Badge>
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
