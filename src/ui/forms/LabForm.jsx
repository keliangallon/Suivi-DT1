import { useState } from 'react';
import { useApp } from '../../state/AppContext.jsx';
import { validateLabResult } from '../../domain/validation.js';
import { FormFeedback, Fieldset, InputField, SubmitRow, useEntryForm } from './formKit.jsx';

/** HbA1c biologique : valeur mesurée en laboratoire (prise de sang). */
export default function LabForm({ onSaved, submitLabel = 'Enregistrer l’HbA1c', children }) {
  const { prefs, dataset, todayISO, label } = useApp();
  const [values, setValues] = useState({ date: todayISO, hba1c: '', laboratory: '' });

  const form = useEntryForm({
    collection: 'labResults',
    onSaved,
    validate: () => validateLabResult(values, { todayISO, units: prefs.units, dataset }),
  });
  const set = (key) => (v) => {
    setValues((s) => ({ ...s, [key]: v }));
    form.reset();
  };
  const { errors } = form;

  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className="stack" style={{ gap: '1rem' }}>
      <Fieldset legend="Résultat de laboratoire" hint="Valeur mesurée par une prise de sang : c’est la valeur de référence du suivi de l’HbA1c.">
        <InputField
          id="lab-date"
          type="date"
          label="Date de la prise de sang"
          value={values.date}
          max={todayISO}
          onChange={set('date')}
          error={errors.date}
        />
        <InputField
          id="lab-hba1c"
          numeric
          label={`${label('hba1c')} — HbA1c biologique`}
          unit={prefs.units.hba1c}
          value={values.hba1c}
          onChange={set('hba1c')}
          error={errors.hba1c}
        />
        <InputField
          id="lab-laboratory"
          label="Laboratoire"
          hint="Facultatif."
          value={values.laboratory}
          maxLength={80}
          onChange={set('laboratory')}
          error={errors.laboratory}
        />
      </Fieldset>
      <p className="muted small">
        Cette valeur est enregistrée séparément du GMI. Si cette prise de sang a eu lieu lors d’une consultation ou d’une
        hospitalisation, vous pourrez ensuite la rattacher à cette référence médicale : elle ne sera pas enregistrée deux fois.
      </p>
      <FormFeedback form={form} />
      <SubmitRow form={form} label={submitLabel}>
        {children}
      </SubmitRow>
    </form>
  );
}
