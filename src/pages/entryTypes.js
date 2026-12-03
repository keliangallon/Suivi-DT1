import SensorForm from '../ui/forms/SensorForm.jsx';
import LabForm from '../ui/forms/LabForm.jsx';
import GmiForm from '../ui/forms/GmiForm.jsx';
import ObservationForm from '../ui/forms/ObservationForm.jsx';
import ReferenceForm from '../ui/forms/ReferenceForm.jsx';
import { formatDate } from '../domain/dates.js';

// Les types de saisie manuelle (route /saisie/:type). `collection` = clé du jeu de données.
export const ENTRY_TYPES = {
  bilan: {
    label: 'Bilan capteur',
    icon: 'sensor',
    collection: 'sensorReports',
    description: 'Les indicateurs de votre capteur sur une période (7, 14 jours…).',
    after: '/resultats',
    Form: SensorForm,
  },
  hba1c: {
    label: 'HbA1c biologique',
    icon: 'flask',
    collection: 'labResults',
    description: 'La valeur mesurée en laboratoire, avec la date de la prise de sang.',
    after: '/resultats',
    Form: LabForm,
  },
  gmi: {
    label: 'GMI — estimation du capteur',
    icon: 'sensor',
    collection: 'gmiEstimates',
    description: 'L’estimation de l’HbA1c donnée par le capteur, enregistrée à part.',
    after: '/resultats',
    Form: GmiForm,
  },
  observation: {
    label: 'Observation',
    icon: 'note',
    collection: 'observations',
    description: 'Une remarque personnelle, éventuellement liée à une période.',
    after: '/historique',
    Form: ObservationForm,
  },
  reference: {
    label: 'Référence médicale',
    icon: 'calendar',
    collection: 'references',
    description: 'Consultation, hospitalisation ou hôpital de jour, avec ses résultats rattachés.',
    after: '/historique',
    Form: ReferenceForm,
  },
};

export const COLLECTION_LABELS = {
  sensorReports: 'Bilan capteur',
  labResults: 'HbA1c biologique',
  gmiEstimates: 'GMI (estimation)',
  observations: 'Observation',
  references: 'Référence médicale',
};

/** Description courte d'une saisie, pour les listes. */
export function describeEntry(collection, entry, fmt) {
  switch (collection) {
    case 'sensorReports':
      return `${entry.periodDays} jours, jusqu’au ${formatDate(entry.measuredTo)}`;
    case 'labResults':
      return `${fmt('hba1c', entry.hba1c)} · prise de sang du ${formatDate(entry.date)}`;
    case 'gmiEstimates':
      return `${fmt('gmi', entry.value)} · estimation du ${formatDate(entry.date)}`;
    case 'observations':
      return entry.text.length > 70 ? `${entry.text.slice(0, 70)}…` : entry.text;
    case 'references':
      return `${entry.title} du ${formatDate(entry.date)}`;
    default:
      return '';
  }
}

/** Toutes les saisies manuelles d'un jeu de données, de la plus récente à la plus ancienne. */
export function listUserEntries(dataset) {
  return Object.keys(COLLECTION_LABELS)
    .flatMap((collection) =>
      (dataset[collection] ?? []).filter((e) => e.isUserEntry).map((entry) => ({ collection, entry })),
    )
    // id = u-<type>-<horodatage base 36><aléa> : on trie sur l'horodatage, pas sur la lettre du type
    .sort((a, b) => b.entry.id.split('-')[2].localeCompare(a.entry.id.split('-')[2]));
}
