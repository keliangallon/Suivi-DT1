// GMI : estimation du capteur. Peut venir d'un bilan capteur (`sensorReports[].gmi`) OU d'une
// estimation saisie à part (`gmiEstimates[]`, par exemple chaque mois). Dans les deux cas c'est
// une ESTIMATION : jamais confondue avec l'HbA1c biologique, jamais recalculée (D5).

/**
 * Toutes les estimations GMI connues, de la plus récente à la plus ancienne.
 * À date égale, la valeur du bilan capteur prime (pas de doublon).
 * @returns {Array<{date:string, value:number, source:'report'|'estimate', periodDays:number|null,
 *                  measuredFrom:string|null, id:string}>}
 */
export function getGmiPoints(dataset) {
  const points = [];
  dataset.sensorReports.forEach((r) => {
    if (r.gmi !== null && r.gmi !== undefined) {
      points.push({ date: r.measuredTo, value: r.gmi, source: 'report', periodDays: r.periodDays, measuredFrom: r.measuredFrom, id: r.id });
    }
  });
  (dataset.gmiEstimates ?? []).forEach((g) => {
    if (!points.some((p) => p.date === g.date)) {
      points.push({ date: g.date, value: g.value, source: 'estimate', periodDays: g.periodDays ?? null, measuredFrom: g.measuredFrom ?? null, id: g.id });
    }
  });
  return points.sort((a, b) => b.date.localeCompare(a.date));
}

export function getLatestGmi(dataset) {
  return getGmiPoints(dataset)[0] ?? null;
}
