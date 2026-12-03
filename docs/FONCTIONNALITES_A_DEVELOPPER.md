# Fonctionnalités restant à développer

Complète le [cahier des charges](CAHIER_DES_CHARGES.md) (source de vérité). Cases cochées = présent dans la version actuelle (v0.2 : socle, données
fictives, saisie manuelle en stockage local de démonstration). L'ordre proposé ci-dessous est une suggestion, à valider.

## Saisie manuelle des résultats — v0.2 (stockage local de démonstration, D13)

- [x] Saisir un bilan capteur (période, couverture, indicateurs) avec date de saisie, date de mesure et période analysée
- [x] Enregistrer une HbA1c biologique (date de prise de sang)
- [x] Enregistrer le GMI séparément (date, période facultative)
- [x] Ajouter une observation, la lier à une période
- [x] Ajouter une référence médicale en rattachant une prise de sang et un bilan déjà saisis (anti-doublon)
- [x] Accès rapides du tableau de bord opérationnels (sauf « Faire le point »)
- [x] Parcours de première connexion qui enregistre réellement (sauf l'étape traitement)
- [x] Validation : erreurs bloquantes, avertissements à confirmer, doublons refusés, conversion des unités
- [ ] Corriger ou annuler une saisie, sans écraser l'historique (D14)
- [ ] Stockage réel et synchronisation : dépend de D1
- [ ] Définir et développer « Faire le point » (D8)
- [ ] Faire valider les garde-fous de saisie (D15)

## Objectifs

- [x] Aperçu : seuil + nombre de mesures consécutives, progression
- [ ] Création / modification / archivage d'un objectif
- [ ] Plage de valeurs
- [ ] Valeur à atteindre à une date précise
- [ ] Maintien d'une valeur pendant une durée définie
- [ ] Plusieurs mesures nécessaires, règles détaillées de validation
- [ ] Historique de l'évolution d'un objectif

## Mon traitement

- [x] Consultation : insulines, paramètres versionnés, dispositifs, stocks, ordonnances, traitements d'urgence
- [ ] Édition de la fiche (chaque modification crée une nouvelle version, sans écraser)
- [ ] Débits basaux par plage horaire pour les pompes, plages horaires multiples
- [ ] Gestion des stocks et des consommables
- [ ] Rappels de renouvellement (liés aux notifications)

## Historique

- [x] Chronologie filtrable avec informations associées
- [ ] Création de rendez-vous, hospitalisations, références médicales
- [ ] Liens bidirectionnels commentaires ↔ résultats ↔ objectifs ↔ rendez-vous ↔ périodes
- [ ] Recherche

## Tableau de bord

- [x] Situation, objectifs, échéances, évolution, accès rapides, six situations adaptées
- [ ] Définir et développer « Faire le point » (D8)
- [ ] Affiner les règles de comparaison (D6, D7)

## Résultats

- [x] Consultation, graphiques, comparaison de deux périodes
- [ ] Comparaison entre plus de deux périodes
- [ ] Définir et valider les seuils CGM (D4) avant tout calcul

## Comptes, synchronisation et conformité

- [ ] Choix de l'hébergement et de la base (HDS, RGPD) — **D1, préalable à toute donnée réelle**
- [ ] Authentification, compte, coordonnées, mot de passe (D2)
- [ ] Synchronisation automatique entre appareils (D10)
- [ ] Export des données
- [ ] Suppression du compte
- [ ] Politique de confidentialité
- [ ] Analyse réglementaire (D3)

## Notifications

- [ ] Notifications push par catégorie, fréquence choisie par le patient (D9)

## Paramètres

- [x] Unités, noms/ordre/visibilité des indicateurs, taille du texte, définitions
- [ ] Thème, contraste renforcé, réduction des animations
- [ ] Guide d'utilisation
- [ ] Retrait du mode démonstration avant usage réel

## Qualité

- [x] Tests automatisés de la validation, des unités et du GMI (`npm test`)
- [ ] Étendre les tests aux comparaisons, objectifs, échéances et chronologie
- [ ] Test de bout en bout automatisé des parcours de saisie (vérifié à la main dans un navigateur pour l'instant)
- [ ] TypeScript pour les modèles de données (D12)
- [ ] Linter / formatage
- [ ] Audit d'accessibilité (lecteur d'écran, contrastes, navigation clavier)
- [ ] Tests sur smartphone et installation de la PWA sur iOS / Android
