import { useState } from 'react';
import { useApp } from '../../state/AppContext.jsx';
import { sortByDateDesc, sortReports } from '../../domain/comparison.js';
import { formatDate, formatPeriod } from '../../domain/dates.js';
import { REFERENCE_KINDS } from '../../domain/timeline.js';
import { validateReference } from '../../domain/validation.js';
import { FormFeedback, Fieldset, InputField, SelectField, SubmitRow, useEntryForm } from './formKit.jsx';

/**
 * Référence médicale officielle (consultation, hospitalisation, hôpital de jour, autre bilan).
 * Anti-doublon : on RATTACHE une prise de sang ou un bilan capteur déjà enregistrés, sans les
 * saisir une seconde fois. Un résultat ou un bilan n'est rattaché qu'à une seule référence.
 */
export default function ReferenceForm({ defaults = {}, onSaved, submitLabel = 'Enregistrer la référence', children }) {
  const { prefs, dataset, todayISO, fmt } = useApp();
  const [values, setValues] = useState({
    kind: 'consultation',
    date: defaults.date ?? todayISO,
    place: '',
    labResultId: defaults.labResultId ?? '',
    sensorReportId: defaults.sensorReportId ?? '',
  });

  const form = useEntryForm({
    collection: 'references',
    onSaved,
    validate: () => validateReference(values, { todayISO, units: prefs.units, dataset }),
  });
  const set = (key) => (v) => {
    setValues((s) => ({ ...s, [key]: v }));
    form.reset();
  };
  const { errors } = form;

  const linkedLabs = new Set(dataset.references.map((r) => r.labResultId).filter(Boolean));
  const linkedReports = new Set(dataset.references.map((r) => r.sensorReportId).filter(Boolean));

  const labOptions = [
    { value: '', label: 'Aucune' },
    ...sortByDateDesc(dataset.labResults.filter((l) => !linkedLabs.has(l.id))).map((l) => ({
      value: l.id,
      label: `${formatDate(l.date)} — HbA1c ${fmt('hba1c', l.hba1c)}`,
    })),
  ];
  const reportOptions = [
    { value: '', label: 'Aucun' },
    ...sortReports(dataset)
      .filter((r) => !linkedReports.has(r.id))
      .map((r) => ({ value: r.id, label: `${formatPeriod(r.measuredFrom, r.measuredTo)} (${r.periodDays} jours)` })),
  ];

  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className="stack" style={{ gap: '1rem' }}>
      <Fieldset legend="Référence médicale" hint="La dernière consultation, hospitalisation, hôpital de jour ou autre bilan médical : c’est la référence de comparaison par défaut du tableau de bord.">
        <SelectField
          id="ref-kind"
          label="Nature"
          value={values.kind}
          onChange={set('kind')}
          options={Object.entries(REFERENCE_KINDS).map(([value, label]) => ({ value, label }))}
          error={errors.kind}
        />
        <InputField id="ref-date" type="date" label="Date" value={values.date} max={todayISO} onChange={set('date')} error={errors.date} />
        <InputField
          id="ref-place"
          label="Établissement ou professionnel"
          hint="Facultatif."
          value={values.place}
          maxLength={80}
          onChange={set('place')}
          error={errors.place}
        />
      </Fieldset>
      <Fieldset legend="Rattacher des résultats déjà enregistrés" hint="Pour ne rien enregistrer deux fois, choisissez la prise de sang et le bilan capteur qui correspondent à cette référence.">
        <SelectField
          id="ref-lab"
          label="Prise de sang (HbA1c biologique)"
          value={values.labResultId}
          onChange={set('labResultId')}
          options={labOptions}
          error={errors.labResultId}
        />
        <SelectField
          id="ref-report"
          label="Bilan capteur"
          value={values.sensorReportId}
          onChange={set('sensorReportId')}
          options={reportOptions}
          error={errors.sensorReportId}
        />
      </Fieldset>
      <FormFeedback form={form} />
      <SubmitRow form={form} label={submitLabel}>
        {children}
      </SubmitRow>
    </form>
  );
}
