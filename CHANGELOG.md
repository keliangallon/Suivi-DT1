# Historique des modifications

Les évolutions fonctionnelles sont d'abord reportées dans [`docs/CAHIER_DES_CHARGES.md`](docs/CAHIER_DES_CHARGES.md).

## 0.1.0 — 2026-12-02 — Socle (Script 1)

Dépôt vide au départ : aucun fichier existant à préserver.

### Ajouté

- Projet **React + Vite** configuré en **PWA** (manifeste, icônes, service worker minimal), déploiement GitHub Pages par GitHub Actions.
- **Documentation** : cahier des charges (`docs/CAHIER_DES_CHARGES.md`), décisions techniques, fonctionnalités restantes, README, historique.
- **Identité visuelle** blanche et bleue, responsive : menu latéral (ordinateur), barre inférieure (smartphone).
- **Navigation** : Accueil, Mes résultats, Mes objectifs, Mon traitement, Historique, icône Paramètres.
- **Tableau de bord** adaptatif : indicateurs avec origine (capteur / estimation / laboratoire), période réellement mesurée, évolution
  comparable, objectifs, échéances, accès rapides ; six situations (nouveau patient, suivi régulier, données anciennes, sans objectif,
  échéances en attente, retour après longue absence).
- **Mes résultats** : indicateurs par bilan, HbA1c biologique, graphiques (GMI et HbA1c biologique distingués), comparaison de deux périodes
  avec signalement des périodes incomparables.
- **Mes objectifs** : aperçu avec progression (une valeur isolée ne valide pas un objectif).
- **Mon traitement** : fiche en consultation avec paramètres versionnés, dispositifs, stocks, ordonnances, urgences.
- **Historique** : chronologie filtrable, informations associées, anti-doublon biologique / référence.
- **Paramètres** : indicateurs (noms, ordre, visibilité), unités d'affichage, taille du texte, définitions, mode démonstration.
- **Parcours de première connexion** (maquette fonctionnelle) : six étapes, passer / quitter / reprendre, jamais bloquant.
- **Architecture en couches** : `domain`, `data`, `auth`, `sync`, `state`, `ui`, `pages` ; gabarits `auth` et `sync`.
- **Données fictives** uniquement, étiquetées comme telles.

### Non développé (identifié « À venir » dans l'interface)

Saisie manuelle, création d'objectifs, édition du traitement, comptes, synchronisation, notifications, export et suppression des
données. Voir `docs/FONCTIONNALITES_A_DEVELOPPER.md`.
