# Fonctionnalités restant à développer

Complète le [cahier des charges](CAHIER_DES_CHARGES.md) (source de vérité). Cases cochées = présent dans la v0.1 (socle, données
fictives). L'ordre proposé ci-dessous est une suggestion, à valider.

## Étape suivante suggérée — saisie manuelle des résultats

- [ ] Saisir un bilan capteur (période, couverture, indicateurs) en conservant date de saisie, date de mesure et période analysée
- [ ] Enregistrer une HbA1c biologique (date de prise de sang)
- [ ] Enregistrer le GMI séparément (date, origine)
- [ ] Ajouter une observation, la lier à une période
- [ ] Rendre les accès rapides du tableau de bord opérationnels
- [ ] Enregistrer réellement les saisies du parcours de première connexion (avec anti-doublon biologique / référence)
- [ ] Décider où stocker ces données avant D1 (stockage local de démonstration ?) — voir D1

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

- [ ] Tests automatisés de `src/domain/`
- [ ] TypeScript pour les modèles de données (D12)
- [ ] Linter / formatage
- [ ] Audit d'accessibilité (lecteur d'écran, contrastes, navigation clavier)
- [ ] Tests sur smartphone et installation de la PWA sur iOS / Android
