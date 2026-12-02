// Utilitaires de dates. Toutes les dates métier sont des chaînes ISO locales
// « AAAA-MM-JJ » (jamais d'heure : on distingue date de mesure et date de saisie).

export function isoLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date, n) {
  const r = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  r.setDate(r.getDate() + n);
  return r;
}

/** Nombre de jours entre deux dates ISO (positif si `toISO` est après `fromISO`). */
export function daysBetween(fromISO, toISO) {
  return Math.round((parseISO(toISO) - parseISO(fromISO)) / 86400000);
}

export function formatDate(iso) {
  if (!iso) return '—';
  return parseISO(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatPeriod(fromISO, toISO) {
  if (!fromISO || !toISO) return '—';
  return `${formatDate(fromISO)} → ${formatDate(toISO)}`;
}

/** « il y a 3 jours », « il y a 2 mois »… à partir d'un nombre de jours écoulés. */
export function formatElapsed(days) {
  if (days == null) return '—';
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return 'hier';
  if (days < 31) return `il y a ${days} jours`;
  const months = Math.round(days / 30.4);
  if (months < 12) return `il y a ${months} mois`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const y = `${years} an${years > 1 ? 's' : ''}`;
  return rest ? `il y a ${y} et ${rest} mois` : `il y a ${y}`;
}

/** « dans 5 jours », « il y a 3 jours » pour une échéance. */
export function formatDueIn(days) {
  if (days == null) return '';
  if (days === 0) return "aujourd'hui";
  if (days === 1) return 'demain';
  if (days > 1) return `dans ${days} jours`;
  return formatElapsed(-days);
}
