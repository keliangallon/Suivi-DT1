// CONTRAT D'ACCÈS AUX DONNÉES.
//
// L'interface utilisateur et la logique métier n'accèdent aux données QUE par ce module.
// Aujourd'hui : implémentation de DÉMONSTRATION, sans réseau. Plus tard, une autre
// implémentation de ce même contrat (API + base hébergée sur un hébergeur HDS) la
// remplacera sans toucher aux écrans. Le contrat est volontairement asynchrone pour
// cette raison.
//
// Forme d'un jeu de données (Dataset) — voir aussi docs/DECISIONS_TECHNIQUES.md :
//
//   sensorReports[]  { id, measuredFrom, measuredTo, periodDays, enteredAt, coveragePct,
//                      meanGlucose, tir, tbr1, tbr2, tar1, tar2, cv, gmi }     (mg/dL, %)
//   labResults[]     { id, date, hba1c, laboratory, enteredAt }                 (%)
//   gmiEstimates[]   { id, date, value, periodDays?, measuredFrom?, enteredAt } (%)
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
//
// ÉCRITURE : une saisie est TOUJOURS un ajout (nouvel identifiant). Rien n'est modifié ni
// écrasé. Dans la démonstration, les saisies sont conservées dans le stockage local de
// l'appareil (une clé par scénario) et superposées aux données fictives. Elles ne quittent
// jamais l'appareil. Ce n'est PAS un stockage de données de santé : voir D1 et D13.

import { buildScenario } from './demoScenarios.js';

const KEY = (scenario) => `suivi-dt1:demo-entries:v1:${scenario}`;

/** Collections qui acceptent des saisies manuelles. */
export const ENTRY_COLLECTIONS = ['sensorReports', 'labResults', 'gmiEstimates', 'observations', 'references'];

const ID_PREFIX = {
  sensorReports: 's',
  labResults: 'l',
  gmiEstimates: 'g',
  observations: 'o',
  references: 'r',
};

const emptyOverlay = () => Object.fromEntries(ENTRY_COLLECTIONS.map((c) => [c, []]));

function readOverlay(scenario) {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY(scenario)));
    const overlay = emptyOverlay();
    if (raw && typeof raw === 'object') {
      ENTRY_COLLECTIONS.forEach((c) => {
        if (Array.isArray(raw[c])) overlay[c] = raw[c];
      });
    }
    return overlay;
  } catch {
    return emptyOverlay();
  }
}

function writeOverlay(scenario, overlay) {
  try {
    localStorage.setItem(KEY(scenario), JSON.stringify(overlay));
  } catch {
    throw new Error('Impossible d’enregistrer sur cet appareil (stockage indisponible ou plein).');
  }
}

function newId(collection) {
  const rand = Math.random().toString(36).slice(2, 6);
  return `u-${ID_PREFIX[collection]}-${Date.now().toString(36)}${rand}`;
}

export const repository = {
  /** @returns {Promise<object>} le jeu de données du patient courant (données fictives + saisies) */
  async getDataset({ scenario, today }) {
    const base = buildScenario(scenario, today);
    const overlay = readOverlay(scenario);
    const merged = { ...base };
    ENTRY_COLLECTIONS.forEach((c) => {
      merged[c] = [...base[c], ...overlay[c]];
    });
    return merged;
  },

  /**
   * Ajoute une saisie (jamais de modification d'une donnée existante).
   * @returns {Promise<object>} l'enregistrement créé, avec son identifiant
   */
  async addEntry(scenario, collection, entry) {
    if (!ENTRY_COLLECTIONS.includes(collection)) throw new Error(`Collection inconnue : ${collection}`);
    const overlay = readOverlay(scenario);
    const saved = { ...entry, id: newId(collection), isDemo: true, isUserEntry: true };
    overlay[collection] = [...overlay[collection], saved];
    writeOverlay(scenario, overlay);
    return saved;
  },

  /** Nombre de saisies de démonstration d'un scénario. */
  countEntries(scenario) {
    const overlay = readOverlay(scenario);
    return ENTRY_COLLECTIONS.reduce((n, c) => n + overlay[c].length, 0);
  },

  /** Efface les saisies de démonstration d'un scénario (les données fictives ne changent pas). */
  async clearEntries(scenario) {
    try {
      localStorage.removeItem(KEY(scenario));
    } catch {
      throw new Error('Impossible d’effacer les saisies (stockage indisponible).');
    }
  },
  // À venir : saveGoal, saveTreatmentSettings (nouvelle version, sans écraser), exportAll, deleteAccount…
};
