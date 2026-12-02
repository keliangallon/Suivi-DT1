import Icon from './Icon.jsx';
import { Badge } from './components.jsx';
import { useApp } from '../state/AppContext.jsx';
import { evaluateGoal, OP_LABELS } from '../domain/goals.js';
import { formatDate, formatDueIn } from '../domain/dates.js';

/** Un objectif et sa progression. Une valeur ponctuelle conforme ne suffit pas à le valider. */
export function GoalRow({ goal, dataset }) {
  const { todayISO, fmt } = useApp();
  const ev = evaluateGoal(goal, dataset, todayISO);
  const pct = ev.state === 'nodata' ? 0 : Math.round((ev.count / ev.required) * 100);
  const target = `${OP_LABELS[goal.op]} ${fmt(goal.metric, goal.value)}${
    ev.required > 1 ? ` sur ${ev.required} mesures consécutives` : ''
  }`;

  let deadline = null;
  if (goal.deadline) {
    deadline =
      ev.deadlineDays >= 0
        ? `Échéance : ${formatDate(goal.deadline)} (${formatDueIn(ev.deadlineDays)})`
        : `Échéance du ${formatDate(goal.deadline)} dépassée — à réévaluer à votre rythme`;
  }

  return (
    <div className="stack" style={{ gap: '0.45rem' }}>
      <div className="row-between">
        <strong>{goal.title}</strong>
        {ev.state === 'achieved' && <Badge tone="green">Atteint</Badge>}
      </div>
      <div className="muted small">Cible : {target}</div>
      {ev.state === 'nodata' ? (
        <div className="muted small">Pas encore de mesure pour évaluer cet objectif.</div>
      ) : (
        <>
          <div
            className={`progress ${ev.state === 'achieved' ? 'is-done' : ''}`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={ev.required}
            aria-valuenow={ev.count}
            aria-label={`${ev.count} mesure(s) conforme(s) sur ${ev.required}`}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
          <div className="small">
            {ev.count} mesure{ev.count > 1 ? 's' : ''} conforme{ev.count > 1 ? 's' : ''} sur {ev.required} requise
            {ev.required > 1 ? 's' : ''}
            <span className="muted">
              {' '}
              · dernière valeur : {fmt(goal.metric, ev.latest.value)} ({formatDate(ev.latest.date)})
            </span>
          </div>
          {ev.state === 'inProgress' && ev.required > 1 && (
            <div className="muted small">Une valeur isolée ne suffit pas : l’objectif se valide dans la durée.</div>
          )}
        </>
      )}
      {deadline && <div className="muted small">{deadline}</div>}
    </div>
  );
}

const KIND_ICON = { prescription: 'note', emergency: 'flag', device: 'sensor', stock: 'drop' };

/** Une échéance issue de « Mon traitement » (jamais alarmiste). */
export function DeadlineRow({ item }) {
  return (
    <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: '0.7rem' }}>
      <Icon name={KIND_ICON[item.kind] ?? 'info'} className="card-icon" />
      <div className="stack" style={{ gap: '0.15rem' }}>
        <strong>{item.title}</strong>
        {item.state === 'overdue' && (
          <span className="small muted">
            Échéance du {formatDate(item.dueDate)} dépassée <Badge tone="amber">À vérifier</Badge>
          </span>
        )}
        {item.state === 'soon' && (
          <span className="small muted">
            {formatDueIn(item.daysLeft)} · {formatDate(item.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}
