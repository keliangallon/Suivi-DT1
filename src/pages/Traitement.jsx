import { Link } from 'react-router-dom';
import { useApp } from '../state/AppContext.jsx';
import { Badge, Card, EmptyState, PageHeader, PendingButton, PendingNotice } from '../ui/components.jsx';
import Icon from '../ui/Icon.jsx';
import { DeadlineRow } from '../ui/rows.jsx';
import { getDeadlines } from '../domain/deadlines.js';
import { daysBetween, formatDate, formatDueIn } from '../domain/dates.js';

function RangeTable({ title, rows }) {
  return (
    <div className="stack" style={{ gap: '0.3rem' }}>
      <h3>{title}</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Plage horaire</th>
              <th>Valeur</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>
                  {r.from} → {r.to}
                </td>
                <td>{r.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsVersion({ version }) {
  return (
    <div className="stack">
      <RangeTable title="Ratios insuline / glucides" rows={version.ratios} />
      <RangeTable title="Facteur de correction" rows={version.correction} />
      <RangeTable title="Insuline basale" rows={version.basal} />
    </div>
  );
}

export default function Traitement() {
  const { dataset, todayISO } = useApp();
  if (!dataset) return <p className="muted">Chargement…</p>;

  const t = dataset.treatment;
  const isEmpty = Object.values(t).every((v) => v.length === 0);
  const deadlines = getDeadlines(dataset, todayISO);
  const [current, ...older] = t.settingsHistory;

  return (
    <>
      <PageHeader title="Mon traitement" subtitle="Ma fiche personnelle : traitements, dispositifs, stocks et échéances.">
        <PendingButton icon="plus">Modifier mon traitement</PendingButton>
      </PageHeader>

      <div className="callout">
        <Icon name="info" />
        <p>
          Cette rubrique sert à <strong>consulter et suivre</strong> votre traitement. L’application ne calcule aucune dose,
          ne propose aucune modification et ne remplace jamais votre diabétologue ni votre équipe soignante.
        </p>
      </div>

      {isEmpty ? (
        <Card>
          <EmptyState icon="drop" title="Votre fiche traitement est vide">
            Vous pourrez la compléter progressivement. Rien n’est supposé ni rempli à votre place.
            <div style={{ marginTop: '0.8rem' }}>
              <Link className="btn btn-secondary" to="/bienvenue">
                Voir le parcours de démarrage
              </Link>
            </div>
          </EmptyState>
        </Card>
      ) : (
        <>
          {deadlines.length > 0 && (
            <Card title="À surveiller" icon="calendar">
              <ul className="list">
                {deadlines.map((d) => (
                  <li key={d.id}>
                    <DeadlineRow item={d} />
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <div className="grid grid-2">
            <Card title="Insulines et traitements" icon="drop">
              <ul className="list">
                {t.insulins.map((i) => (
                  <li key={i.id}>
                    <strong>{i.name}</strong>
                    <div className="muted small">{i.role}</div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Dispositifs" icon="sensor">
              <ul className="list">
                {t.devices.map((d) => (
                  <li key={d.id}>
                    <strong>{d.name}</strong>
                    <div className="muted small">
                      {d.type} · utilisé depuis le {formatDate(d.since)}
                      {d.nextChange && ` · prochain changement le ${formatDate(d.nextChange)}`}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {current && (
            <Card title="Paramètres d’insulinothérapie" icon="sliders" action={<Badge tone="blue">Version du {formatDate(current.validFrom)}</Badge>}>
              <SettingsVersion version={current} />
              <p className="muted small" style={{ marginTop: '0.8rem' }}>
                Valeurs fictives, uniquement pour montrer la structure de la fiche. Toute modification crée une nouvelle
                version : les anciennes valeurs ne sont jamais écrasées.
              </p>
              {older.length > 0 && (
                <div className="stack" style={{ marginTop: '0.8rem' }}>
                  <h3>Versions précédentes (conservées)</h3>
                  {older.map((v, i) => (
                    <details key={v.id} className="event">
                      <summary>
                        <span className="event-title">
                          Version du {formatDate(v.validFrom)}
                          <span className="muted small">
                            {' '}
                            — remplacée le {formatDate((i === 0 ? current : older[i - 1]).validFrom)}
                          </span>
                        </span>
                      </summary>
                      <div className="event-body">
                        <SettingsVersion version={v} />
                      </div>
                    </details>
                  ))}
                </div>
              )}
            </Card>
          )}

          <div className="grid grid-2">
            <Card title="Consommables et stocks" icon="pill">
              <ul className="list">
                {t.supplies.map((s) => (
                  <li key={s.id}>
                    <div className="row-between">
                      <strong>{s.name}</strong>
                      <span>
                        {s.stock} {s.unit}
                      </span>
                    </div>
                    <div className="muted small">
                      Alerte sous {s.alertBelow} {s.unit}
                      {s.stock <= s.alertBelow && ' · stock à surveiller'}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Ordonnances et traitements d’urgence" icon="note">
              <ul className="list">
                {t.prescriptions.map((p) => {
                  const days = daysBetween(todayISO, p.validUntil);
                  return (
                    <li key={p.id}>
                      <strong>{p.name}</strong>
                      <div className="muted small">
                        Délivrée le {formatDate(p.issuedAt)} · valable jusqu’au {formatDate(p.validUntil)} ({formatDueIn(days)})
                        {days < 0 && ' — à vérifier'}
                      </div>
                    </li>
                  );
                })}
                {t.emergency.map((e) => {
                  const days = daysBetween(todayISO, e.expiresAt);
                  return (
                    <li key={e.id}>
                      <strong>{e.name}</strong>
                      <div className="muted small">
                        Péremption : {formatDate(e.expiresAt)} ({formatDueIn(days)}){days < 0 && ' — à vérifier'}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        </>
      )}

      <PendingNotice title="Rappels de renouvellement et modification de la fiche">
        <p>
          La modification de la fiche, la gestion des stocks et les rappels de renouvellement seront développés dans une
          prochaine étape. Cet écran montre pour l’instant la structure prévue, avec des données fictives.
        </p>
      </PendingNotice>
    </>
  );
}
