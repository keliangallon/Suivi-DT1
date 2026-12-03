import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseNumber,
  validateGmiEstimate,
  validateLabResult,
  validateObservation,
  validateReference,
  validateSensorReport,
} from './validation.js';
import { toStorageGlucose, toStorageHba1c, convertHba1c, convertGlucose } from './units.js';
import { getGmiPoints } from './gmi.js';

const TODAY = '2026-12-03';
const units = { glucose: 'mg/dL', hba1c: '%' };
const emptyDataset = () => ({ sensorReports: [], labResults: [], gmiEstimates: [], references: [], observations: [] });
const ctx = (dataset = emptyDataset(), u = units) => ({ todayISO: TODAY, units: u, dataset });

const sensorValues = (over = {}) => ({
  periodDays: '14', customDays: '', measuredTo: '2026-12-01', coverage: '92',
  meanGlucose: '150', tir: '70', tbr1: '3', tbr2: '', tar1: '27', tar2: '', cv: '', gmi: '', ...over,
});

test('parseNumber accepte la virgule et distingue vide / invalide', () => {
  assert.deepEqual(parseNumber('7,2'), { value: 7.2 });
  assert.deepEqual(parseNumber(' 148 '), { value: 148 });
  assert.equal(parseNumber('').empty, true);
  assert.equal(parseNumber('   ').empty, true);
  assert.equal(parseNumber('abc').invalid, true);
  assert.equal(parseNumber('-3').invalid, true);
});

test('conversions : stockage ↔ affichage', () => {
  assert.equal(toStorageGlucose(7.8, 'mmol/L'), 140.5);
  assert.equal(toStorageGlucose(140, 'mg/dL'), 140);
  assert.equal(toStorageHba1c(53, 'mmol/mol'), 7);
  assert.equal(toStorageHba1c(7.2, '%'), 7.2);
  assert.ok(Math.abs(convertHba1c(toStorageHba1c(64, 'mmol/mol'), 'mmol/mol') - 64) < 0.6);
  assert.ok(Math.abs(convertGlucose(toStorageGlucose(9, 'mmol/L'), 'mmol/L') - 9) < 0.05);
});

test('bilan capteur valide : normalisé, période calculée, valeurs vides = null (jamais 0)', () => {
  const r = validateSensorReport(sensorValues(), ctx());
  assert.equal(r.ok, true);
  assert.equal(r.entry.measuredTo, '2026-12-01');
  assert.equal(r.entry.measuredFrom, '2026-11-18'); // 14 jours, dates incluses
  assert.equal(r.entry.periodDays, 14);
  assert.equal(r.entry.tbr2, null);
  assert.equal(r.entry.cv, null);
  assert.equal(r.entry.gmi, null);
  assert.equal(r.entry.tir, 70);
  assert.equal(r.entry.enteredAt, TODAY);
  assert.deepEqual(r.warnings, []);
});

test('bilan capteur en mmol/L : stocké en mg/dL', () => {
  const r = validateSensorReport(sensorValues({ meanGlucose: '8,3' }), ctx(emptyDataset(), { glucose: 'mmol/L', hba1c: '%' }));
  assert.equal(r.ok, true);
  assert.equal(r.entry.meanGlucose, 149.5);
});

test('bilan capteur : date future refusée, durée hors plage refusée', () => {
  const future = validateSensorReport(sensorValues({ measuredTo: '2026-12-04' }), ctx());
  assert.equal(future.ok, false);
  assert.ok(future.errors.measuredTo);
  const long = validateSensorReport(sensorValues({ periodDays: 'other', customDays: '120' }), ctx());
  assert.equal(long.ok, false);
  assert.ok(long.errors.customDays);
  const custom = validateSensorReport(sensorValues({ periodDays: 'other', customDays: '10' }), ctx());
  assert.equal(custom.entry.periodDays, 10);
});

test('bilan capteur : valeur peu plausible, nombre invalide, aucun indicateur', () => {
  assert.ok(validateSensorReport(sensorValues({ meanGlucose: '1500' }), ctx()).errors.meanGlucose);
  assert.ok(validateSensorReport(sensorValues({ tir: '120' }), ctx()).errors.tir);
  assert.ok(validateSensorReport(sensorValues({ tir: 'beaucoup' }), ctx()).errors.tir);
  const none = validateSensorReport(
    sensorValues({ coverage: '90', meanGlucose: '', tir: '', tbr1: '', tar1: '' }),
    ctx(),
  );
  assert.equal(none.ok, false);
  assert.ok(none.errors._form);
});

test('bilan capteur : incohérences = avertissements à confirmer, pas des erreurs', () => {
  const sum = validateSensorReport(sensorValues({ tir: '50' }), ctx());
  assert.equal(sum.ok, true);
  assert.equal(sum.warnings.length, 1);
  const lvl2 = validateSensorReport(sensorValues({ tbr2: '5' }), ctx());
  assert.equal(lvl2.ok, true);
  assert.ok(lvl2.warnings.some((w) => w.includes('hypoglycémie importante')));
});

test('bilan capteur : doublon (même fin de période et même durée) refusé, jamais écrasé', () => {
  const ds = emptyDataset();
  ds.sensorReports.push({ id: 'x', measuredTo: '2026-12-01', periodDays: 14 });
  const r = validateSensorReport(sensorValues(), ctx(ds));
  assert.equal(r.ok, false);
  assert.ok(r.errors._form.includes('jamais écrasées'));
  // une durée différente n'est pas un doublon
  assert.equal(validateSensorReport(sensorValues({ periodDays: '7' }), ctx(ds)).ok, true);
});

test('HbA1c biologique : valeur et date obligatoires, mmol/mol converti, doublon refusé', () => {
  assert.equal(validateLabResult({ date: '2026-11-20', hba1c: '', laboratory: '' }, ctx()).ok, false);
  const ok = validateLabResult({ date: '2026-11-20', hba1c: '7,4', laboratory: ' Labo ' }, ctx());
  assert.equal(ok.ok, true);
  assert.equal(ok.entry.hba1c, 7.4);
  assert.equal(ok.entry.laboratory, 'Labo');
  const mol = validateLabResult({ date: '2026-11-20', hba1c: '53', laboratory: '' }, ctx(emptyDataset(), { glucose: 'mg/dL', hba1c: 'mmol/mol' }));
  assert.equal(mol.entry.hba1c, 7);
  assert.equal(mol.entry.laboratory, null);
  const ds = emptyDataset();
  ds.labResults.push({ id: 'l', date: '2026-11-20', hba1c: 7.4 });
  assert.equal(validateLabResult({ date: '2026-11-20', hba1c: '7,4', laboratory: '' }, ctx(ds)).ok, false);
  assert.equal(validateLabResult({ date: '2026-11-20', hba1c: '7,9', laboratory: '' }, ctx(ds)).ok, true);
  assert.ok(validateLabResult({ date: '2026-11-20', hba1c: '70', laboratory: '' }, ctx()).errors.hba1c);
});

test('GMI : estimation séparée, période facultative, doublon de date refusé, doublon avec un bilan signalé', () => {
  const base = { date: '2026-11-25', value: '6,9', periodDays: '', customDays: '' };
  const ok = validateGmiEstimate(base, ctx());
  assert.equal(ok.ok, true);
  assert.equal(ok.entry.periodDays, null);
  assert.equal(ok.entry.measuredFrom, null);
  const withPeriod = validateGmiEstimate({ ...base, periodDays: '14' }, ctx());
  assert.equal(withPeriod.entry.measuredFrom, '2026-11-12');

  const ds = emptyDataset();
  ds.gmiEstimates.push({ id: 'g', date: '2026-11-25', value: 7 });
  assert.equal(validateGmiEstimate(base, ctx(ds)).ok, false);

  const ds2 = emptyDataset();
  ds2.sensorReports.push({ id: 's', measuredTo: '2026-11-25', periodDays: 14, gmi: 7.1 });
  const dup = validateGmiEstimate(base, ctx(ds2));
  assert.equal(dup.ok, true);
  assert.equal(dup.warnings.length, 1);
});

test('GMI : le bilan capteur prime sur une estimation de même date (pas de doublon)', () => {
  const ds = emptyDataset();
  ds.sensorReports.push({ id: 's', measuredTo: '2026-11-25', measuredFrom: '2026-11-12', periodDays: 14, gmi: 7.1 });
  ds.gmiEstimates.push({ id: 'g1', date: '2026-11-25', value: 6.5 }, { id: 'g2', date: '2026-12-01', value: 6.8 });
  const pts = getGmiPoints(ds);
  assert.equal(pts.length, 2);
  assert.equal(pts[0].id, 'g2');
  assert.equal(pts[1].source, 'report');
  assert.equal(pts[1].value, 7.1);
});

test('observation : texte obligatoire, bilan lié existant', () => {
  assert.equal(validateObservation({ date: '2026-11-20', text: '   ', linkedReportId: '' }, ctx()).ok, false);
  const ok = validateObservation({ date: '2026-11-20', text: ' Semaine calme ', linkedReportId: '' }, ctx());
  assert.equal(ok.ok, true);
  assert.equal(ok.entry.text, 'Semaine calme');
  assert.equal(ok.entry.linkedReportId, null);
  assert.ok(validateObservation({ date: '2026-11-20', text: 'a', linkedReportId: 'inconnu' }, ctx()).errors.linkedReportId);
});

test('référence : anti-doublon des rattachements et avertissements de dates', () => {
  const ds = emptyDataset();
  ds.labResults.push({ id: 'l1', date: '2026-11-10', hba1c: 7 });
  ds.sensorReports.push({ id: 's1', measuredTo: '2026-11-10', periodDays: 14 });
  const base = { kind: 'consultation', date: '2026-11-10', place: '', labResultId: 'l1', sensorReportId: 's1' };
  const ok = validateReference(base, ctx(ds));
  assert.equal(ok.ok, true);
  assert.equal(ok.entry.title, 'Consultation');
  assert.equal(ok.entry.place, null);
  assert.deepEqual(ok.warnings, []);

  ds.references.push({ id: 'r', labResultId: 'l1', sensorReportId: 's1' });
  const dup = validateReference(base, ctx(ds));
  assert.equal(dup.ok, false);
  assert.ok(dup.errors.labResultId);
  assert.ok(dup.errors.sensorReportId);

  const far = validateReference({ ...base, date: '2026-11-30' }, ctx({ ...ds, references: [] }));
  assert.equal(far.ok, true);
  assert.equal(far.warnings.length, 2);
  assert.equal(validateReference({ ...base, kind: 'nimporte' }, ctx({ ...ds, references: [] })).ok, false);
});
