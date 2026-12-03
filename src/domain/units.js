// Conversions d'unités — UNIQUEMENT pour l'affichage.
// Les données sont toujours stockées en mg/dL (glycémie) et en % (HbA1c, GMI,
// TIR, TBR, TAR, CV). Voir docs/CAHIER_DES_CHARGES.md, §7.

export const GLUCOSE_FACTOR = 18.016; // mg/dL pour 1 mmol/L
export const HBA1C_SLOPE = 10.929; // formule IFCC : mmol/mol = (% − 2,15) × 10,929
export const HBA1C_OFFSET = 2.15;

export const GLUCOSE_UNITS = ['mg/dL', 'mmol/L'];
export const HBA1C_UNITS = ['%', 'mmol/mol'];

export function convertGlucose(mgdl, unit) {
  return unit === 'mmol/L' ? mgdl / GLUCOSE_FACTOR : mgdl;
}

export function convertHba1c(percent, unit) {
  return unit === 'mmol/mol' ? (percent - HBA1C_OFFSET) * HBA1C_SLOPE : percent;
}

/** Valeur saisie dans l'unité d'affichage → unité de stockage (mg/dL, %). */
export function toStorageGlucose(value, unit) {
  return unit === 'mmol/L' ? Math.round(value * GLUCOSE_FACTOR * 10) / 10 : value;
}

export function toStorageHba1c(value, unit) {
  return unit === 'mmol/mol' ? Math.round((value / HBA1C_SLOPE + HBA1C_OFFSET) * 100) / 100 : value;
}

/** Conversion d'un ÉCART (sans décalage) — utile pour les évolutions. */
export function convertGlucoseDelta(deltaMgdl, unit) {
  return unit === 'mmol/L' ? deltaMgdl / GLUCOSE_FACTOR : deltaMgdl;
}

export function convertHba1cDelta(deltaPercent, unit) {
  return unit === 'mmol/mol' ? deltaPercent * HBA1C_SLOPE : deltaPercent;
}
