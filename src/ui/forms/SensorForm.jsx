import { useState } from 'react';
import { useApp } from '../../state/AppContext.jsx';
import { getIndicator } from '../../domain/indicators.js';
import { PERIOD_PRESETS, validateSensorReport } from '../../domain/validation.js';
import { FormFeedback, Fieldset, InputField, SelectField, SubmitRow, useEntryForm } from './formKit.jsx';

export const periodOptions = (withNone = false) => [
  ...(withNone ? [{ value: '', label: 'Non précisée' }] : []),
  ...PERIOD_PRESETS.map((d) => ({ value: String(d), label: `${d} jours` })),
  { value: 'other', label: 'Autre durée…' },
];

const unitOf = (key, units) => {
  const def = getIndicator(key);
  return def.kind === 'glucose' ? units.glucose : def.kind === 'hba1c' ? units.hba1c : '%';
};

/** Bilan du capteur sur une période. `fixedPeriod` (7 ou 14) fige la durée (parcours de bienvenue). */
export default function SensorForm({ fixedPeriod, onSaved, submitLabel = 'Enregistrer le bilan', children }) {
  const { prefs, dataset, todayISO, label } = useApp();
  const [values, setValues] = useState({
    periodDays: String(fixedPeriod ?? 14),
    customDays: '',
    measuredTo: todayISO,
    coverage: '',
    meanGlucose: '',
    tir: '',
    tbr1: '',
    tbr2: '',
    tar1: '',
    tar2: '',
    cv: '',
    gmi: '',
  });

  const form = useEntryForm({
    collection: 'sensorReports',
    onSaved,
    validate: () => validateSensorReport(values, { todayISO, units: prefs.units, dataset }),
  });
  const set = (key) => (v) => {
    setValues((s) => ({ ...s, [key]: v }));
    form.reset();
  };
  const { errors } = form;

  const indicator = (key, field = key) => (
    <InputField
      key={key}
      id={`sr-${field}`}
      numeric
      label={`${label(key)} — ${getIndicator(key).name}`}
      unit={unitOf(key, prefs.units)}
      value={values[field]}
      onChange={set(field)}
      error={errors[field]}
    />
  );

  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className="stack" style={{ gap: '1rem' }}>
      <Fieldset legend="Période analysée" hint="Les données du capteur sont analysées sur une période : indiquez son dernier jour et sa durée.">
        <InputField
          id="sr-measuredTo"
          type="date"
          label="Dernier jour de la période"
          value={values.measuredTo}
          max={todayISO}
          onChange={set('measuredTo')}
          error={errors.measuredTo}
        />
        {fixedPeriod ? (
          <div className="field">
            <span className="field-label">Durée</span>
            <p className="field-static">{fixedPeriod} jours</p>
          </div>
        ) : (
          <SelectField id="sr-periodDays" label="Durée" value={values.periodDays} onChange={set('periodDays')} options={periodOptions()} error={errors.periodDays} />
        )}
        {values.periodDays === 'other' && !fixedPeriod && (
          <InputField id="sr-customDays" numeric label="Durée en jours" value={values.customDays} onChange={set('customDays')} error={errors.customDays} />
        )}
        <InputField
          id="sr-coverage"
          numeric
          label="Couverture du capteur"
          unit="%"
          hint="Part de la période réellement mesurée. Facultatif."
          value={values.coverage}
          onChange={set('coverage')}
          error={errors.coverage}
        />
      </Fieldset>

      <Fieldset legend="Indicateurs du bilan" hint="Recopiez ce que votre capteur indique. Laissez vide ce que vous n’avez pas : rien n’est complété ni calculé à votre place.">
        {indicator('meanGlucose')}
        {indicator('tir')}
        {indicator('tbr1')}
        {indicator('tbr2')}
        {indicator('tar1')}
        {indicator('tar2')}
        {indicator('cv')}
      </Fieldset>

      <Fieldset legend="GMI — estimation du capteur" hint="C’est une estimation calculée par le capteur, pas une mesure de laboratoire. Facultatif.">
        {indicator('gmi')}
      </Fieldset>

      <FormFeedback form={form} />
      <SubmitRow form={form} label={submitLabel}>
        {children}
      </SubmitRow>
    </form>
  );
}
