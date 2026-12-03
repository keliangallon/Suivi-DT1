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

  // `version` change après chaque écriture : le jeu de données est relu (l'ancien reste affiché
  // pendant la relecture, sans écran de chargement intermédiaire).
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    repository.getDataset({ scenario: prefs.scenario, today }).then((ds) => {
      if (!cancelled) setDataset(ds);
    });
    return () => {
      cancelled = true;
    };
  }, [prefs.scenario, today, version]);

  const addEntry = useCallback(
    async (collection, entry) => {
      const saved = await repository.addEntry(prefs.scenario, collection, entry);
      setVersion((v) => v + 1);
      return saved;
    },
    [prefs.scenario],
  );

  const clearEntries = useCallback(async () => {
    await repository.clearEntries(prefs.scenario);
    setVersion((v) => v + 1);
  }, [prefs.scenario]);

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
      addEntry,
      clearEntries,
      user: authService.getCurrentUser(),
      syncStatus: syncService.getStatus(),
      // Nom affiché d'un indicateur (personnalisable) — la définition, elle, ne change jamais.
      label: (key) => prefs.indicators.labels[key]?.trim() || getIndicator(key).defaultAbbr,
      fmt: (key, v) => formatValue(getIndicator(key), v, prefs.units),
      fmtDelta: (key, d) => formatDelta(getIndicator(key), d, prefs.units),
    }),
    [prefs, updatePrefs, dataset, today, todayISO, addEntry, clearEntries],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp doit être utilisé dans <AppProvider>');
  return ctx;
}
