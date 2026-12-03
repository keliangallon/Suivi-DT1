// Validation des saisies manuelles. Fonctions PURES : elles reçoivent les valeurs telles
// que tapées (chaînes, dans les unités d'affichage du patient) et renvoient
//   { ok, errors, warnings, entry }
//  - errors   : bloquent l'enregistrement (champ → message ; `_form` pour une erreur globale) ;
//  - warnings : à confirmer par le patient (incohérence possible, jamais une accusation) ;
//  - entry    : l'enregistrement normalisé, en unités de stockage (mg/dL, %), prêt à être écrit.
//
// Principes (cahier des charges §12) :
//  - une valeur non renseignée reste `null`, jamais `0` ;
//  - aucune valeur n'est inventée, déduite ou recalculée (le GMI est saisi tel que fourni, D5) ;
//  - les plages ci-dessous ne sont que des garde-fous de PLAUSIBILITÉ de saisie (faute de
//    frappe, mauvaise unité). Ce ne sont ni des seuils médicaux ni des cibles.

import { addDays, daysBetween, isoLocal, parseISO } from './dates.js';
import { convertGlucose, convertHba1c, toStorageGlucose, toStorageHba1c } from './units.js';
import { REFERENCE_KINDS } from './timeline.js';

export const PERIOD_PRESETS = [7, 14, 30, 90];
export const MAX_PERIOD_DAYS = 90;
export const MIN_DATE = '2000-01-01';

// Garde-fous de plausibilité (unités de stockage)
const GLUCOSE_RANGE = [40, 450]; // mg/dL
const PERCENT_RANGE = [0, 100];
const HBA1C_RANGE = [3, 20]; // %

const frNumber = (v, max = 1) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: max }).format(v);

/** Lit un nombre saisi : accepte la virgule décimale. */
export function parseNumber(raw) {
  if (raw === null || raw === undefined) return { empty: true };
  const s = String(raw).trim().replace(/\s/g, '').replace(',', '.');
  if (s === '') return { empty: true };
  if (!/^\d+(\.\d+)?$/.test(s)) return { invalid: true };
  return { value: Number(s) };
}

function isValidISODate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return isoLocal(parseISO(iso)) === iso;
}

function checkDate(errors, field, iso, todayISO, label, { required = true } = {}) {
  if (!iso) {
    if (required) errors[field] = `Indiquez ${label}.`;
    return false;
  }
  if (!isValidISODate(iso)) {
    errors[field] = 'Date invalide.';
    return false;
  }
  if (iso > todayISO) {
    errors[field] = 'Cette date est dans le futur : on enregistre uniquement des mesures déjà réalisées.';
    return false;
  }
  if (iso < MIN_DATE) {
    errors[field] = 'Date trop ancienne : vérifiez l’année.';
    return false;
  }
  return true;
}

/**
 * Lit un champ numérique. `kind` : 'glucose' | 'hba1c' | 'percent'.
 * Renvoie la valeur EN UNITÉ DE STOCKAGE, ou null si le champ est vide / invalide.
 */
function readNumber(values, field, ctx, errors, kind, { required = false, label } = {}) {
  const parsed = parseNumber(values[field]);
  if (parsed.empty) {
    if (required) errors[field] = `Indiquez ${label ?? 'une valeur'}.`;
    return null;
  }
  if (parsed.invalid) {
    errors[field] = 'Saisissez un nombre (par exemple 7,2).';
    return null;
  }
  const { units } = ctx;
  let stored;
  let range;
  let display;
  if (kind === 'glucose') {
    stored = toStorageGlucose(parsed.value, units.glucose);
    range = GLUCOSE_RANGE;
    display = [
      frNumber(convertGlucose(range[0], units.glucose)),
      frNumber(convertGlucose(range[1], units.glucose)),
      units.glucose,
    ];
  } else if (kind === 'hba1c') {
    stored = toStorageHba1c(parsed.value, units.hba1c);
    range = HBA1C_RANGE;
    display = [
      frNumber(convertHba1c(range[0], units.hba1c), 0),
      frNumber(convertHba1c(range[1], units.hba1c), 0),
      units.hba1c,
    ];
  } else {
    stored = parsed.value;
    range = PERCENT_RANGE;
    display = [range[0], range[1], '%'];
  }
  if (stored < range[0] || stored > range[1]) {
    errors[field] = `Valeur peu plausible (attendu entre ${display[0]} et ${display[1]} ${display[2]}). Vérifiez la saisie et l'unité.`;
    return null;
  }
  return stored;
}

function readPeriod(values, errors, { required = true } = {}) {
  const raw = values.periodDays;
  if (!raw && !required) return null;
  const days = raw === 'other' ? parseNumber(values.customDays) : parseNumber(raw);
  const field = raw === 'other' ? 'customDays' : 'periodDays';
  if (days.empty || days.invalid || !Number.isInteger(days.value)) {
    errors[field] = 'Indiquez la durée de la période, en jours.';
    return null;
  }
  if (days.value < 1 || days.value > MAX_PERIOD_DAYS) {
    errors[field] = `La durée doit être comprise entre 1 et ${MAX_PERIOD_DAYS} jours.`;
    return null;
  }
  return days.value;
}

const finish = (errors, warnings, entry) => ({
  ok: Object.keys(errors).length === 0,
  errors,
  warnings,
  entry: Object.keys(errors).length === 0 ? entry : null,
});

// ───────────────────────────── Bilan capteur ─────────────────────────────

/** values : { periodDays, customDays, measuredTo, coverage, meanGlucose, tir, tbr1, tbr2, tar1, tar2, cv, gmi } */
export function validateSensorReport(values, ctx) {
  const errors = {};
  const warnings = [];
  const { todayISO, dataset } = ctx;

  const periodDays = readPeriod(values, errors);
  const dateOk = checkDate(errors, 'measuredTo', values.measuredTo, todayISO, 'le dernier jour de la période');

  const coveragePct = readNumber(values, 'coverage', ctx, errors, 'percent');
  const meanGlucose = readNumber(values, 'meanGlucose', ctx, errors, 'glucose');
  const tir = readNumber(values, 'tir', ctx, errors, 'percent');
  const tbr1 = readNumber(values, 'tbr1', ctx, errors, 'percent');
  const tbr2 = readNumber(values, 'tbr2', ctx, errors, 'percent');
  const tar1 = readNumber(values, 'tar1', ctx, errors, 'percent');
  const tar2 = readNumber(values, 'tar2', ctx, errors, 'percent');
  const cv = readNumber(values, 'cv', ctx, errors, 'percent');
  const gmi = readNumber(values, 'gmi', ctx, errors, 'hba1c');

  const indicators = [meanGlucose, tir, tbr1, tbr2, tar1, tar2, cv, gmi];
  const hasInvalidField = Object.keys(errors).some((k) => !['periodDays', 'customDays', 'measuredTo'].includes(k));
  if (!hasInvalidField && indicators.every((v) => v === null)) {
    errors._form = 'Renseignez au moins un indicateur du bilan.';
  }

  let measuredFrom = null;
  if (dateOk && periodDays) {
    measuredFrom = isoLocal(addDays(parseISO(values.measuredTo), -(periodDays - 1)));
    const duplicate = (dataset?.sensorReports ?? []).find(
      (r) => r.measuredTo === values.measuredTo && r.periodDays === periodDays,
    );
    if (duplicate) {
      errors._form =
        'Un bilan de même durée existe déjà pour cette période. Les données déjà enregistrées ne sont jamais écrasées : modifiez la période si c’est un autre bilan.';
    }
  }

  // Incohérences possibles : à confirmer, jamais bloquantes (voir D4 pour la convention des niveaux 2)
  if (tbr1 !== null && tbr2 !== null && tbr2 > tbr1) {
    warnings.push(
      'Le temps en hypoglycémie importante dépasse le temps en hypoglycémie : vérifiez les deux valeurs (le niveau 2 est inclus dans le niveau 1).',
    );
  }
  if (tar1 !== null && tar2 !== null && tar2 > tar1) {
    warnings.push(
      'Le temps en hyperglycémie importante dépasse le temps en hyperglycémie : vérifiez les deux valeurs (le niveau 2 est inclus dans le niveau 1).',
    );
  }
  if (tir !== null && tbr1 !== null && tar1 !== null) {
    const sum = tir + tbr1 + tar1;
    if (sum < 98 || sum > 102) {
      warnings.push(
        `TIR + TBR + TAR font ${frNumber(sum)} % au lieu de 100 % environ : vérifiez les valeurs recopiées.`,
      );
    }
  }

  return finish(errors, warnings, {
    measuredFrom,
    measuredTo: values.measuredTo,
    periodDays,
    coveragePct,
    meanGlucose,
    tir,
    tbr1,
    tbr2,
    tar1,
    tar2,
    cv,
    gmi,
    enteredAt: todayISO,
  });
}

// ───────────────────────── HbA1c biologique (laboratoire) ─────────────────────────

/** values : { date, hba1c, laboratory } */
export function validateLabResult(values, ctx) {
  const errors = {};
  const warnings = [];
  const { todayISO, dataset } = ctx;

  const dateOk = checkDate(errors, 'date', values.date, todayISO, 'la date de la prise de sang');
  const hba1c = readNumber(values, 'hba1c', ctx, errors, 'hba1c', { required: true, label: 'l’HbA1c mesurée' });
  const laboratory = (values.laboratory ?? '').trim();
  if (laboratory.length > 80) errors.laboratory = '80 caractères au maximum.';

  if (dateOk && hba1c !== null) {
    const duplicate = (dataset?.labResults ?? []).find((l) => l.date === values.date && l.hba1c === hba1c);
    if (duplicate) {
      errors._form =
        'Cette HbA1c biologique est déjà enregistrée à cette date. Pour la rattacher à une consultation ou une hospitalisation, utilisez « Référence médicale » : elle ne sera pas enregistrée deux fois.';
    }
  }

  return finish(errors, warnings, {
    date: values.date,
    hba1c,
    laboratory: laboratory || null,
    enteredAt: todayISO,
  });
}

// ───────────────────────── GMI : estimation du capteur ─────────────────────────

/** values : { date, value, periodDays ('' = non précisée), customDays } */
export function validateGmiEstimate(values, ctx) {
  const errors = {};
  const warnings = [];
  const { todayISO, dataset } = ctx;

  const dateOk = checkDate(errors, 'date', values.date, todayISO, 'la date de l’estimation');
  const value = readNumber(values, 'value', ctx, errors, 'hba1c', {
    required: true,
    label: 'le GMI indiqué par votre capteur',
  });
  const periodDays = readPeriod(values, errors, { required: false });

  if (dateOk) {
    if ((dataset?.gmiEstimates ?? []).some((g) => g.date === values.date)) {
      errors._form = 'Une estimation GMI est déjà enregistrée à cette date. Les données existantes ne sont jamais écrasées.';
    } else if ((dataset?.sensorReports ?? []).some((r) => r.measuredTo === values.date && r.gmi != null)) {
      warnings.push(
        'Un bilan capteur de la même date contient déjà un GMI : l’enregistrer à part créerait un doublon. Cette saisie n’est utile que si le GMI ne figure pas déjà dans un bilan.',
      );
    }
  }

  return finish(errors, warnings, {
    date: values.date,
    value,
    periodDays,
    measuredFrom: dateOk && periodDays ? isoLocal(addDays(parseISO(values.date), -(periodDays - 1))) : null,
    enteredAt: todayISO,
  });
}

// ───────────────────────────── Observation ─────────────────────────────

/** values : { date, text, linkedReportId } */
export function validateObservation(values, ctx) {
  const errors = {};
  const { todayISO, dataset } = ctx;

  checkDate(errors, 'date', values.date, todayISO, 'la date de l’observation');
  const text = (values.text ?? '').trim();
  if (!text) errors.text = 'Écrivez votre observation.';
  else if (text.length > 1000) errors.text = '1 000 caractères au maximum.';

  const linkedReportId = values.linkedReportId || null;
  if (linkedReportId && !(dataset?.sensorReports ?? []).some((r) => r.id === linkedReportId)) {
    errors.linkedReportId = 'Ce bilan n’existe pas.';
  }

  return finish(errors, [], { date: values.date, text, linkedReportId });
}

// ───────────────────────── Référence médicale ─────────────────────────

/** values : { kind, date, place, labResultId, sensorReportId } */
export function validateReference(values, ctx) {
  const errors = {};
  const warnings = [];
  const { todayISO, dataset } = ctx;
  const refs = dataset?.references ?? [];

  if (!REFERENCE_KINDS[values.kind]) errors.kind = 'Choisissez la nature de la référence.';
  const dateOk = checkDate(errors, 'date', values.date, todayISO, 'la date de la référence');
  const place = (values.place ?? '').trim();
  if (place.length > 80) errors.place = '80 caractères au maximum.';

  const labResultId = values.labResultId || null;
  const sensorReportId = values.sensorReportId || null;

  const lab = labResultId ? (dataset?.labResults ?? []).find((l) => l.id === labResultId) : null;
  const report = sensorReportId ? (dataset?.sensorReports ?? []).find((s) => s.id === sensorReportId) : null;
  if (labResultId && !lab) errors.labResultId = 'Ce résultat n’existe pas.';
  if (sensorReportId && !report) errors.sensorReportId = 'Ce bilan n’existe pas.';

  // Anti-doublon : un résultat ou un bilan n'est rattaché qu'à UNE référence
  if (lab && refs.some((r) => r.labResultId === lab.id)) {
    errors.labResultId = 'Cette prise de sang est déjà rattachée à une autre référence.';
  }
  if (report && refs.some((r) => r.sensorReportId === report.id)) {
    errors.sensorReportId = 'Ce bilan capteur est déjà rattaché à une autre référence.';
  }

  if (dateOk && lab && Math.abs(daysBetween(lab.date, values.date)) > 7) {
    warnings.push('La prise de sang rattachée date de plus de 7 jours avant ou après cette référence : vérifiez le rattachement.');
  }
  if (dateOk && report && Math.abs(daysBetween(report.measuredTo, values.date)) > 14) {
    warnings.push('Le bilan capteur rattaché se termine plus de 14 jours avant ou après cette référence : vérifiez le rattachement.');
  }

  return finish(errors, warnings, {
    kind: values.kind,
    date: values.date,
    title: REFERENCE_KINDS[values.kind] ?? '',
    place: place || null,
    labResultId,
    sensorReportId,
  });
}
