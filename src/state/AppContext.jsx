import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { repository } from '../data/repository.js';
import { authService } from '../auth/authService.js';
import { syncService } from '../sync/syncService.js';
import { formatDelta, formatValue, getIndicator } from '../domain/indicators.js';
import { isoLocal } from '../domain/dates.js';
import { loadPrefs, savePrefs } from './prefs.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [dataset, setDataset] = useState(null);
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => isoLocal(today), [today]);

  useEffect(() => {
    let cancelled = false;
    repository.getDataset({ scenario: prefs.scenario, today }).then((ds) => {
      if (!cancelled) setDataset(ds);
    });
    return () => {
      cancelled = true;
    };
  }, [prefs.scenario, today]);

  useEffect(() => savePrefs(prefs), [prefs]);

  useEffect(() => {
    document.documentElement.dataset.text = prefs.textSize;
  }, [prefs.textSize]);

  const updatePrefs = useCallback((patch) => {
    setPrefs((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }));
  }, []);

  const value = useMemo(
    () => ({
      prefs,
      updatePrefs,
      dataset,
      today,
      todayISO,
      user: authService.getCurrentUser(),
      syncStatus: syncService.getStatus(),
      // Nom affiché d'un indicateur (personnalisable) — la définition, elle, ne change jamais.
      label: (key) => prefs.indicators.labels[key]?.trim() || getIndicator(key).defaultAbbr,
      fmt: (key, v) => formatValue(getIndicator(key), v, prefs.units),
      fmtDelta: (key, d) => formatDelta(getIndicator(key), d, prefs.units),
    }),
    [prefs, updatePrefs, dataset, today, todayISO],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp doit être utilisé dans <AppProvider>');
  return ctx;
}
