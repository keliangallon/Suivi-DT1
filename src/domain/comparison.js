// Comparaisons fiables : mêmes indicateurs, mêmes unités, périodes suffisamment
// comparables (cahier des charges §8). Rien n'est comparé sans signalement.
//
// Référence de comparaison par défaut = dernière référence médicale officielle
// (consultation, hospitalisation, hôpital de jour…) à laquelle un bilan capteur est
// associé. À défaut : bilan capteur précédent comparable, signalé comme tel.

import { SENSOR_KEYS, getIndicator, classifyDelta } from './indicators.js';

// Couverture minimale du capteur pour considérer un bilan comparable (à valider).
export const MIN_COVERAGE_PCT = 70;

/** Bilans capteur triés du plus récent au plus ancien (à date égale : période la plus longue d'abord). */
export function sortReports(dataset) {
  return [...dataset.sensorReports].sort(
    (a, b) => b.measuredTo.localeCompare(a.measuredTo) || b.periodDays - a.periodDays,
  );
}

export function sortByDateDesc(items, field = 'date') {
  return [...items].sort((a, b) => b[field].localeCompare(a[field]));
}

/** Retourne null si les deux bilans sont comparables, sinon la raison. */
export function incomparableReason(a, b) {
  if (!a || !b) return 'Il faut deux bilans pour comparer.';
  if (a.id === b.id) return 'Ce sont les mêmes données : rien à comparer.';
  if (a.periodDays !== b.periodDays) {
    return `Les périodes n'ont pas la même durée (${a.periodDays} jours et ${b.periodDays} jours).`;
  }
  const low = [a, b].find((r) => r.coveragePct != null && r.coveragePct < MIN_COVERAGE_PCT);
  if (low) {
    return `La couverture du capteur est insuffisante sur l'un des bilans (${low.coveragePct} % < ${MIN_COVERAGE_PCT} %).`;
  }
  return null;
}

function diff(current, baseline) {
  if (current == null || baseline == null) return null;
  return Math.round((current - baseline) * 100) / 100;
}

export function compareReports(current, baseline) {
  return SENSOR_KEYS.map((key) => {
    const delta = diff(current[key], baseline[key]);
    return {
      key,
      current: current[key] ?? null,
      baseline: baseline[key] ?? null,
      delta,
      status: classifyDelta(getIndicator(key), delta),
    };
  });
}

/**
 * Calcule la comparaison affichée sur le tableau de bord.
 * Retourne toujours un objet ; `items` est vide quand la comparaison n'est pas possible
 * (dans ce cas `reason` explique pourquoi).
 */
export function computeComparison(dataset) {
  const reports = sortReports(dataset);
  const labs = sortByDateDesc(dataset.labResults);
  const refs = sortByDateDesc(dataset.references);
  const result = {
    kind: null, // 'reference' | 'previous' | null
    reference: null,
    current: null,
    baseline: null,
    items: [],
    reason: null,
    hba1c: null, // { current, baseline, delta, status, kind }
  };

  if (reports.length === 0 && labs.length === 0) {
    result.reason = 'Aucune donnée à comparer pour le moment.';
    return result;
  }

  // 1) Bilans capteur
  const lastRef = refs.find((r) => r.sensorReportId && reports.some((s) => s.id === r.sensorReportId));
  let baseline = null;
  if (lastRef) {
    baseline = reports.find((s) => s.id === lastRef.sensorReportId);
    result.kind = 'reference';
    result.reference = lastRef;
  }
  const current = baseline
    ? reports.find((r) => r.periodDays === baseline.periodDays) ?? reports[0]
    : reports[0] ?? null;
  result.current = current;

  if (current && !baseline) {
    baseline = reports.find((r) => r.id !== current.id && !incomparableReason(current, r)) ?? null;
    if (baseline) result.kind = 'previous';
  }
  result.baseline = baseline;

  if (current && baseline) {
    const reason = incomparableReason(current, baseline);
    if (reason) result.reason = reason;
    else result.items = compareReports(current, baseline);
  } else if (current) {
    result.reason = 'Pas encore de référence ni de bilan précédent comparable.';
  }

  // 2) HbA1c biologique : comparée à une autre HbA1c biologique (jamais au GMI)
  const latestLab = labs[0] ?? null;
  if (latestLab) {
    const refLab = lastRef ? labs.find((l) => l.id === lastRef.labResultId && l.id !== latestLab.id) : null;
    const baseLab = refLab ?? labs[1] ?? null;
    if (baseLab) {
      const delta = diff(latestLab.hba1c, baseLab.hba1c);
      result.hba1c = {
        current: latestLab,
        baseline: baseLab,
        delta,
        status: classifyDelta(getIndicator('hba1c'), delta),
        kind: refLab ? 'reference' : 'previous',
      };
    } else {
      result.hba1c = { current: latestLab, baseline: null, delta: null, status: 'neutral', kind: null };
    }
  }
  return result;
}
