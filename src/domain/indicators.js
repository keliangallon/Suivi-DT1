// Définition des indicateurs. Source de vérité pour les noms par défaut, les
// définitions et la façon de formater les valeurs.
//
// RÈGLES (cahier des charges §5, §6) :
//  - le GMI (estimation du capteur) et l'HbA1c biologique (laboratoire) sont deux
//    indicateurs distincts, jamais confondus ;
//  - renommer un indicateur ne change JAMAIS ses calculs ni sa définition ;
//  - les seuils ci-dessous sont ceux ENVISAGÉS ; ils doivent être validés avant
//    toute implémentation de calcul (voir « Points à décider »).

import {
  convertGlucose,
  convertGlucoseDelta,
  convertHba1c,
  convertHba1cDelta,
} from './units.js';

export const ORIGINS = {
  sensor: {
    label: 'Capteur',
    description: 'Valeur issue des données du capteur de glucose.',
  },
  'sensor-estimate': {
    label: 'Estimation capteur',
    description: "Estimation calculée à partir du capteur. Ce n'est pas une mesure de laboratoire.",
  },
  lab: {
    label: 'Laboratoire',
    description: 'Valeur mesurée en laboratoire par une prise de sang.',
  },
};

// kind : 'glucose' | 'percent' | 'hba1c'  ·  better : 'higher' | 'lower' | 'neutral'
// tolerance : écart (en unité de stockage) en dessous duquel on parle de « stable »
export const INDICATORS = [
  {
    key: 'meanGlucose',
    defaultAbbr: 'Moy.',
    name: 'Glycémie moyenne',
    kind: 'glucose',
    origin: 'sensor',
    better: 'neutral',
    tolerance: 3,
    description: 'Moyenne des glycémies mesurées par le capteur sur la période analysée.',
  },
  {
    key: 'tir',
    defaultAbbr: 'TIR',
    name: 'Temps dans la cible',
    kind: 'percent',
    origin: 'sensor',
    better: 'higher',
    tolerance: 1,
    description: 'Part du temps passée dans la cible glycémique (envisagé : 70 à 180 mg/dL).',
  },
  {
    key: 'tbr1',
    defaultAbbr: 'TBR',
    name: 'Temps en hypoglycémie',
    kind: 'percent',
    origin: 'sensor',
    better: 'lower',
    tolerance: 1,
    description: 'Part du temps passée sous 70 mg/dL (seuil envisagé, à valider).',
  },
  {
    key: 'tbr2',
    defaultAbbr: 'TBR 2',
    name: 'Temps en hypoglycémie importante',
    kind: 'percent',
    origin: 'sensor',
    better: 'lower',
    tolerance: 0.5,
    description: 'Part du temps passée sous 54 mg/dL (seuil envisagé, à valider).',
  },
  {
    key: 'tar1',
    defaultAbbr: 'TAR',
    name: 'Temps en hyperglycémie',
    kind: 'percent',
    origin: 'sensor',
    better: 'lower',
    tolerance: 1,
    description: 'Part du temps passée au-dessus de 180 mg/dL (seuil envisagé, à valider).',
  },
  {
    key: 'tar2',
    defaultAbbr: 'TAR 2',
    name: 'Temps en hyperglycémie importante',
    kind: 'percent',
    origin: 'sensor',
    better: 'lower',
    tolerance: 1,
    description: 'Part du temps passée au-dessus de 250 mg/dL (seuil envisagé, à valider).',
  },
  {
    key: 'cv',
    defaultAbbr: 'CV',
    name: 'Coefficient de variation',
    kind: 'percent',
    origin: 'sensor',
    better: 'lower',
    tolerance: 1,
    description: 'Mesure de la variabilité des glycémies autour de la moyenne.',
  },
  {
    key: 'gmi',
    defaultAbbr: 'GMI',
    name: 'HbA1c estimée par le capteur (GMI)',
    kind: 'hba1c',
    origin: 'sensor-estimate',
    better: 'lower',
    tolerance: 0.1,
    description:
      "Estimation de l'HbA1c calculée à partir du capteur. Elle donne une indication entre deux prises de sang, sans la remplacer.",
  },
  {
    key: 'hba1c',
    defaultAbbr: 'HbA1c',
    name: 'HbA1c biologique',
    kind: 'hba1c',
    origin: 'lab',
    better: 'lower',
    tolerance: 0.1,
    description:
      "Valeur mesurée en laboratoire. C'est la valeur de référence pour le suivi de l'HbA1c.",
  },
];

export const SENSOR_KEYS = ['meanGlucose', 'tir', 'tbr1', 'tbr2', 'tar1', 'tar2', 'cv', 'gmi'];
export const ALL_KEYS = INDICATORS.map((i) => i.key);
export const DEFAULT_ORDER = ['tir', 'tbr1', 'tar1', 'meanGlucose', 'gmi', 'hba1c', 'tbr2', 'tar2', 'cv'];
export const DEFAULT_HIDDEN = ['tbr2', 'tar2', 'cv'];

export function getIndicator(key) {
  return INDICATORS.find((i) => i.key === key);
}

const nf = (digits) =>
  new Intl.NumberFormat('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

const isMissing = (v) => v === null || v === undefined || Number.isNaN(v);

/** Formate une valeur. Une valeur absente s'affiche « — », jamais « 0 ». */
export function formatValue(def, value, units) {
  if (isMissing(value)) return '—';
  switch (def.kind) {
    case 'glucose':
      return units.glucose === 'mmol/L'
        ? `${nf(1).format(convertGlucose(value, 'mmol/L'))} mmol/L`
        : `${nf(0).format(value)} mg/dL`;
    case 'percent':
      return `${nf(Number.isInteger(value) ? 0 : 1).format(value)} %`;
    case 'hba1c':
      return units.hba1c === 'mmol/mol'
        ? `${nf(0).format(convertHba1c(value, 'mmol/mol'))} mmol/mol`
        : `${nf(1).format(value)} %`;
    default:
      return String(value);
  }
}

/** Formate un écart signé (évolution). */
export function formatDelta(def, delta, units) {
  if (isMissing(delta)) return '—';
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : '';
  const abs = Math.abs(delta);
  switch (def.kind) {
    case 'glucose':
      return units.glucose === 'mmol/L'
        ? `${sign}${nf(1).format(convertGlucoseDelta(abs, 'mmol/L'))} mmol/L`
        : `${sign}${nf(0).format(abs)} mg/dL`;
    case 'percent':
      return `${sign}${nf(1).format(abs)} pt`;
    case 'hba1c':
      return units.hba1c === 'mmol/mol'
        ? `${sign}${nf(0).format(convertHba1cDelta(abs, 'mmol/mol'))} mmol/mol`
        : `${sign}${nf(1).format(abs)} pt`;
    default:
      return `${sign}${abs}`;
  }
}

/** 'improved' | 'worse' | 'stable' | 'neutral' (ne porte aucun jugement pour la moyenne). */
export function classifyDelta(def, delta) {
  if (isMissing(delta)) return 'neutral';
  if (Math.abs(delta) < def.tolerance) return 'stable';
  if (def.better === 'neutral') return 'neutral';
  const up = delta > 0;
  if (def.better === 'higher') return up ? 'improved' : 'worse';
  return up ? 'worse' : 'improved';
}
