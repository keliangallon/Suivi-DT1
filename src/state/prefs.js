// Préférences d'interface, conservées localement sur l'appareil.
// Ce ne sont PAS des données de santé : uniquement des choix d'affichage et l'état du
// parcours de première connexion.

import { ALL_KEYS, DEFAULT_HIDDEN, DEFAULT_ORDER } from '../domain/indicators.js';

const STORAGE_KEY = 'suivi-dt1:prefs:v1';

export const defaultPrefs = () => ({
  scenario: 'regular',
  // status : 'new' (jamais vu) | 'inProgress' | 'dismissed' | 'completed'
  onboarding: { status: 'new', done: [], step: 0 },
  indicators: { order: [...DEFAULT_ORDER], hidden: [...DEFAULT_HIDDEN], labels: {} },
  units: { glucose: 'mg/dL', hba1c: '%' },
  textSize: 'normal', // 'normal' | 'large'
});

function sanitize(stored) {
  const d = defaultPrefs();
  const s = stored && typeof stored === 'object' ? stored : {};
  const order = Array.isArray(s.indicators?.order) ? s.indicators.order.filter((k) => ALL_KEYS.includes(k)) : [];
  ALL_KEYS.forEach((k) => {
    if (!order.includes(k)) order.push(k);
  });
  return {
    ...d,
    ...s,
    onboarding: { ...d.onboarding, ...(s.onboarding ?? {}) },
    indicators: {
      order,
      hidden: Array.isArray(s.indicators?.hidden) ? s.indicators.hidden.filter((k) => ALL_KEYS.includes(k)) : d.indicators.hidden,
      labels: s.indicators?.labels && typeof s.indicators.labels === 'object' ? s.indicators.labels : {},
    },
    units: { ...d.units, ...(s.units ?? {}) },
  };
}

export function loadPrefs() {
  try {
    return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return defaultPrefs();
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // stockage indisponible : les préférences ne seront simplement pas conservées
  }
}
