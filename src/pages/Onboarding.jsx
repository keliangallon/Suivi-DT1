import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../state/AppContext.jsx';
import { Card, PageHeader, PendingNotice } from '../ui/components.jsx';
import { ONBOARDING_STEPS } from './onboardingSteps.js';

function unitLabel(unit, units) {
  if (unit === 'glucose') return units.glucose;
  if (unit === 'hba1c') return units.hba1c;
  return unit ?? '';
}

function Field({ field, units, value, onChange }) {
  const id = `ob-${field.id}`;
  if (field.type === 'checkbox') {
    return (
      <div className="field">
        <label className="checkbox" htmlFor={id}>
          <input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span>{field.label}</span>
        </label>
        {field.hint && <span className="field-hint">{field.hint}</span>}
      </div>
    );
  }
  const unit = unitLabel(field.unit, units);
  return (
    <div className="field">
      <label htmlFor={id}>
        {field.label}
        {unit && <span className="muted"> ({unit})</span>}
      </label>
      {field.type === 'select' ? (
        <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">— Choisir —</option>
          {field.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={field.type === 'number' ? 'text' : field.type}
          inputMode={field.type === 'number' ? 'decimal' : undefined}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

export default function Onboarding() {
  const { prefs, updatePrefs } = useApp();
  const navigate = useNavigate();
  const total = ONBOARDING_STEPS.length;
  const [step, setStep] = useState(Math.min(prefs.onboarding.step ?? 0, total - 1));
  const [values, setValues] = useState({}); // maquette : saisies conservées le temps de la visite, jamais enregistrées

  // Le parcours est une invitation : on note simplement qu'il a été ouvert.
  useEffect(() => {
    if (prefs.onboarding.status === 'new') {
      updatePrefs((p) => ({ onboarding: { ...p.onboarding, status: 'inProgress' } }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = ONBOARDING_STEPS[step];
  const isLast = step === total - 1;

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

  return (
    <>
      <PageHeader title="Bienvenue" subtitle="Renseignez vos informations de départ, une rubrique à la fois. C’est facultatif." />

      <PendingNotice title="Maquette fonctionnelle">
        Vous pouvez parcourir toutes les étapes, mais les valeurs saisies ici ne sont pas encore enregistrées. Ne saisissez aucune
        donnée médicale réelle.
      </PendingNotice>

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

          <div className="grid grid-2">
            {current.fields.map((f) => (
              <Field
                key={f.id}
                field={f}
                units={prefs.units}
                value={values[`${current.id}.${f.id}`]}
                onChange={(v) => setValues((s) => ({ ...s, [`${current.id}.${f.id}`]: v }))}
              />
            ))}
          </div>

          <div className="row-between" style={{ marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => goTo(step - 1)} disabled={step === 0}>
              Précédent
            </button>
            <div className="row">
              <button type="button" className="btn btn-ghost" onClick={skip}>
                Passer cette étape
              </button>
              <button type="button" className="btn btn-primary" onClick={next}>
                {isLast ? 'Terminer' : 'Suivant'}
              </button>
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
