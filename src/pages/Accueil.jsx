import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../state/AppContext.jsx';
import { Card, PageHeader, OriginBadge, PendingButton, EmptyState, Delta } from '../ui/components.jsx';
import { GoalRow, DeadlineRow } from '../ui/rows.jsx';
import Icon from '../ui/Icon.jsx';
import { getIndicator } from '../domain/indicators.js';
import { getFreshness } from '../domain/freshness.js';
import { getLatestGmi } from '../domain/gmi.js';
import { computeComparison, sortByDateDesc, sortReports } from '../domain/comparison.js';
import { getDeadlines } from '../domain/deadlines.js';
import { formatDate, formatElapsed, formatPeriod } from '../domain/dates.js';
import { REFERENCE_KINDS } from '../domain/timeline.js';
import { ONBOARDING_STEPS } from './onboardingSteps.js';

export default function Accueil() {
  const { dataset } = useApp();
  if (!dataset) return <p className="muted">Chargement…</p>;
  return <Dashboard dataset={dataset} />;
}

function Dashboard({ dataset }) {
  const { prefs, todayISO, label, fmt, fmtDelta } = useApp();
  const freshness = getFreshness(dataset, todayISO);
  const comparison = useMemo(() => computeComparison(dataset), [dataset]);
  const deadlines = useMemo(() => getDeadlines(dataset, todayISO), [dataset, todayISO]);

  const latestLab = sortByDateDesc(dataset.labResults)[0] ?? null;
  const latestGmi = getLatestGmi(dataset);
  const report = comparison.current ?? sortReports(dataset)[0] ?? null;
  const visible = prefs.indicators.order.filter((k) => !prefs.indicators.hidden.includes(k));
  const itemByKey = Object.fromEntries(comparison.items.map((i) => [i.key, i]));
  const isStale = freshness.level === 'old' || freshness.level === 'absence';

  const refText =
    comparison.kind === 'reference'
      ? `${REFERENCE_KINDS[comparison.reference.kind] ?? 'la référence médicale'} du ${formatDate(comparison.reference.date)}`
      : comparison.kind === 'previous'
        ? `le bilan précédent du ${formatDate(comparison.baseline.measuredTo)}`
        : '';

  const onboardingDone = prefs.onboarding.done.length;
  const headline =
    freshness.level === 'none'
      ? 'Aucune donnée enregistrée pour le moment.'
      : `Dernière mise à jour : ${formatDate(freshness.latest)} (${formatElapsed(freshness.days)})`;

  function metricInfo(key) {
    if (key === 'hba1c') {
      return latestLab
        ? { value: latestLab.hba1c, meta: `Prise de sang du ${formatDate(latestLab.date)}` }
        : { value: null, meta: 'Aucune prise de sang enregistrée' };
    }
    const reportMeta = (r) =>
      `${formatPeriod(r.measuredFrom, r.measuredTo)} · ${r.periodDays} jours${
        r.coveragePct != null ? ` · couverture ${r.coveragePct} %` : ''
      }`;
    if (key === 'gmi') {
      // Le GMI peut venir d'un bilan capteur ou d'une estimation saisie à part : toujours une estimation.
      if (!latestGmi) return { value: null, meta: 'Aucune estimation enregistrée' };
      if (latestGmi.source === 'report') {
        const src = dataset.sensorReports.find((r) => r.id === latestGmi.id);
        return { value: latestGmi.value, meta: reportMeta(src) };
      }
      const period = latestGmi.periodDays ? ` · période de ${latestGmi.periodDays} jours` : '';
      return { value: latestGmi.value, meta: `Estimation du ${formatDate(latestGmi.date)}${period}` };
    }
    return report
      ? { value: report[key] ?? null, meta: reportMeta(report) }
      : { value: null, meta: 'Aucun bilan capteur enregistré' };
  }

  function deltaInfo(key) {
    if (key === 'hba1c') {
      const h = comparison.hba1c;
      if (!h || h.delta == null) return null;
      const since = h.kind === 'reference' ? 'la référence médicale' : 'la prise de sang précédente';
      return { status: h.status, text: `${fmtDelta('hba1c', h.delta)} depuis ${since} (${formatDate(h.baseline.date)})` };
    }
    // Le GMI n'est comparé que s'il provient du même bilan que celui utilisé pour la comparaison.
    if (key === 'gmi' && !(latestGmi?.source === 'report' && latestGmi.id === comparison.current?.id)) return null;
    const it = itemByKey[key];
    if (!it || it.delta == null) return null;
    return { status: it.status, text: `${fmtDelta(key, it.delta)} depuis ${refText}` };
  }

  const counts = comparison.items.reduce(
    (acc, i) => {
      if (i.status === 'improved') acc.improved += 1;
      else if (i.status === 'worse') acc.worse += 1;
      else if (i.status === 'stable') acc.stable += 1;
      return acc;
    },
    { improved: 0, stable: 0, worse: 0 },
  );
  const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

  return (
    <>
      <PageHeader title="Accueil" subtitle={headline} />

      {prefs.onboarding.status !== 'completed' && (
        <div className="callout callout-soft">
          <Icon name="flag" />
          <p>
            <strong>Compléter mes informations</strong> — facultatif, à votre rythme ({onboardingDone}/{ONBOARDING_STEPS.length}{' '}
            étapes).{' '}
            <Link to="/bienvenue">{prefs.onboarding.status === 'new' ? 'Commencer' : 'Reprendre'}</Link>
          </p>
        </div>
      )}

      {freshness.level === 'old' && (
        <div className="callout callout-warn" role="status">
          <Icon name="clock" />
          <p>
            Vos dernières données datent du {formatDate(freshness.latest)}. Les valeurs ci-dessous ne reflètent pas forcément
            votre situation actuelle.
          </p>
        </div>
      )}
      {freshness.level === 'absence' && (
        <div className="callout" role="status">
          <Icon name="info" />
          <p>
            <strong>Content de vous retrouver.</strong> Vos dernières données datent de {formatElapsed(freshness.days).replace('il y a ', '')}.
            Il n’y a aucune urgence : reprenez à votre rythme, en commençant par ce qui vous semble le plus simple. Les valeurs
            affichées sont anciennes.
          </p>
        </div>
      )}

      <Card title="Situation glycémique" icon="chart">
        {freshness.level === 'none' ? (
          <EmptyState icon="chart" title="Rien à afficher pour l’instant">
            Vos indicateurs apparaîtront ici dès que vous aurez enregistré un premier bilan. Vous pouvez commencer quand vous le
            souhaitez, par la dernière prise de sang ou par les données de votre capteur.
            <div style={{ marginTop: '0.8rem' }}>
              <Link className="btn btn-primary" to="/bienvenue">
                Renseigner mes informations de départ
              </Link>
            </div>
          </EmptyState>
        ) : (
          <>
            <div className={`metrics ${isStale ? 'is-stale' : ''}`}>
              {visible.map((key) => {
                const def = getIndicator(key);
                const { value, meta } = metricInfo(key);
                const delta = deltaInfo(key);
                return (
                  <div key={key} className={`metric ${key === 'hba1c' ? 'is-lab' : ''}`}>
                    <div className="metric-head">
                      <span className="metric-label" title={def.name}>
                        {label(key)}
                      </span>
                      <OriginBadge origin={def.origin} />
                    </div>
                    <div className={`metric-value ${value == null ? 'is-missing' : ''}`}>{fmt(key, value)}</div>
                    <div className="metric-meta">{meta}</div>
                    {delta && <Delta status={delta.status}>{delta.text}</Delta>}
                  </div>
                );
              })}
            </div>
            <p className="muted small" style={{ marginTop: '0.8rem' }}>
              Le GMI est une estimation du capteur ; l’HbA1c biologique est mesurée en laboratoire et reste la valeur de
              référence. Un écart entre les deux n’est pas forcément une erreur.
            </p>
          </>
        )}
      </Card>

      <div className="grid grid-2">
        <Card title="Mes objectifs" icon="target" action={<Link to="/objectifs" className="btn btn-ghost btn-small">Voir tout</Link>}>
          {dataset.goals.length === 0 ? (
            <EmptyState icon="target" title="Aucun objectif pour le moment">
              Un objectif est facultatif : vous pourrez en définir un quand vous le souhaiterez.
            </EmptyState>
          ) : (
            <ul className="list">
              {dataset.goals.slice(0, 3).map((g) => (
                <li key={g.id}>
                  <GoalRow goal={g} dataset={dataset} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Actions et échéances" icon="calendar" action={<Link to="/traitement" className="btn btn-ghost btn-small">Mon traitement</Link>}>
          {deadlines.length === 0 ? (
            <EmptyState icon="check" title="Rien d’urgent">
              {dataset.treatment.prescriptions.length + dataset.treatment.devices.length === 0
                ? 'Les échéances apparaîtront dès que votre traitement sera renseigné.'
                : 'Aucune échéance proche côté traitement.'}
            </EmptyState>
          ) : (
            <ul className="list">
              {deadlines.slice(0, 4).map((d) => (
                <li key={d.id}>
                  <DeadlineRow item={d} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Évolution" icon="history">
        {comparison.items.length > 0 ? (
          <div className="stack">
            <p>
              Par rapport à {refText} ({formatPeriod(comparison.baseline.measuredFrom, comparison.baseline.measuredTo)}) :{' '}
              <strong>{plural(counts.improved, 'indicateur en amélioration', 'indicateurs en amélioration')}</strong>,{' '}
              {plural(counts.stable, 'stable', 'stables')}, {plural(counts.worse, 'en retrait', 'en retrait')}.
            </p>
            {comparison.kind === 'previous' && (
              <p className="muted small">
                Aucune référence médicale associée à un bilan capteur : la comparaison utilise le bilan précédent comparable.
              </p>
            )}
            <p className="muted small">
              Comparaison fiable : mêmes indicateurs, mêmes unités, périodes de même durée ({comparison.current.periodDays} jours).
            </p>
          </div>
        ) : (
          <p className="muted">
            {comparison.reason ?? 'L’évolution apparaîtra dès qu’une référence comparable sera disponible.'}
          </p>
        )}
      </Card>

      <Card title="Accès rapides" icon="plus">
        <div className="quick-actions">
          <Link to="/saisie/bilan" className="btn btn-secondary">
            <Icon name="plus" /> Ajouter un bilan
          </Link>
          <Link to="/saisie/hba1c" className="btn btn-secondary">
            <Icon name="flask" /> Ajouter une HbA1c biologique
          </Link>
          <Link to="/saisie/observation" className="btn btn-secondary">
            <Icon name="note" /> Ajouter une observation
          </Link>
          <PendingButton icon="target">Faire le point</PendingButton>
        </div>
        <p className="muted small" style={{ marginTop: '0.7rem' }}>
          Saisie manuelle : ce que vous enregistrez s’ajoute à vos données sans jamais les écraser. « Faire le point » sera défini
          dans une prochaine étape.
        </p>
      </Card>
    </>
  );
}
