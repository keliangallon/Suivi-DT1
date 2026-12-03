// Chronologie personnelle (rubrique Historique), du plus récent au plus ancien.
//
// Chaque événement garde un lien vers les informations associées (`payload`, `related`).
// Anti-doublon : un résultat biologique rattaché à une référence médicale (consultation,
// hospitalisation…) est affiché DANS cette référence, pas une seconde fois à part.

import { formatDate, formatPeriod } from './dates.js';

export const EVENT_TYPES = {
  sensor: { label: 'Bilans capteur', icon: 'sensor' },
  lab: { label: 'Résultats biologiques', icon: 'flask' },
  gmi: { label: 'Estimations GMI', icon: 'sensor' },
  reference: { label: 'Références médicales', icon: 'calendar' },
  observation: { label: 'Observations', icon: 'note' },
  goal: { label: 'Objectifs', icon: 'target' },
  treatment: { label: 'Changements de traitement', icon: 'drop' },
};

export const REFERENCE_KINDS = {
  consultation: 'Consultation',
  hospitalisation: 'Hospitalisation',
  hopital_jour: 'Hôpital de jour',
  autre: 'Autre bilan médical',
};

export function buildTimeline(dataset) {
  const events = [];
  const linkedLabIds = new Set(dataset.references.map((r) => r.labResultId).filter(Boolean));

  dataset.sensorReports.forEach((report) => {
    const ref = dataset.references.find((r) => r.sensorReportId === report.id);
    events.push({
      id: `ev-${report.id}`,
      date: report.measuredTo,
      type: 'sensor',
      title: `Bilan capteur — ${report.periodDays} jours`,
      subtitle: formatPeriod(report.measuredFrom, report.measuredTo),
      payload: report,
      userEntry: !!report.isUserEntry,
      related: ref ? [`Associé à : ${ref.title} du ${formatDate(ref.date)}`] : [],
    });
  });

  (dataset.gmiEstimates ?? []).forEach((g) => {
    events.push({
      id: `ev-${g.id}`,
      date: g.date,
      type: 'gmi',
      title: 'Estimation GMI',
      subtitle: g.periodDays ? `Estimation du capteur · ${formatPeriod(g.measuredFrom, g.date)}` : 'Estimation du capteur',
      payload: g,
      userEntry: !!g.isUserEntry,
      related: [],
    });
  });

  dataset.labResults
    .filter((lab) => !linkedLabIds.has(lab.id))
    .forEach((lab) => {
      events.push({
        id: `ev-${lab.id}`,
        date: lab.date,
        type: 'lab',
        title: 'Résultat biologique',
        subtitle: lab.laboratory ?? 'Laboratoire',
        payload: lab,
        userEntry: !!lab.isUserEntry,
        related: [],
      });
    });

  dataset.references.forEach((ref) => {
    const lab = dataset.labResults.find((l) => l.id === ref.labResultId) ?? null;
    const report = dataset.sensorReports.find((s) => s.id === ref.sensorReportId) ?? null;
    const related = [];
    if (report) related.push(`Bilan capteur associé : ${formatPeriod(report.measuredFrom, report.measuredTo)}`);
    if (lab) related.push(`HbA1c biologique du ${formatDate(lab.date)}`);
    events.push({
      id: `ev-${ref.id}`,
      date: ref.date,
      type: 'reference',
      title: ref.title,
      // Pour une référence saisie, le titre est déjà la nature : on n'affiche que le lieu.
      subtitle:
        ref.title === REFERENCE_KINDS[ref.kind]
          ? ref.place ?? ''
          : `${REFERENCE_KINDS[ref.kind] ?? 'Référence médicale'}${ref.place ? ` · ${ref.place}` : ''}`,
      payload: { ref, lab, report },
      userEntry: !!ref.isUserEntry,
      related,
    });
  });

  dataset.observations.forEach((obs) => {
    const report = dataset.sensorReports.find((s) => s.id === obs.linkedReportId) ?? null;
    events.push({
      id: `ev-${obs.id}`,
      date: obs.date,
      type: 'observation',
      title: 'Observation personnelle',
      subtitle: '',
      payload: obs,
      userEntry: !!obs.isUserEntry,
      related: report ? [`Période analysée : ${formatPeriod(report.measuredFrom, report.measuredTo)}`] : [],
    });
  });

  dataset.goals.forEach((goal) => {
    events.push({
      id: `ev-${goal.id}`,
      date: goal.createdAt,
      type: 'goal',
      title: 'Objectif créé',
      subtitle: goal.title,
      payload: goal,
      related: [],
    });
  });

  const versions = dataset.treatment.settingsHistory;
  versions.forEach((version, index) => {
    const previous = versions[index + 1] ?? null; // l'historique est trié du plus récent au plus ancien
    events.push({
      id: `ev-${version.id}`,
      date: version.validFrom,
      type: 'treatment',
      title: previous ? 'Paramètres de traitement modifiés' : 'Paramètres de traitement enregistrés',
      subtitle: `Version du ${formatDate(version.validFrom)}`,
      payload: { version, previous },
      related: previous ? [`Remplace la version du ${formatDate(previous.validFrom)} (conservée)`] : [],
    });
  });

  return events.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}
