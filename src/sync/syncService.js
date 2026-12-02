// SYNCHRONISATION ENTRE APPAREILS — gabarit (non implémenté).
//
// Rappel : installer la PWA ne synchronise PAS les données. La synchronisation exigera
// un compte personnel et une base centralisée, hébergée sur un hébergeur de données de
// santé (HDS) lorsque la certification est requise. Tant que cette architecture n'est pas
// validée, aucune donnée ne quitte l'appareil : le mode de démonstration est local.

export const syncService = {
  /** @returns {{mode:'disabled', reason:string}} */
  getStatus() {
    return {
      mode: 'disabled',
      reason: 'Version de démonstration : données fictives, aucune synchronisation.',
    };
  },
  // À développer : démarrer/arrêter la synchro, résolution de conflits, statut par appareil…
};
