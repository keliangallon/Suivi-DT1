# Décisions techniques

Statut : **à confirmer**. Ces choix ont été faits pour poser le socle ; ils sont expliqués ici avant d'être figés, et peuvent être
revus (voir aussi D12 dans le [cahier des charges](CAHIER_DES_CHARGES.md)).

## DT-01 — React + Vite (JavaScript)

Même base que les autres projets web (React + Vite, déploiement par GitHub Actions vers GitHub Pages). Les contrats de données sont
documentés en commentaires (`src/data/repository.js`). **TypeScript** serait un bon candidat dès que les modèles de données se
stabiliseront : il sécuriserait les unités, les dates et les valeurs absentes. Non fait dans la v0.1 pour rester simple.

## DT-02 — `HashRouter`

Les URL ont la forme `…/#/resultats`. Cela fonctionne sur GitHub Pages et dans une PWA installée sans configuration serveur. À
remplacer par un routeur « propre » si l'hébergement final le permet.

## DT-03 — PWA minimale

- `public/manifest.webmanifest` (nom, icônes dont une « maskable », couleurs de la charte, `display: standalone`).
- `public/sw.js` : met en cache les **fichiers statiques de l'application** (même origine), réseau d'abord, cache en repli. Il permet
  l'installation et un affichage hors ligne de la coque.
- **Règle à respecter plus tard :** le service worker ne doit jamais mettre en cache des réponses d'API contenant des données de santé.
- Chemins relatifs (`base: './'`) : l'application fonctionne quel que soit le sous-dossier de publication.

## DT-04 — Architecture en couches

| Dossier | Rôle | Peut dépendre de |
| --- | --- | --- |
| `src/domain/` | Règles métier **pures** : indicateurs, unités, comparaisons, objectifs, échéances, fraîcheur, chronologie. Aucune dépendance à React, au stockage ou au réseau. Testable seule. | rien d'autre que `domain/` |
| `src/data/` | Accès aux données (`repository.js` = contrat) et données fictives (`demoScenarios.js`). | `domain/` |
| `src/auth/` | Authentification (gabarit non implémenté). | — |
| `src/sync/` | Synchronisation entre appareils (gabarit non implémenté). | — |
| `src/state/` | État de l'application (préférences locales, contexte React). Assemble `data`, `auth`, `sync`. | `domain/`, `data/`, `auth/`, `sync/` |
| `src/ui/` | Composants communs (cartes, badges, navigation, graphique). | `domain/`, `state/` |
| `src/pages/` | Les écrans (un fichier par rubrique). | tout ce qui précède |

Règle : l'interface ne lit jamais les données autrement que par `repository`, et ne recalcule jamais une règle métier : elle appelle
`domain/`. Chaque rubrique est un fichier de `pages/` indépendant des autres.

## DT-05 — Modèles de données

Décrits dans `src/data/repository.js` : `sensorReports`, `labResults`, `references`, `observations`, `goals`, `treatment`.

- Dates = chaînes ISO `AAAA-MM-JJ`. On distingue **date de saisie** (`enteredAt`), **date de mesure** (`measuredTo` / `date`) et
  **période analysée** (`measuredFrom` → `measuredTo`).
- Unités de stockage standard : mg/dL et %. Conversion à l'affichage uniquement (`domain/units.js`).
- Valeur absente = `null` / `undefined`, **jamais `0`**.
- Paramètres de traitement : liste de **versions** (`settingsHistory`), la plus récente en premier ; une modification ajoute une
  version, elle n'écrase rien.
- La nature d'une valeur (laboratoire, estimation capteur, capteur) est portée par la définition de l'indicateur
  (`domain/indicators.js`) et affichée par un badge.

## DT-06 — Contrat d'accès aux données asynchrone

`repository.getDataset()` renvoie une promesse alors que la démo est en mémoire : ainsi, le remplacer par une API ne changera pas les
écrans. Les écritures (saisie, objectifs, traitement) seront ajoutées avec la saisie manuelle.

## DT-07 — Ce qui est stocké sur l'appareil

Deux sortes de données dans `localStorage` :

- **Préférences d'interface** (`suivi-dt1:prefs:v1`) : scénario de démo, état du parcours de bienvenue, ordre/noms/visibilité des indicateurs, unités, taille du texte.
- **Saisies de démonstration** (`suivi-dt1:demo-entries:v1:<scénario>`) depuis la v0.2 : voir DT-15. Elles ne sont pas des données de santé réelles et ne doivent pas en devenir (D1, D13).

## DT-08 — Pas de base réelle, pas de données réelles

Conformément au Script 1, aucune base n'est connectée. GitHub Pages (démonstration) et Firebase (utilisé dans d'autres projets)
n'ont pas été retenus ni présentés comme hébergement validé pour des données de santé : voir **D1**. Le dépôt, le déploiement
Pages et le bandeau « Démonstration » rappellent de ne saisir aucune donnée réelle.

## DT-09 — Couleurs et accessibilité

Palette du cahier des charges. Les boutons utilisent `#2563EB` (et non `#3B82F6`) pour atteindre un contraste suffisant avec le texte
blanc. Cibles tactiles ≥ 44 px, focus visible, `aria-label` sur les éléments iconiques, statuts jamais portés par la seule couleur
(badges textuels, formes de marqueurs distinctes dans le graphique). Aucune couleur d'alarme rouge pour les évolutions : le ton reste
neutre.

## DT-10 — Données de démonstration

Six scénarios (`src/data/demoScenarios.js`) couvrent les situations du Script 1. Les dates sont générées par rapport à la date du jour
pour que les écarts de fraîcheur restent cohérents. Tout est étiqueté « fictif ». Les valeurs de traitement sont des exemples de
structure, pas des valeurs de référence.

## DT-11 — Éléments « en attente »

Tout ce qui n'est pas développé est signalé : `PendingButton` (non cliquable, étiqueté « À venir »), `PendingNotice` (encadré
explicatif en pointillés), `PendingBadge`. On ne présente jamais un bouton inactif comme opérationnel.

## DT-12 — Indicateurs

Définitions centralisées dans `domain/indicators.js` (noms, seuils envisagés, origine, tolérance de « stabilité », sens favorable).
Renommer une abréviation n'agit que sur l'affichage. Les écarts sont décrits sans jugement ni alarme.

## DT-13 — Règles de comparaison (provisoires)

Voir D6 et D7 : périodes de même durée, couverture ≥ 70 %, référence = dernière référence médicale avec bilan capteur associé, sinon
bilan précédent comparable (signalé). L'HbA1c biologique n'est comparée qu'à une autre HbA1c biologique.

## DT-14 — Déploiement de démonstration

`.github/workflows/deploy.yml` construit le site et le publie sur GitHub Pages à chaque push sur `main`. **À faire une fois dans le
dépôt :** *Settings → Pages → Source : GitHub Actions*. C'est une démonstration avec données fictives, pas un hébergement de santé.

## DT-15 — Saisie manuelle (v0.2)

- **Validation dans `domain/validation.js`** : fonctions pures `validateSensorReport`, `validateLabResult`, `validateGmiEstimate`, `validateObservation`, `validateReference`. Elles reçoivent les chaînes saisies dans les unités d'affichage et renvoient `{ ok, errors, warnings, entry }` ; `entry` est en unités de stockage (mg/dL, %), les champs vides valent `null`. Aucune règle de saisie n'est dans l'interface.
- **Écriture par ajout** : `repository.addEntry(scénario, collection, entrée)` crée un nouvel identifiant (`u-<type>-<horodatage><aléa>`) et marque l'entrée `isUserEntry` / `isDemo`. Aucune méthode de modification ni de suppression unitaire (D14).
- **Stockage de démonstration** : les entrées sont superposées aux données fictives au moment de `getDataset()` ; une clé de `localStorage` par scénario. Choix provisoire (D13) : il permet de tester la saisie sans réseau ni base. Il sera remplacé par une implémentation du même contrat une fois l'hébergement choisi (D1).
- **GMI** : collection distincte `gmiEstimates` (saisie à part) en plus de `sensorReports[].gmi`. `domain/gmi.js` les réunit ; à date égale, le bilan capteur prime (pas de doublon). Le GMI n'est jamais recalculé (D5) ni comparé à l'HbA1c biologique.
- **Formulaires** : `ui/forms/` (un composant par type + `formKit.jsx` pour les champs et le hook `useEntryForm`). Erreurs reliées aux champs (`aria-invalid`, `aria-describedby`), focus sur le premier champ en erreur, avertissements confirmés par une case à cocher.
- **Route** `/saisie/:type` (`bilan`, `hba1c`, `gmi`, `observation`, `reference`). Le parcours de bienvenue réutilise les mêmes formulaires.
- **Tests** : `npm test` (module `node:test`, sans dépendance) couvre validation, unités et GMI ; il s'exécute aussi dans le workflow de déploiement avant la construction.

## Dette technique connue

- Tests automatisés limités à la validation, aux unités et au GMI ; comparaisons, objectifs, échéances et chronologie restent à couvrir. Pas de test de bout en bout dans le dépôt.
- Pas de TypeScript, pas de linter configuré.
- Un seul fichier CSS global.
