// AUTHENTIFICATION — gabarit (non implémenté).
//
// Cette étape n'a aucun compte réel : on renvoie un patient fictif. Le choix du
// fournisseur d'identité (et de l'hébergement) dépend de la décision HDS/RGPD, voir
// docs/DECISIONS_TECHNIQUES.md. L'interface ci-dessous est ce que le reste de
// l'application utilisera, quel que soit le fournisseur retenu.

export const authService = {
  /** @returns {{id:string, displayName:string, isDemo:boolean}|null} */
  getCurrentUser() {
    return { id: 'demo-user', displayName: 'Patient fictif', isDemo: true };
  },
  // À développer : signIn, signOut, signUp, changePassword, requestAccountDeletion…
};
