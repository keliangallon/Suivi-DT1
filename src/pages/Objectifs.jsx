import { useApp } from '../state/AppContext.jsx';
import { Badge, Card, EmptyState, PageHeader, PendingButton } from '../ui/components.jsx';
import { GoalRow } from '../ui/rows.jsx';
import { GOAL_RULE_TYPES } from '../domain/goals.js';

const STATUS_LABEL = { maquette: 'Aperçu dans cette version', 'a-venir': 'À venir' };

export default function Objectifs() {
  const { dataset } = useApp();
  if (!dataset) return <p className="muted">Chargement…</p>;

  return (
    <>
      <PageHeader title="Mes objectifs" subtitle="Des objectifs personnels, suivis dans la durée.">
        <PendingButton icon="plus">Créer un objectif</PendingButton>
      </PageHeader>

      <Card title="Objectifs en cours" icon="target">
        {dataset.goals.length === 0 ? (
          <EmptyState icon="target" title="Aucun objectif pour le moment">
            Les objectifs sont facultatifs. Quand vous le souhaiterez, vous pourrez en créer un, précis et adapté à votre
            situation.
          </EmptyState>
        ) : (
          <ul className="list">
            {dataset.goals.map((g) => (
              <li key={g.id}>
                <GoalRow goal={g} dataset={dataset} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Comment un objectif est validé" icon="info">
        <p>
          Un objectif n’est pas considéré comme atteint parce qu’une valeur ponctuelle correspond à la cible : il faut plusieurs
          mesures conformes consécutives. Les règles détaillées seront développées dans une prochaine étape.
        </p>
        <ul className="list" style={{ marginTop: '0.8rem' }}>
          {GOAL_RULE_TYPES.map((t) => (
            <li key={t.id}>
              <div className="row-between">
                <span>{t.label}</span>
                <Badge tone={t.status === 'maquette' ? 'blue' : 'grey'}>{STATUS_LABEL[t.status]}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
