import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../state/AppContext.jsx';
import { Card, PageHeader, PendingNotice } from '../ui/components.jsx';
import Icon from '../ui/Icon.jsx';
import { ENTRY_TYPES } from './entryTypes.js';
import { ONBOARDING_STEPS } from './onboardingSteps.js';
import { sortByDateDesc, sortReports } from '../domain/comparison.js';

// Étape « Mon traitement » : maquette, rien n'est enregistré.
function MockField({ field, value, onChange }) {
  const id = `ob-${field.id}`;
  return (
    <div className="field">
      <label htmlFor={id}>{field.label}</label>
      <input id={id} type="text" placeholder={field.placeholder} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export default function Onboarding() {
  const { prefs, updatePrefs, dataset } = useApp();
  const navigate = useNavigate();
  const total = ONBOARDING_STEPS.length;
  const [step, setStep] = useState(Math.min(prefs.onboarding.step ?? 0, total - 1));
  const [mock, setMock] = useState({});

  // Le parcours est une invitation : on note simplement qu'il a été ouvert.
  useEffect(() => {
    if (prefs.onboarding.status === 'new') {
      updatePrefs((p) => ({ onboarding: { ...p.onboarding, status: 'inProgress' } }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = ONBOARDING_STEPS[step];
  const isLast = step === total - 1;
  const alreadyDone = prefs.onboarding.done.includes(current.id);

  const save = (patch) => updatePrefs((p) => ({ onboarding: { ...p.onboarding, ...patch } }));
  const goTo = (n) => {
    setStep(n);
    save({ step: n });
  };
  const markDone = () => (prefs.onboarding.done.includes(current.id) ? prefs.onboarding.done : [...prefs.onboarding.done, current.id]);

  const next = () => {
    const done = markDone();
    if (isLast) {
      save({ done, status: 'completed', step: 0 });
      navigate('/');
    } else {
      setStep(step + 1);
      save({ done, step: step + 1 });
    }
  };
  const skip = () => {
    if (isLast) {
      save({ status: 'dismissed', step });
      navigate('/');
    } else goTo(step + 1);
  };
  const quit = () => {
    save({ status: 'dismissed', step });
    navigate('/');
  };

  // Anti-doublon : pour la dernière étape, on propose de rattacher ce qui vient d'être saisi
  // (prise de sang et bilan de 14 jours les plus récents encore non rattachés), sans les ressaisir.
  const linkedLabs = new Set((dataset?.references ?? []).map((r) => r.labResultId).filter(Boolean));
  const linkedReports = new Set((dataset?.references ?? []).map((r) => r.sensorReportId).filter(Boolean));
  const lab = dataset ? sortByDateDesc(dataset.labResults.filter((l) => l.isUserEntry && !linkedLabs.has(l.id)))[0] : null;
  const report = dataset
    ? sortReports(dataset).find((r) => r.isUserEntry && r.periodDays === 14 && !linkedReports.has(r.id))
    : null;
  const referenceDefaults = {
    labResultId: lab?.id ?? '',
    sensorReportId: report?.id ?? '',
    date: lab?.date ?? report?.measuredTo,
  };

  const hasGmiInReport = !!dataset?.sensorReports.some((r) => r.isUserEntry && r.gmi != null);
  const entryType = current.entry ? ENTRY_TYPES[current.entry] : null;
  const Form = entryType?.Form;
  const formProps =
    current.entry === 'bilan'
      ? { fixedPeriod: current.fixedPeriod, submitLabel: 'Enregistrer et continuer' }
      : current.entry === 'reference'
        ? { defaults: referenceDefaults, submitLabel: isLast ? 'Enregistrer et terminer' : 'Enregistrer et continuer' }
        : { submitLabel: 'Enregistrer et continuer' };

  return (
    <>
      <PageHeader title="Bienvenue" subtitle="Renseignez vos informations de départ, une rubrique à la fois. C’est facultatif." />

      <div className="callout callout-warn">
        <Icon name="info" />
        <p>
          <strong>Démonstration :</strong> ne saisissez aucune donnée médicale réelle. Ce que vous enregistrez reste sur cet
          appareil, s’ajoute aux données fictives et n’en écrase aucune.
        </p>
      </div>

      <Card>
        <div className="stack">
          <div className="row-between">
            <span className="muted small">
              Étape {step + 1} sur {total}
            </span>
            <button type="button" className="btn btn-ghost btn-small" onClick={quit}>
              Quitter — reprendre plus tard
            </button>
          </div>
          <div className="stepper" aria-hidden="true">
            {ONBOARDING_STEPS.map((s, i) => (
              <span
                key={s.id}
                className={`step-dot ${i === step ? 'current' : prefs.onboarding.done.includes(s.id) ? 'done' : ''}`}
              />
            ))}
          </div>

          <h2>{current.title}</h2>
          <p className="muted">{current.intro}</p>

          {alreadyDone && (
            <div className="callout callout-soft" role="status">
              <Icon name="check" />
              <p>Cette étape est déjà renseignée. Vous pouvez la passer ou ajouter une autre saisie.</p>
            </div>
          )}

          {current.id === 'gmi' && hasGmiInReport && (
            <div className="callout callout-soft" role="status">
              <Icon name="info" />
              <p>Vous avez déjà indiqué un GMI dans un bilan capteur : cette étape n’est pas nécessaire, sauf pour une autre date.</p>
            </div>
          )}

          {current.id === 'reference' && !lab && !report && (
            <p className="muted small">
              Aucune prise de sang ni bilan capteur à rattacher pour l’instant : vous pourrez enregistrer la référence seule.
            </p>
          )}

          {Form ? (
            // key : le formulaire repart vierge (et reprend ses valeurs par défaut) à chaque étape
            <Form key={`${current.id}-${prefs.scenario}`} onSaved={next} {...formProps} />
          ) : (
            <>
              <PendingNotice title="Maquette : rien n’est enregistré à cette étape">
                L’édition de la fiche traitement sera développée dans une prochaine étape. Vous pouvez la parcourir ou la passer.
              </PendingNotice>
              <div className="grid grid-2">
                {current.fields.map((f) => (
                  <MockField key={f.id} field={f} value={mock[f.id]} onChange={(v) => setMock((s) => ({ ...s, [f.id]: v }))} />
                ))}
              </div>
            </>
          )}

          <div className="row-between" style={{ marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => goTo(step - 1)} disabled={step === 0}>
              Précédent
            </button>
            <div className="row">
              <button type="button" className="btn btn-ghost" onClick={skip}>
                Passer cette étape
              </button>
              {!Form && (
                <button type="button" className="btn btn-primary" onClick={next}>
                  {isLast ? 'Terminer' : 'Suivant'}
                </button>
              )}
            </div>
          </div>
        </div>
      </Card>

      <p className="muted small">
        Le parcours ne bloque jamais l’accès au tableau de bord : <Link to="/">aller à l’accueil</Link>.
      </p>
    </>
  );
}
