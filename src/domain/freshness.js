// Fraîcheur des données : on ne présente JAMAIS des données anciennes comme actuelles.
// Seuils (à valider, voir cahier des charges) :
//   ≤ 30 jours  → « recent »
//   31–90 jours → « old »      (données anciennes)
//   > 90 jours  → « absence »  (retour après une longue interruption)

import { daysBetween } from './dates.js';

export const RECENT_MAX_DAYS = 30;
export const OLD_MAX_DAYS = 90;

export function getLatestDataDate(dataset) {
  const dates = [
    ...dataset.sensorReports.map((r) => r.measuredTo),
    ...dataset.labResults.map((l) => l.date),
    ...(dataset.gmiEstimates ?? []).map((g) => g.date),
  ];
  if (dates.length === 0) return null;
  return dates.sort().at(-1);
}

export function getFreshness(dataset, todayISO) {
  const latest = getLatestDataDate(dataset);
  if (!latest) return { level: 'none', latest: null, days: null };
  const days = daysBetween(latest, todayISO);
  const level = days <= RECENT_MAX_DAYS ? 'recent' : days <= OLD_MAX_DAYS ? 'old' : 'absence';
  return { level, latest, days };
}
