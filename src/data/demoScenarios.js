// DONNÉES FICTIVES — aucune donnée médicale réelle.
// Tout ce fichier ne sert qu'à démontrer l'interface. Chaque objet porte `isDemo: true`.
//
// Les dates sont générées par rapport à aujourd'hui pour que les écarts de fraîcheur
// (« il y a 3 jours », « il y a 14 mois »…) restent cohérents quand on ouvre l'application.

import { addDays, isoLocal } from '../domain/dates.js';

export const SCENARIOS = [
  { id: 'regular', label: 'Suivi régulier', description: 'Bilans réguliers, objectifs en cours, quelques échéances à venir.' },
  { id: 'new', label: 'Nouveau patient (aucune donnée)', description: 'Aucune donnée : le tableau de bord invite à démarrer, sans zéros affichés.' },
  { id: 'stale', label: 'Données anciennes', description: 'Dernières données datant de plus de deux mois.' },
  { id: 'noGoals', label: 'Patient sans objectif', description: 'Des données, mais aucun objectif défini.' },
  { id: 'deadlines', label: 'Échéances en attente', description: 'Ordonnance, stocks et péremptions à surveiller.' },
  { id: 'absence', label: 'Retour après longue absence', description: 'Dernières données datant de plus d’un an. Message bienveillant, sans culpabilisation.' },
];

const WIGGLE = [0, 1, -1, 0.5, -0.5, 1, -1, 0];
const w = (i) => WIGGLE[i % WIGGLE.length];
const round1 = (v) => Math.round(v * 10) / 10;

function emptyTreatment() {
  return { insulins: [], settingsHistory: [], devices: [], supplies: [], prescriptions: [], emergency: [] };
}

function makeSensorReports(iso, endOffsets, periodDays) {
  const n = endOffsets.length;
  return endOffsets.map((off, i) => {
    const age = n === 1 ? 0 : i / (n - 1); // 0 = récent, 1 = ancien : valeurs qui s'améliorent avec le temps
    const meanGlucose = Math.round(148 + age * 38 + w(i) * 4);
    const tir = Math.round(70 - age * 20 + w(i + 1) * 2);
    const tbr1 = round1(Math.max(0.5, 3 + w(i)));
    const tar1 = round1(100 - tir - tbr1); // TIR + TBR + TAR = 100 %
    return {
      id: periodDays === 14 ? `s-${off}` : `s${periodDays}-${off}`,
      measuredFrom: iso(off + periodDays - 1),
      measuredTo: iso(off),
      periodDays,
      enteredAt: iso(Math.max(0, off - 1)),
      coveragePct: periodDays === 14 ? (i === 4 ? 64 : 90 + ((i * 3) % 8)) : 95,
      meanGlucose,
      tir,
      tbr1,
      tbr2: round1(tbr1 * 0.25),
      tar1,
      tar2: round1(tar1 * 0.35),
      cv: round1(33 + age * 5 + w(i)),
      gmi: round1(3.31 + 0.02392 * meanGlucose),
      isDemo: true,
    };
  });
}

function makeTreatment(iso, shift, t) {
  const rangeSets = (grams) => [
    { from: '06:00', to: '11:00', value: `1 U pour ${grams[0]} g` },
    { from: '11:00', to: '18:00', value: `1 U pour ${grams[1]} g` },
    { from: '18:00', to: '06:00', value: `1 U pour ${grams[2]} g` },
  ];
  return {
    insulins: [
      { id: 'ins-1', name: 'Insuline rapide (exemple fictif)', role: 'Repas et corrections', deviceId: 'dev-pen' },
      { id: 'ins-2', name: 'Insuline basale (exemple fictive)', role: 'Fond', deviceId: 'dev-pen' },
    ],
    settingsHistory: [
      {
        id: 'ts-2',
        validFrom: iso(95 + shift),
        ratios: rangeSets([10, 12, 11]),
        correction: [{ from: '00:00', to: '24:00', value: '1 U pour 50 mg/dL' }],
        basal: [{ from: '00:00', to: '24:00', value: '1 injection par jour' }],
      },
      {
        id: 'ts-1',
        validFrom: iso(300 + shift),
        ratios: rangeSets([12, 12, 12]),
        correction: [{ from: '00:00', to: '24:00', value: '1 U pour 55 mg/dL' }],
        basal: [{ from: '00:00', to: '24:00', value: '1 injection par jour' }],
      },
    ],
    devices: [
      { id: 'dev-pen', type: 'Stylo', name: 'Stylo à insuline (fictif)', since: iso(400 + shift), nextChange: null },
      { id: 'dev-cgm', type: 'Capteur', name: 'Capteur de glucose (fictif)', since: iso(300 + shift), nextChange: iso(t.sensorChange) },
    ],
    supplies: [
      { id: 'sup-1', name: 'Aiguilles de stylo (fictif)', stock: t.lowStock ? 8 : 42, unit: 'unités', alertBelow: 20 },
      { id: 'sup-2', name: 'Capteurs (fictif)', stock: t.lowStock ? 1 : 3, unit: 'unités', alertBelow: 1 },
    ],
    prescriptions: [
      {
        id: 'presc-1',
        name: 'Ordonnance insulines (fictive)',
        issuedAt: iso(150),
        validUntil: iso(t.prescription),
        renewalReminderDaysBefore: 15,
      },
    ],
    emergency: [{ id: 'urg-1', name: 'Glucagon (fictif)', expiresAt: iso(t.emergency) }],
  };
}

/** Construit un jeu de données fictif complet pour un scénario. */
export function buildScenario(id, today) {
  const T = today instanceof Date ? today : new Date(today);
  const iso = (off) => isoLocal(addDays(T, -off)); // iso(30) = il y a 30 jours ; iso(-30) = dans 30 jours

  const base = {
    scenario: id,
    isDemo: true,
    sensorReports: [],
    labResults: [],
    gmiEstimates: [],
    references: [],
    observations: [],
    goals: [],
    treatment: emptyTreatment(),
  };
  if (id === 'new') return base;

  const shift = id === 'stale' ? 72 : id === 'absence' ? 427 : 0;
  const treatmentDates =
    id === 'deadlines'
      ? { prescription: -6, emergency: -18, sensorChange: -2, lowStock: true }
      : id === 'absence'
        ? { prescription: 100, emergency: 30, sensorChange: 400, lowStock: true }
        : id === 'stale'
          ? { prescription: -5, emergency: -200, sensorChange: -8, lowStock: false }
          : { prescription: -30, emergency: -200, sensorChange: -8, lowStock: false };

  const ends = [3, 31, 60, 91, 121, 152, 182, 213].map((o) => o + shift);
  const sensorReports = [
    ...makeSensorReports(iso, ends, 14),
    ...makeSensorReports(iso, [3 + shift], 7),
  ];

  const labs = [
    { id: 'l-ref1', offset: 60, hba1c: 7.2 },
    { id: 'l-ref2', offset: 182, hba1c: 7.8 },
    { id: 'l-solo', offset: 274, hba1c: 8.2 },
  ].map((l) => ({
    id: l.id,
    date: iso(l.offset + shift),
    hba1c: l.hba1c,
    laboratory: 'Laboratoire (fictif)',
    enteredAt: iso(l.offset + shift - 1),
    isDemo: true,
  }));

  const goals =
    id === 'noGoals'
      ? []
      : [
          {
            id: 'g1',
            title: 'Atteindre au moins 70 % de temps dans la cible',
            metric: 'tir',
            source: 'sensor',
            periodDays: 14,
            op: '>=',
            value: 70,
            requiredConsecutive: 2,
            createdAt: iso(60 + shift),
            deadline: iso(shift - 90),
            isDemo: true,
          },
          {
            id: 'g2',
            title: 'Rester sous 4 % de temps en hypoglycémie',
            metric: 'tbr1',
            source: 'sensor',
            periodDays: 14,
            op: '<',
            value: 4,
            requiredConsecutive: 3,
            createdAt: iso(60 + shift),
            deadline: null,
            isDemo: true,
          },
          {
            id: 'g3',
            title: 'HbA1c biologique de 7,0 % ou moins',
            metric: 'hba1c',
            source: 'lab',
            op: '<=',
            value: 7.0,
            requiredConsecutive: 2,
            createdAt: iso(60 + shift),
            deadline: iso(shift - 120),
            isDemo: true,
          },
        ];

  return {
    ...base,
    sensorReports,
    labResults: labs,
    // Estimation GMI saisie à part (exemple fictif), entre deux bilans capteur
    gmiEstimates: [
      { id: 'gmi-1', date: iso(17 + shift), value: 7.0, periodDays: null, measuredFrom: null, enteredAt: iso(17 + shift), isDemo: true },
    ],
    references: [
      {
        id: 'ref-1',
        date: iso(60 + shift),
        kind: 'consultation',
        title: 'Consultation de diabétologie (fictive)',
        place: 'Centre fictif',
        labResultId: 'l-ref1',
        sensorReportId: `s-${60 + shift}`,
        isDemo: true,
      },
      {
        id: 'ref-2',
        date: iso(182 + shift),
        kind: 'hopital_jour',
        title: 'Hôpital de jour (fictif)',
        place: 'Hôpital fictif',
        labResultId: 'l-ref2',
        sensorReportId: `s-${182 + shift}`,
        isDemo: true,
      },
    ],
    observations: [
      {
        id: 'obs-1',
        date: iso(12 + shift),
        text: 'Semaine plus calme, repas à heures régulières. (Observation fictive)',
        linkedReportId: `s-${3 + shift}`,
        isDemo: true,
      },
      {
        id: 'obs-2',
        date: iso(45 + shift),
        text: 'Déplacement professionnel, horaires décalés. (Observation fictive)',
        linkedReportId: `s-${31 + shift}`,
        isDemo: true,
      },
    ],
    goals,
    treatment: makeTreatment(iso, shift, treatmentDates),
  };
}
