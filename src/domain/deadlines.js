// Actions et échéances issues du module « Mon traitement ».
// Aucune donnée n'est inventée : on ne liste que ce qui est présent dans le traitement.

import { daysBetween } from './dates.js';

const WINDOWS = { prescription: 15, emergency: 30, device: 10 };

/**
 * @returns {Array<{id:string, kind:string, title:string, dueDate:string|null, daysLeft:number|null,
 *                  state:'overdue'|'soon'|'stock'}>}
 */
export function getDeadlines(dataset, todayISO) {
  const t = dataset.treatment;
  const items = [];

  const addDated = (id, kind, title, dueDate, window) => {
    if (!dueDate) return;
    const daysLeft = daysBetween(todayISO, dueDate);
    if (daysLeft > window) return;
    items.push({ id, kind, title, dueDate, daysLeft, state: daysLeft < 0 ? 'overdue' : 'soon' });
  };

  t.prescriptions.forEach((p) =>
    addDated(p.id, 'prescription', `Renouveler l’ordonnance : ${p.name}`, p.validUntil, p.renewalReminderDaysBefore ?? WINDOWS.prescription),
  );
  t.emergency.forEach((e) =>
    addDated(e.id, 'emergency', `Vérifier la péremption : ${e.name}`, e.expiresAt, WINDOWS.emergency),
  );
  t.devices.forEach((d) =>
    addDated(d.id, 'device', `Changer : ${d.name}`, d.nextChange, WINDOWS.device),
  );
  t.supplies.forEach((s) => {
    if (s.stock <= s.alertBelow) {
      items.push({
        id: s.id,
        kind: 'stock',
        title: `Stock à surveiller : ${s.name} (${s.stock} restant${s.stock > 1 ? 's' : ''})`,
        dueDate: null,
        daysLeft: null,
        state: 'stock',
      });
    }
  });

  const order = { overdue: 0, soon: 1, stock: 2 };
  return items.sort(
    (a, b) => order[a.state] - order[b.state] || (a.daysLeft ?? 0) - (b.daysLeft ?? 0),
  );
}
