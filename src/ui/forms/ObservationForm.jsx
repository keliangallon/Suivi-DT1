import { useState } from 'react';
import { useApp } from '../../state/AppContext.jsx';
import { sortReports } from '../../domain/comparison.js';
import { formatPeriod } from '../../domain/dates.js';
import { validateObservation } from '../../domain/validation.js';
import { FormFeedback, Fieldset, InputField, SelectField, SubmitRow, TextAreaField, useEntryForm } from './formKit.jsx';

/** Observation personnelle, éventuellement liée à une période analysée. */
export default function ObservationForm({ onSaved, submitLabel = 'Enregistrer l’observation', children }) {
  const { prefs, dataset, todayISO } = useApp();
  const [values, setValues] = useState({ date: todayISO, text: '', linkedReportId: '' });

  const form = useEntryForm({
    collection: 'observations',
    onSaved,
    validate: () => validateObservation(values, { todayISO, units: prefs.units, dataset }),
  });
  const set = (key) => (v) => {
    setValues((s) => ({ ...s, [key]: v }));
    form.reset();
  };
  const { errors } = form;

  const reportOptions = [
    { value: '', label: 'Aucune période' },
    ...sortReports(dataset).map((r) => ({
      value: r.id,
      label: `${formatPeriod(r.measuredFrom, r.measuredTo)} (${r.periodDays} jours)`,
    })),
  ];

  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className="stack" style={{ gap: '1rem' }}>
      <Fieldset legend="Votre observation" hint="Une remarque personnelle pour vous rappeler le contexte : repas, activité, déplacement, ressenti…">
        <InputField
          id="obs-date"
          type="date"
          label="Date"
          value={values.date}
          max={todayISO}
          onChange={set('date')}
          error={errors.date}
        />
        <SelectField
          id="obs-report"
          label="Période analysée liée"
          hint="Facultatif : retrouvez cette observation à côté du bilan concerné."
          value={values.linkedReportId}
          onChange={set('linkedReportId')}
          options={reportOptions}
          error={errors.linkedReportId}
        />
        <div className="form-wide">
          <TextAreaField
            id="obs-text"
            label="Observation"
            value={values.text}
            maxLength={1000}
            onChange={set('text')}
            error={errors.text}
          />
        </div>
      </Fieldset>
      <FormFeedback form={form} />
      <SubmitRow form={form} label={submitLabel}>
        {children}
      </SubmitRow>
    </form>
  );
}
