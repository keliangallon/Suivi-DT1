import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useApp } from '../state/AppContext.jsx';
import { Card, PageHeader } from '../ui/components.jsx';
import Icon from '../ui/Icon.jsx';
import { ENTRY_TYPES, describeEntry } from './entryTypes.js';

export default function Saisie() {
  const { type } = useParams();
  // key : changer de type de saisie repart d'un état vierge (pas de « Saisie enregistrée » résiduel)
  return <SaisieType key={type} type={type} />;
}

function SaisieType({ type }) {
  const { dataset, fmt } = useApp();
  const [saved, setSaved] = useState(null);
  const [round, setRound] = useState(0); // change à chaque nouvelle saisie : formulaire vierge
  const config = ENTRY_TYPES[type];

  if (!config) return <Navigate to="/resultats" replace />;
  if (!dataset) return <p className="muted">Chargement…</p>;
  const { Form } = config;

  return (
    <>
      <PageHeader title={config.label} subtitle={config.description}>
        <Link to={config.after} className="btn btn-ghost btn-small">
          ← Retour
        </Link>
      </PageHeader>

      <div className="callout callout-warn">
        <Icon name="info" />
        <p>
          <strong>Démonstration :</strong> ne saisissez aucune donnée médicale réelle. Ce qui est enregistré reste uniquement sur cet
          appareil, il s’ajoute aux données fictives et n’écrase rien.
        </p>
      </div>

      {saved ? (
        <Card>
          <div className="stack" role="status">
            <h2 className="card-title">
              <Icon name="check" className="card-icon" /> Saisie enregistrée
            </h2>
            <p>{describeEntry(config.collection, saved, fmt)}</p>
            <div className="row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSaved(null);
                  setRound((r) => r + 1);
                }}
              >
                Ajouter une autre saisie
              </button>
              <Link to={config.after} className="btn btn-primary">
                {config.after === '/historique' ? 'Voir l’historique' : 'Voir mes résultats'}
              </Link>
              <Link to="/" className="btn btn-ghost">
                Accueil
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <Form key={round} onSaved={setSaved}>
            <Link to={config.after} className="btn btn-ghost">
              Annuler
            </Link>
          </Form>
        </Card>
      )}
    </>
  );
}
