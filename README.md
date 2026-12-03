# Suivi DT1

Application web progressive (PWA) de **suivi personnel du diabète de type 1** : résultats glycémiques, objectifs, traitement et
historique, dans un espace unique qui aide à prendre du recul entre deux rendez-vous médicaux.

> ⚠️ **Version de démonstration (v0.2).** Les données affichées sont **fictives** et les saisies restent **uniquement sur l'appareil**
> (stockage local du navigateur). **Ne saisissez aucune donnée médicale réelle** : aucune base n'est connectée et l'hébergement
> n'est pas validé pour des données de santé (RGPD / HDS).
>
> L'application est un outil de consultation et de suivi. Elle ne prescrit aucune dose d'insuline, ne modifie aucun traitement et ne
> remplace jamais le diabétologue ni les professionnels de santé.

## Lancer le projet

Prérequis : Node.js 22 ou plus récent.

```bash
npm install
npm run dev        # serveur de développement
npm test           # tests automatisés du domaine
npm run build      # construction de production dans dist/
npm run preview    # prévisualiser la version construite (service worker actif)
```

## Ce que contient la v0.2

Navigation (menu latéral / barre inférieure), tableau de bord adaptatif, cinq rubriques, paramètres, parcours de première connexion. Le **sélecteur de scénario** du bandeau jaune permet de visualiser : suivi régulier, nouveau patient, données anciennes,
patient sans objectif, échéances en attente, retour après longue absence.

**Saisie manuelle** (v0.2) : bilan capteur, HbA1c biologique, GMI, observation, référence médicale, avec validation, sans jamais
écraser une donnée existante. Le parcours de première connexion enregistre réellement (sauf l'étape traitement). Les saisies sont
effaçables dans *Paramètres → Mode démonstration*.

Ce qui n'est pas encore développé est signalé **« À venir »** dans l'interface (jamais de faux bouton actif).

## Organisation du code

```
docs/                    cahier des charges, décisions techniques, fonctionnalités restantes
public/                  manifeste PWA, service worker, icônes
src/
  domain/                règles métier pures (indicateurs, unités, comparaisons, objectifs…)
  data/                  contrat d'accès aux données (lecture, ajout de saisies) + données fictives
  auth/  sync/           gabarits (authentification, synchronisation) — non implémentés
  state/                 préférences locales et contexte de l'application
  ui/                    composants communs (navigation, cartes, badges, graphique, formulaires de saisie)
  pages/                 un écran par rubrique
```

Détails et règles de dépendance : [`docs/DECISIONS_TECHNIQUES.md`](docs/DECISIONS_TECHNIQUES.md).

## Documentation

| Document | Contenu |
| --- | --- |
| [`docs/CAHIER_DES_CHARGES.md`](docs/CAHIER_DES_CHARGES.md) | **Source de vérité fonctionnelle** : décisions validées, à développer, à décider |
| [`docs/DECISIONS_TECHNIQUES.md`](docs/DECISIONS_TECHNIQUES.md) | Choix techniques et architecture |
| [`docs/FONCTIONNALITES_A_DEVELOPPER.md`](docs/FONCTIONNALITES_A_DEVELOPPER.md) | Ce qui reste à faire |
| [`CHANGELOG.md`](CHANGELOG.md) | Historique des modifications |

## Déploiement de démonstration

Chaque push sur `main` construit le site et le publie sur GitHub Pages (`.github/workflows/deploy.yml`). À activer une fois :
*Settings → Pages → Source : GitHub Actions*. Ce déploiement ne sert qu'à la démonstration avec des données fictives.

## Règles de travail

Le projet évolue par scripts successifs. Avant toute modification : consulter le cahier des charges, ne supprimer aucune
fonctionnalité validée sans demande explicite, ne toucher qu'au module concerné, réutiliser les composants et la charte visuelle,
documenter, et signaler toute contradiction avec le cahier des charges. Liste complète : section 0 du cahier des charges.
