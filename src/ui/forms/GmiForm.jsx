import { useState } from 'react';
import { useApp } from '../../state/AppContext.jsx';
import { validateGmiEstimate } from '../../domain/validation.js';
import { FormFeedback, Fieldset, InputField, SelectField, SubmitRow, useEntryForm } from './formKit.jsx';
import { periodOptions } from './SensorForm.jsx';

/** GMI : estimation de l'HbA1c par le capteur, enregistrée séparément (par exemple chaque mois). */
export default function GmiForm({ onSaved, submitLabel = 'Enregistrer le GMI', children }) {
  const { prefs, dataset, todayISO, label } = useApp();
  const [values, setValues] = useState({ date: todayISO, value: '', periodDays: '', customDays: '' });

  const form = useEntryForm({
    collection: 'gmiEstimates',
    onSaved,
    validate: () => validateGmiEstimate(values, { todayISO, units: prefs.units, dataset }),
  });
  const set = (key) => (v) => {
    setValues((s) => ({ ...s, [key]: v }));
    form.reset();
  };
  const { errors } = form;

  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className="stack" style={{ gap: '1rem' }}>
      <Fieldset legend="Estimation du capteur" hint="Le GMI est une estimation, pas une mesure de laboratoire. Il donne une indication entre deux prises de sang.">
        <InputField
          id="gmi-date"
          type="date"
          label="Date de l’estimation"
          value={values.date}
          max={todayISO}
          onChange={set('date')}
          error={errors.date}
        />
        <InputField
          id="gmi-value"
          numeric
          label={`${label('gmi')} — estimation de l’HbA1c par le capteur`}
          unit={prefs.units.hba1c}
          value={values.value}
          onChange={set('value')}
          error={errors.value}
        />
        <SelectField
          id="gmi-period"
          label="Période analysée par le capteur"
          hint="Facultatif, si vous la connaissez."
          value={values.periodDays}
          onChange={set('periodDays')}
          options={periodOptions(true)}
          error={errors.periodDays}
        />
        {values.periodDays === 'other' && (
          <InputField id="gmi-custom" numeric label="Durée en jours" value={values.customDays} onChange={set('customDays')} error={errors.customDays} />
        )}
      </Fieldset>
      <FormFeedback form={form} />
      <SubmitRow form={form} label={submitLabel}>
        {children}
      </SubmitRow>
    </form>
  );
}
