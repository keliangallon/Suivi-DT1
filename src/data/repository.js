// CONTRAT D'ACCÈS AUX DONNÉES.
//
// L'interface utilisateur et la logique métier n'accèdent aux données QUE par ce module.
// Aujourd'hui : implémentation 100 % fictive, en mémoire. Plus tard, une autre
// implémentation de ce même contrat (API + base hébergée sur un hébergeur HDS) la
// remplacera sans toucher aux écrans. Le contrat est volontairement asynchrone pour
// cette raison.
//
// Forme d'un jeu de données (Dataset) — voir aussi docs/DECISIONS_TECHNIQUES.md :
//
//   sensorReports[]  { id, measuredFrom, measuredTo, periodDays, enteredAt, coveragePct,
//                      meanGlucose, tir, tbr1, tbr2, tar1, tar2, cv, gmi }     (mg/dL, %)
//   labResults[]     { id, date, hba1c, laboratory, enteredAt }                 (%)
//   references[]     { id, date, kind, title, place, labResultId?, sensorReportId? }
//   observations[]   { id, date, text, linkedReportId? }
//   goals[]          { id, title, metric, source, periodDays?, op, value,
//                      requiredConsecutive, createdAt, deadline? }
//   treatment        { insulins[], settingsHistory[], devices[], supplies[],
//                      prescriptions[], emergency[] }   (paramètres historisés, jamais écrasés)
//
// Règles : date de saisie (`enteredAt`) ≠ date de mesure (`measuredTo` / `date`) ≠ période
// analysée (`measuredFrom`→`measuredTo`) ; jamais de valeur inventée ; une valeur absente
// est `null`/`undefined`, jamais `0`.

import { buildScenario } from './demoScenarios.js';

export const repository = {
  /** @returns {Promise<object>} le jeu de données du patient courant */
  async getDataset({ scenario, today }) {
    return buildScenario(scenario, today);
  },
  // À venir (étapes suivantes) : addSensorReport, addLabResult, addObservation,
  // saveGoal, saveTreatmentSettings (nouvelle version, sans écraser), exportAll, deleteAccount…
};
