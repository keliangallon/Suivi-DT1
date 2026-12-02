// Évaluation des objectifs.
//
// Principe central (cahier des charges §4) : un objectif n'est PAS atteint parce
// qu'une valeur ponctuelle correspond à la cible. Il faut `requiredConsecutive`
// mesures conformes consécutives (les plus récentes).
//
// Cette étape ne gère que « seuil / plage » avec N mesures consécutives. Les règles
// détaillées (maintien d'une valeur pendant une durée, plages, échéances…) seront
// développées dans une prochaine étape — voir docs/FONCTIONNALITES_A_DEVELOPPER.md.

import { daysBetween } from './dates.js';

export const GOAL_RULE_TYPES = [
  { id: 'threshold', label: 'Valeur au-dessus ou en dessous d’un seuil', status: 'maquette' },
  { id: 'range', label: 'Valeur dans une plage', status: 'a-venir' },
  { id: 'targetByDate', label: 'Valeur à atteindre à une date précise', status: 'a-venir' },
  { id: 'sustain', label: 'Maintien d’une valeur pendant une durée définie', status: 'a-venir' },
  { id: 'multi', label: 'Plusieurs mesures nécessaires à la validation', status: 'maquette' },
];

const OPS = {
  '>=': (v, t) => v >= t,
  '<=': (v, t) => v <= t,
  '>': (v, t) => v > t,
  '<': (v, t) => v < t,
};

export const OP_LABELS = { '>=': 'au moins', '<=': 'au plus', '>': 'plus de', '<': 'moins de' };

function seriesFor(goal, dataset) {
  const raw =
    goal.source === 'lab'
      ? dataset.labResults.map((l) => ({ date: l.date, value: l[goal.metric] }))
      : dataset.sensorReports
          .filter((r) => !goal.periodDays || r.periodDays === goal.periodDays)
          .map((r) => ({ date: r.measuredTo, value: r[goal.metric] }));
  return raw
    .filter((p) => p.value !== null && p.value !== undefined)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * @returns {{state:'nodata'|'inProgress'|'achieved', count:number, required:number,
 *            latest:{date:string,value:number}|null, deadlineDays:number|null}}
 */
export function evaluateGoal(goal, dataset, todayISO) {
  const series = seriesFor(goal, dataset);
  const required = goal.requiredConsecutive ?? 1;
  const deadlineDays = goal.deadline ? daysBetween(todayISO, goal.deadline) : null;
  if (series.length === 0) {
    return { state: 'nodata', count: 0, required, latest: null, deadlineDays };
  }
  const test = OPS[goal.op];
  let count = 0;
  for (const point of series) {
    if (test(point.value, goal.value)) count += 1;
    else break;
  }
  return {
    state: count >= required ? 'achieved' : 'inProgress',
    count: Math.min(count, required),
    required,
    latest: series[0],
    deadlineDays,
  };
}
