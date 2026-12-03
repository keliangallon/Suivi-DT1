import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../state/AppContext.jsx';
import { Badge, Card, EmptyState, OriginBadge, PageHeader } from '../ui/components.jsx';
import Icon from '../ui/Icon.jsx';
import TrendChart from '../ui/TrendChart.jsx';
import { ENTRY_TYPES, COLLECTION_LABELS, describeEntry, listUserEntries } from './entryTypes.js';
import { getGmiPoints } from '../domain/gmi.js';
import { SENSOR_KEYS, getIndicator } from '../domain/indicators.js';
import {
  MIN_COVERAGE_PCT,
  compareReports,
  computeComparison,
  incomparableReason,
  sortByDateDesc,
  sortReports,
} from '../domain/comparison.js';
import { formatDate, formatPeriod } from '../domain/dates.js';

const TABS = [
  { id: 'indicateurs', label: 'Indicateurs' },
  { id: 'graphiques', label: 'Graphiques' },
  { id: 'comparer', label: 'Comparer' },
  { id: 'saisie', label: 'Saisie' },
];

export default function Resultats() {
  const { dataset } = useApp();
  const [tab, setTab] = useState('indicateurs');
  if (!dataset) return <p className="muted">Chargement…</p>;

  return (
    <>
      <PageHeader
        title="Mes résultats"
        subtitle="Résultats du capteur et HbA1c biologiques, sur différentes périodes."
      />
      <div className="tabs" role="tablist" aria-label="Sections des résultats">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className="tab"
            onClick={() => setTab(t.id)}
            type="button"
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'indicateurs' && <IndicatorsTab dataset={dataset} />}
      {tab === 'graphiques' && <ChartsTab dataset={dataset} />}
      {tab === 'comparer' && <CompareTab dataset={dataset} />}
      {tab === 'saisie' && <EntryTab dataset={dataset} />}
    </>
  );
}

function periodsOf(dataset) {
  return [...new Set(dataset.sensorReports.map((r) => r.periodDays))].sort((a, b) => b - a);
}

function IndicatorsTab({ dataset }) {
  const { prefs, label, fmt } = useApp();
  const [period, setPeriod] = useState('all');
  const reports = sortReports(dataset).filter((r) => period === 'all' || r.periodDays === Number(period));
  const labs = sortByDateDesc(dataset.labResults);
  const gmiEstimates = sortByDateDesc(dataset.gmiEstimates ?? []);
  const keys = prefs.indicators.order.filter((k) => SENSOR_KEYS.includes(k));

  return (
    <>
      <Card
        title="Bilans du capteur"
        icon="sensor"
        action={
          <div className="field" style={{ flexDirection: 'row', alignItems: 'center' }}>
            <label htmlFor="periode">Période</label>
            <select id="periode" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="all">Toutes</option>
              {periodsOf(dataset).map((p) => (
                <option key={p} value={p}>
                  {p} jours
                </option>
              ))}
            </select>
          </div>
        }
      >
        {reports.length === 0 ? (
          <EmptyState icon="sensor" title="Aucun bilan capteur enregistré">
            Vos bilans apparaîtront ici. Aucune valeur n’est estimée ou complétée à votre place.
          </EmptyState>
        ) : (
          <ul className="list">
            {reports.map((r) => (
              <li key={r.id}>
                <div className="stack">
                  <div className="row-between">
                    <strong>
                      {formatPeriod(r.measuredFrom, r.measuredTo)} · {r.periodDays} jours
                    </strong>
                    <span className="row">
                      {r.coveragePct != null && (
                        <Badge tone={r.coveragePct < MIN_COVERAGE_PCT ? 'amber' : 'blue'}>
                          Couverture {r.coveragePct} %
                        </Badge>
                      )}
                      <Badge tone="amber">{r.isUserEntry ? 'Saisie de démonstration' : 'Fictif'}</Badge>
                    </span>
                  </div>
                  {r.coveragePct != null && r.coveragePct < MIN_COVERAGE_PCT && (
                    <p className="muted small">
                      Couverture faible : ce bilan n’est pas utilisé pour les comparaisons automatiques.
                    </p>
                  )}
                  <dl className="kv">
                    {keys.map((k) => (
                      <div key={k}>
                        <dt title={getIndicator(k).name}>
                          {label(k)}
                          {k === 'gmi' ? ' (estimation)' : ''}
                        </dt>
                        <dd>{fmt(k, r[k] ?? null)}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="muted small">Saisi le {formatDate(r.enteredAt)} · mesuré jusqu’au {formatDate(r.measuredTo)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {gmiEstimates.length > 0 && (
        <Card title="GMI — estimations saisies à part" icon="sensor" action={<OriginBadge origin="sensor-estimate" />}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>{label('gmi')} (estimation)</th>
                  <th>Période analysée</th>
                  <th>Saisie le</th>
                </tr>
              </thead>
              <tbody>
                {gmiEstimates.map((g) => (
                  <tr key={g.id}>
                    <td>{formatDate(g.date)}</td>
                    <td className="num">
                      <strong>{fmt('gmi', g.value)}</strong>
                    </td>
                    <td>{g.periodDays ? formatPeriod(g.measuredFrom, g.date) : 'Non précisée'}</td>
                    <td>{formatDate(g.enteredAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small" style={{ marginTop: '0.6rem' }}>
            Ces valeurs sont des estimations du capteur : elles ne remplacent pas l’HbA1c biologique.
          </p>
        </Card>
      )}

      <Card title="HbA1c biologique" icon="flask" action={<OriginBadge origin="lab" />}>
        {labs.length === 0 ? (
          <EmptyState icon="flask" title="Aucune prise de sang enregistrée" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date de la prise de sang</th>
                  <th>{label('hba1c')}</th>
                  <th>Rattachée à</th>
                  <th>Saisie le</th>
                </tr>
              </thead>
              <tbody>
                {labs.map((l) => {
                  const ref = dataset.references.find((r) => r.labResultId === l.id);
                  return (
                    <tr key={l.id}>
                      <td>{formatDate(l.date)}</td>
                      <td className="num">
                        <strong>{fmt('hba1c', l.hba1c)}</strong>
                      </td>
                      <td>{ref ? `${ref.title}` : '—'}</td>
                      <td>{formatDate(l.enteredAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

function ChartsTab({ dataset }) {
  const { label, fmt } = useApp();
  const periods = periodsOf(dataset);
  const [period, setPeriod] = useState(periods.includes(14) ? 14 : periods[0] ?? 14);
  const [key, setKey] = useState('tir');

  // Toutes les estimations GMI (bilans capteur et estimations saisies à part), sans doublon de date
  const gmiPoints = getGmiPoints(dataset).map((g) => ({ date: g.date, value: g.value }));
  const labPoints = dataset.labResults.map((l) => ({ date: l.date, value: l.hba1c }));
  const trendPoints = dataset.sensorReports
    .filter((r) => r.periodDays === Number(period) && r[key] != null)
    .map((r) => ({ date: r.measuredTo, value: r[key] }));

  return (
    <>
      <Card title="HbA1c : estimation du capteur et laboratoire" icon="chart">
        <TrendChart
          caption="Évolution du GMI et de l'HbA1c biologique"
          formatY={(v) => fmt('hba1c', v)}
          series={[
            { id: 'gmi', label: `${label('gmi')} — estimation du capteur`, points: gmiPoints, marker: 'circle', dashed: true, color: '#3B82F6' },
            { id: 'lab', label: `${label('hba1c')} — laboratoire`, points: labPoints, marker: 'square', color: '#1E3A8A' },
          ]}
        />
        <p className="muted small" style={{ marginTop: '0.6rem' }}>
          Les deux courbes sont volontairement différentes (pointillés et ronds pour l’estimation, trait plein et carrés pour le
          laboratoire) : elles ne se confondent jamais.
        </p>
      </Card>

      <Card
        title="Évolution d’un indicateur du capteur"
        icon="sensor"
        action={
          <div className="row">
            <div className="field">
              <label htmlFor="ind">Indicateur</label>
              <select id="ind" value={key} onChange={(e) => setKey(e.target.value)}>
                {SENSOR_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {label(k)} — {getIndicator(k).name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="dur">Durée des bilans</label>
              <select id="dur" value={period} onChange={(e) => setPeriod(Number(e.target.value))}>
                {(periods.length ? periods : [14]).map((p) => (
                  <option key={p} value={p}>
                    {p} jours
                  </option>
                ))}
              </select>
            </div>
          </div>
        }
      >
        <TrendChart
          caption={`Évolution de ${getIndicator(key).name}`}
          formatY={(v) => fmt(key, v)}
          series={[{ id: key, label: `${label(key)} — bilans de ${period} jours`, points: trendPoints, marker: 'circle', color: '#3B82F6' }]}
        />
        <p className="muted small" style={{ marginTop: '0.6rem' }}>
          Seuls les bilans de même durée sont reliés entre eux, pour que les points restent comparables.
        </p>
      </Card>
    </>
  );
}

function CompareTab({ dataset }) {
  const { label, fmt, fmtDelta } = useApp();
  const reports = sortReports(dataset);
  const comparison = useMemo(() => computeComparison(dataset), [dataset]);
  const [aId, setAId] = useState(comparison.current?.id ?? reports[0]?.id ?? '');
  const [bId, setBId] = useState(comparison.baseline?.id ?? reports[1]?.id ?? '');

  if (reports.length < 2) {
    return (
      <Card title="Comparer deux périodes" icon="history">
        <EmptyState icon="history" title="Il faut au moins deux bilans pour comparer">
          Dès que deux bilans seront enregistrés, vous pourrez les comparer ici.
        </EmptyState>
      </Card>
    );
  }

  const a = reports.find((r) => r.id === aId);
  const b = reports.find((r) => r.id === bId);
  const reason = incomparableReason(a, b);
  const items = !reason && a && b ? compareReports(a, b) : [];
  const byKey = Object.fromEntries(items.map((i) => [i.key, i]));
  const opt = (r) => `${formatPeriod(r.measuredFrom, r.measuredTo)} (${r.periodDays} j)`;

  return (
    <Card title="Comparer deux périodes" icon="history">
      <div className="row" style={{ alignItems: 'flex-end', marginBottom: '0.9rem' }}>
        <div className="field">
          <label htmlFor="pa">Période A</label>
          <select id="pa" value={aId} onChange={(e) => setAId(e.target.value)}>
            {reports.map((r) => (
              <option key={r.id} value={r.id}>
                {opt(r)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pb">Période B</label>
          <select id="pb" value={bId} onChange={(e) => setBId(e.target.value)}>
            {reports.map((r) => (
              <option key={r.id} value={r.id}>
                {opt(r)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {reason && (
        <div className="callout callout-warn" role="status" style={{ marginBottom: '0.9rem' }}>
          <p>
            <strong>Comparaison non fiable.</strong> {reason} L’évolution n’est donc pas calculée.
          </p>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Indicateur</th>
              <th>A</th>
              <th>B</th>
              <th>Évolution A − B</th>
            </tr>
          </thead>
          <tbody>
            {SENSOR_KEYS.map((k) => (
              <tr key={k}>
                <td title={getIndicator(k).name}>
                  {label(k)}
                  {k === 'gmi' ? ' (estimation)' : ''}
                </td>
                <td className="num">{a ? fmt(k, a[k] ?? null) : '—'}</td>
                <td className="num">{b ? fmt(k, b[k] ?? null) : '—'}</td>
                <td className="num">{byKey[k] ? fmtDelta(k, byKey[k].delta) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function EntryTab({ dataset }) {
  const { fmt } = useApp();
  const entries = listUserEntries(dataset);

  return (
    <>
      <Card title="Saisie manuelle" icon="plus">
        <div className="stack">
          <div className="callout callout-warn">
            <Icon name="info" />
            <p>
              <strong>Démonstration :</strong> ne saisissez aucune donnée médicale réelle. Une saisie s’ajoute à vos données, avec
              sa date de saisie, sa date de mesure et sa période analysée ; elle n’écrase jamais l’existant. Aucun import PDF ni
              connexion à un service externe n’est prévu : la saisie est exclusivement manuelle.
            </p>
          </div>
          <ul className="entry-links">
            {Object.entries(ENTRY_TYPES).map(([id, t]) => (
              <li key={id}>
                <Link to={`/saisie/${id}`} className="entry-link">
                  <Icon name={t.icon} className="card-icon" />
                  <span>
                    <strong>{t.label}</strong>
                    <span className="muted small"> {t.description}</span>
                  </span>
                  <Icon name="chevron" className="chev" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card title="Mes saisies de démonstration" icon="history">
        {entries.length === 0 ? (
          <EmptyState icon="note" title="Aucune saisie pour le moment">
            Vos saisies apparaîtront ici. Elles restent sur cet appareil et peuvent être effacées dans Paramètres → Mode démonstration.
          </EmptyState>
        ) : (
          <ul className="list">
            {entries.slice(0, 10).map(({ collection, entry }) => (
              <li key={entry.id}>
                <div className="row-between">
                  <strong>{COLLECTION_LABELS[collection]}</strong>
                  <Badge tone="amber">Saisie de démonstration</Badge>
                </div>
                <div className="muted small">{describeEntry(collection, entry, fmt)}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
