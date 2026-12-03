# Cahier des charges — Suivi DT1

> **Source de vérité fonctionnelle du projet.** À consulter avant toute modification et à mettre à jour à chaque évolution
> (voir [CHANGELOG.md](../CHANGELOG.md)).

- **Version du document :** 0.2 (saisie manuelle) — 2026-12-03
- **Origine :** Script 1 — « Création du socle de l'application de suivi du diabète de type 1 »

**Légende des statuts**

| Statut | Signification |
| --- | --- |
| ✅ Validé | Décision prise, issue du Script 1. À respecter. |
| 🧱 Socle v0.1 | Présent dans la première version, sous forme de maquette ou de structure (données fictives). |
| ⏳ À développer | Validé, mais pas encore développé. Voir [FONCTIONNALITES_A_DEVELOPPER.md](FONCTIONNALITES_A_DEVELOPPER.md). |
| ❓ À décider | Point technique ou fonctionnel ouvert (section 13). Aucune décision n'a été figée. |

---

## 0. Règles de travail

1. Toujours consulter ce cahier des charges avant une modification.
2. Ne jamais supprimer une fonctionnalité déjà validée sans demande explicite.
3. Ne pas modifier un module qui n'est pas concerné par la demande.
4. Préserver les données existantes lors des évolutions.
5. Réutiliser les composants et les conventions déjà en place.
6. Ne pas réinventer l'identité visuelle à chaque mise à jour.
7. Documenter les modifications.
8. Signaler les éventuelles contradictions entre une nouvelle demande et ce cahier des charges (section 14).
9. Ne pas prendre de décision médicale ou technique importante sans l'expliquer.
10. Favoriser systématiquement la simplicité d'utilisation.

**Principe central :** chaque fonctionnalité doit apporter davantage de simplicité et d'utilité qu'elle ne demande d'efforts au patient.

---

## 1. Présentation et philosophie

**Objectif ✅.** Application de suivi personnel pour les personnes atteintes de diabète de type 1 (DT1) : suivre ses résultats
glycémiques, comprendre leur évolution, conserver son historique médical, suivre son traitement, se fixer des objectifs
personnalisés. Ce n'est pas un simple carnet de glycémie : c'est un **espace personnel de suivi longitudinal**, qui aide à
prendre du recul entre deux rendez-vous médicaux.

**Philosophie ✅**

- Réduire au maximum la charge mentale du patient.
- Donner une vision claire de la situation en quelques secondes.
- Faciliter la saisie et la consultation.
- Valoriser les progrès sans culpabiliser en cas de difficulté.
- Permettre une personnalisation importante.
- Conserver un historique complet et exploitable.
- **Ne jamais inventer de données manquantes.**
- **Ne jamais présenter une estimation comme une mesure biologique.**
- **Ne jamais se substituer au diabétologue ou aux professionnels de santé.**
- **Aucune prescription de dose d'insuline, aucune modification de traitement, aucune décision thérapeutique.**

## 2. Architecture générale

| Exigence | Statut |
| --- | --- |
| Application web progressive (PWA) : navigateur ordinateur, navigateur smartphone, installable | ✅ validé · 🧱 manifeste + service worker minimal présents |
| Données synchronisées automatiquement entre les appareils via un compte personnel et une base centralisée, sans manipulation par le patient | ✅ validé · ⏳ à développer |
| L'installation de la PWA ne suffit pas à synchroniser : il faut une vraie architecture de stockage et de synchronisation en ligne | ✅ validé (rappel) |
| Architecture pensée pour le RGPD et les exigences françaises d'hébergement des données de santé (HDS lorsque requis) | ✅ validé · ❓ choix d'hébergement (D1) |
| Aucune vraie donnée médicale dans un environnement de démonstration ou un hébergement non validé | ✅ validé · 🧱 respecté : données fictives uniquement |

## 3. Identité visuelle ✅

Interface moderne, épurée, lumineuse et rassurante. Entièrement responsive.

| Rôle | Couleur indicative |
| --- | --- |
| Blanc (dominante) | `#FFFFFF` |
| Bleu très clair (arrière-plans, surfaces) | `#EFF6FF` |
| Bleu (boutons, actions, éléments interactifs) | `#3B82F6` |
| Bleu marine (titres, éléments importants) | `#1E3A8A` |

Cartes légèrement arrondies · icônes simples et cohérentes · typographie très lisible · espaces suffisants · hiérarchie claire ·
graphiques sobres · écrans non surchargés.

Navigation : **menu latéral sur ordinateur**, **barre inférieure sur smartphone**. 🧱 en place.

> Précision d'implémentation : le bleu `#3B82F6` est utilisé pour les accents et graphiques ; les boutons et liens utilisent la
> teinte `#2563EB` (même famille) afin de garantir un contraste de texte suffisant. À confirmer (D11).

## 4. Navigation et rubriques

Cinq rubriques + icône Paramètres : **Accueil · Mes résultats · Mes objectifs · Mon traitement · Historique**.

### Accueil — voir section 8

### Mes résultats

| Fonction | Statut |
| --- | --- |
| Consulter les indicateurs, explorer différentes périodes | 🧱 |
| Comparer des périodes (avec signalement si incomparables) | 🧱 |
| Graphiques historiques (GMI et HbA1c biologique distingués) | 🧱 |
| Saisir manuellement les résultats du capteur (bilan sur une période, validation, jamais d'écrasement) | 🧱 v0.2 — stockage local de démonstration (D13) |
| Enregistrer les HbA1c biologiques et le GMI, séparément | 🧱 v0.2 — stockage local de démonstration (D13) |
| Ajouter des observations et des références médicales | 🧱 v0.2 |
| Corriger ou annuler une saisie | ⏳ ❓ voir D14 |

**Version 1 : saisie exclusivement manuelle. Ni import PDF, ni connexion à Dexcom, FreeStyle Libre, Medtronic, Diabeloop ou
autre service externe.** ✅

### Mes objectifs

Objectifs personnels précis, suivis dans le temps. Un objectif n'est **pas** atteint parce qu'une valeur ponctuelle correspond
à la cible. Types à prendre en charge ✅ : valeur au-dessus/au-dessous d'un seuil · plage de valeurs · valeur à atteindre à une
date · maintien d'une valeur pendant une durée · plusieurs mesures nécessaires à la validation.

- 🧱 Aperçu : seuil + N mesures consécutives, avec progression.
- ⏳ Création d'objectifs et règles de validation détaillées (« prochaine étape » selon le Script 1).

### Mon traitement

Fiche personnelle complète ✅ : insulines et traitements · paramètres d'insulinothérapie · ratios insuline/glucides · facteurs de
correction · débits basaux · plages horaires · pompes, stylos, capteurs, dispositifs · consommables et stocks · ordonnances ·
traitements d'urgence et péremptions · rappels de renouvellement.

- **Les paramètres sont historisés : une modification n'écrase jamais silencieusement les anciennes valeurs.** ✅
- **Outil de consultation et de suivi, pas un calculateur de doses.** ✅
- 🧱 Consultation de la structure avec données fictives (versions de paramètres conservées).
- ⏳ Édition, gestion des stocks, rappels de renouvellement.

### Historique

Chronologie personnelle, du plus récent au plus ancien ✅ : bilans glycémiques · résultats biologiques · rendez-vous médicaux ·
hospitalisations · références médicales officielles · commentaires et observations · objectifs et leurs évolutions · changements de
traitement. Chaque événement permet de retrouver ses informations associées.

- 🧱 Chronologie filtrable, événements dépliables, informations associées.
- ⏳ Les liens entre commentaires, résultats, objectifs, rendez-vous et périodes seront développés progressivement.

## 5. Règle fondamentale : HbA1c biologique et GMI ✅

| | GMI | HbA1c biologique |
| --- | --- | --- |
| Nature | Estimation calculée à partir du capteur | Mesure de laboratoire (prise de sang) |
| Rôle | Indication régulière, par exemple chaque mois | **Valeur de référence** du suivi, généralement tous les trois mois |
| Origine affichée | « Estimation capteur » | « Laboratoire » |

**Règles obligatoires :** enregistrées séparément · source toujours identifiable · date conservée · représentées différemment
dans les graphiques · jamais confondues · l'HbA1c biologique prime · le GMI reste complémentaire entre deux prises de sang · un
écart entre les deux n'est pas automatiquement une erreur.

🧱 Appliqué dans la v0.1 : badges d'origine, courbes de styles distincts (pointillés + ronds / trait plein + carrés), l'HbA1c
biologique n'est comparée qu'à une autre HbA1c biologique.

## 6. Indicateurs glycémiques

Indicateurs ✅ : glycémie moyenne · TIR · TBR · TBR niveau 2 · TAR · TAR niveau 2 · CV · GMI · HbA1c biologique.

Seuils envisagés ❓ (à valider avant l'implémentation définitive — voir D4) : TBR niveau 1 < 70 mg/dL · TBR niveau 2 < 54 mg/dL ·
TAR niveau 1 > 180 mg/dL · TAR niveau 2 > 250 mg/dL.

Personnalisation ✅ 🧱 : renommer les abréviations · changer l'ordre · choisir ceux affichés sur le tableau de bord · revenir aux
noms par défaut. **Renommer ne modifie jamais les calculs ni les définitions médicales.**

## 7. Unités ✅

Par défaut : glycémie en mg/dL ; HbA1c, GMI, TIR, TBR, TAR, CV en %. Modifiables dans les paramètres (🧱 mg/dL ↔ mmol/L et
% ↔ mmol/mol). Stockage dans un format numérique standardisé (mg/dL, %) ; **conversions uniquement à l'affichage**.

## 8. Tableau de bord

Équilibre entre résultats glycémiques, objectifs et actions à effectuer ✅.

| Bloc | Contenu | Statut |
| --- | --- | --- |
| Situation glycémique | Indicateurs choisis : dernière valeur, date d'enregistrement, période réellement mesurée, évolution par rapport à une référence comparable ; GMI et HbA1c biologique clairement distingués | 🧱 |
| Objectifs | Objectifs en cours, progression, échéances | 🧱 |
| Actions et échéances | Tâches issues de « Mon traitement » | 🧱 |
| Évolution | Synthèse depuis la dernière référence médicale | 🧱 |
| Accès rapides | Ajouter un bilan · Ajouter une HbA1c biologique · Ajouter une observation · Faire le point | 🧱 v0.2 : les trois premiers fonctionnent · « Faire le point » reste « À venir » (D8) |

**Comparaisons fiables ✅** : mêmes indicateurs, mêmes unités, périodes suffisamment comparables. La dernière référence médicale
officielle est la référence par défaut ; à défaut, le bilan précédent comparable, **signalé comme tel**.

**Adaptation aux situations ✅ 🧱** (chaque cas a un scénario de démonstration) : nouveau patient sans données · suivi régulier ·
données anciennes · patient sans objectif · échéances en attente · retour après une longue absence.

Interdits ✅ : présenter des données anciennes comme actuelles · afficher des zéros à la place de données absentes · culpabiliser le
patient après une interruption de suivi.

## 9. Parcours de première connexion 🧱 (fonctionnel, sauf l'étape traitement)

Une rubrique à la fois ✅ :

1. Dernière prise de sang et résultats biologiques.
2. Données du capteur sur les 7 derniers jours.
3. Données du capteur sur les 14 derniers jours.
4. GMI estimé, s'il n'est pas déjà dans le bilan capteur.
5. Mon traitement.
6. Dernière référence médicale officielle (consultation, hospitalisation, hôpital de jour, autre bilan) : date, origine, résultats.

**Anti-doublon ✅ :** un résultat biologique peut être associé à une prise de sang ou à une hospitalisation sans être enregistré
deux fois (🧱 v0.2 : on rattache à une référence les résultats déjà saisis au lieu de les ressaisir ; un résultat ou un bilan n'est rattaché qu'à une seule référence ; dans la chronologie, un résultat rattaché n'apparaît qu'une fois).

**Invitation facultative ✅ :** passer une étape · quitter · reprendre plus tard · compléter progressivement. Ne bloque jamais l'accès
au tableau de bord, ne réapparaît pas à chaque connexion ; une petite invitation reste sur le tableau de bord. 🧱 en place.
🧱 v0.2 : les étapes prise de sang, capteur 7 jours, capteur 14 jours, GMI et référence enregistrent réellement (stockage local de démonstration, D13). L'étape « Mon traitement » reste une maquette ⏳ (édition de la fiche non développée).

## 10. Notifications ⏳

Notifications push uniquement ✅. Fréquence choisie par le patient ; pas de relances automatiques multipliées. Catégories
indépendantes, activables/désactivables : rappel de saisie des bilans capteur · rappel d'enregistrement des résultats biologiques ·
échéances du traitement · objectifs. Disponibilité dépendante des permissions du navigateur et du système (voir D9).
🧱 Écran présenté comme « À venir ».

## 11. Paramètres

| Rubrique | Contenu prévu ✅ | Statut |
| --- | --- | --- |
| Mon compte | Compte personnel, coordonnées, mot de passe | ⏳ |
| Apparence | Préférences d'affichage et accessibilité | 🧱 taille du texte · ⏳ reste |
| Mes indicateurs | Noms personnalisés, unités, visibilité, ordre | 🧱 |
| Notifications | Activation et fréquence des notifications push | ⏳ |
| Données et confidentialité | Export, informations de confidentialité, suppression du compte | ⏳ |
| Aide et informations | Définitions des indicateurs, guide d'utilisation, informations sur l'application | 🧱 définitions · ⏳ guide |
| *Mode démonstration* (ajout technique v0.1) | Choix du scénario fictif, réinitialisations | 🧱 — à retirer avant l'usage réel |

## 12. Historisation et fiabilité des données ✅

Toute donnée conserve son contexte : **date de saisie · date de mesure · période analysée · source · unité · nature** (laboratoire,
estimation du capteur, autre). Ne jamais écraser d'anciennes données, ne jamais inventer une valeur manquante, ne jamais comparer
deux périodes incompatibles sans signalement, afficher la qualité et la couverture des données quand elles sont disponibles
(🧱 couverture du capteur). Les données calculées, biologiques et estimées restent clairement identifiables.

**Règles de saisie (v0.2) 🧱**

- Toute saisie est un **ajout** : jamais de modification ni d'écrasement d'une donnée existante. Un bilan de même durée et de même fin de période, ou une HbA1c identique à la même date, est refusé.
- Un champ non renseigné est enregistré **vide** (`null`), jamais à `0` ; rien n'est complété, déduit ni recalculé (le GMI est saisi tel que fourni par le capteur, D5).
- Saisie dans les **unités d'affichage** du patient, conversion en unités de stockage (mg/dL, %) à l'enregistrement.
- Chaque saisie garde sa **date de saisie**, sa **date de mesure** et sa **période analysée** (début calculé à partir de la fin et de la durée).
- Les **erreurs** (champ obligatoire, nombre invalide, valeur peu plausible, date future, doublon) bloquent l'enregistrement ; les **avertissements** (incohérences possibles) demandent une confirmation explicite. Voir D15.
- GMI et HbA1c biologique sont deux saisies distinctes, avec deux formulaires distincts.
- **Aucun import PDF ni connexion à un service externe.**

---

## 13. Points à décider ❓

Aucune de ces décisions n'a été figée. Les valeurs de la v0.1 sont des choix provisoires, signalés ci-dessous.

| N° | Point | Contexte et choix provisoire de la v0.1 |
| --- | --- | --- |
| **D1** | **Hébergement et base de données de santé (HDS, RGPD)** | Indispensable **avant toute donnée réelle**. Les outils des autres projets (GitHub Pages, Firebase Realtime Database) conviennent à une démonstration mais ne sont pas présentés ici comme un hébergement validé pour des données de santé : à vérifier explicitement auprès de l'hébergeur et dans la liste officielle des hébergeurs certifiés. La v0.1 n'a **aucune** base et aucune synchronisation. |
| **D2** | Authentification (fournisseur d'identité, mot de passe, récupération de compte) | Dépend de D1. Gabarit vide dans `src/auth/`. |
| **D3** | Cadre réglementaire du logiciel | Selon les fonctions et les allégations (suivi, tendances, comparaisons), un logiciel de santé peut relever de la réglementation sur les dispositifs médicaux. À faire examiner par un spécialiste avant une diffusion à de vrais patients. La règle « aucune dose, aucune décision thérapeutique » va dans ce sens. |
| **D4** | Définition exacte des seuils CGM | Le Script 1 envisage TBR < 70 et < 54, TAR > 180 et > 250, ce qui fait du niveau 2 un **sous-ensemble** du niveau 1. Certaines conventions distinguent au contraire le niveau 1 (54–69 / 181–250) du niveau 2 (< 54 / > 250). La démo suit la convention du Script 1 (inclusive). À trancher, ainsi que la plage cible du TIR (70–180 mg/dL envisagée) et sa personnalisation. |
| **D5** | Le GMI est-il saisi tel que fourni par le capteur, ou recalculé ? | Provisoire : **saisi tel quel**, jamais recalculé ni complété (cohérent avec « ne jamais inventer de donnée »). |
| **D6** | Seuils de fraîcheur des données | Provisoire : ≤ 30 j « récentes » · 31–90 j « anciennes » · > 90 j « retour après absence ». |
| **D7** | Règle de comparabilité de deux périodes | Provisoire : **même durée** et **couverture capteur ≥ 70 %**. Peut être assouplie. |
| **D8** | Contenu de l'accès rapide « Faire le point » | Non défini dans le Script 1. Affiché « À venir ». |
| **D9** | Notifications push : service d'envoi | Il faudra un composant serveur pour envoyer des push ; sur iPhone, les notifications d'une PWA exigent qu'elle soit installée sur l'écran d'accueil. |
| **D10** | Hors-ligne et conflits de synchronisation | Stratégie à définir avec D1 (dernière écriture, fusion par champ, journal d'événements…). |
| **D11** | Teinte des boutons (`#2563EB` au lieu de `#3B82F6` pour le texte blanc) | Provisoire, pour le contraste. |
| **D12** | Choix techniques de la v0.1 (React + Vite, JavaScript, `HashRouter`) | Détaillés dans [DECISIONS_TECHNIQUES.md](DECISIONS_TECHNIQUES.md), à confirmer. Passage à TypeScript à envisager. |
| **D13** | Où conserver les saisies tant que D1 n'est pas tranché | Provisoire : **stockage local du navigateur, sur l'appareil seulement** (une clé par scénario), sans réseau, superposé aux données fictives. Ce n'est **pas** un stockage de données de santé : pas de synchronisation, non chiffré, perdu si les données du site sont effacées. À remplacer par l'hébergement choisi en D1. Les écrans le rappellent : ne saisir aucune donnée réelle. |
| **D14** | Corriger ou annuler une saisie | Le principe « ne jamais écraser » interdit de modifier une valeur, mais une faute de frappe doit pouvoir être corrigée. Pistes : nouvelle version liée qui remplace l'ancienne tout en la conservant (comme les paramètres de traitement), ou annulation tracée. En v0.2, seul l'effacement de toutes les saisies de démonstration existe (Paramètres → Mode démonstration). |
| **D15** | Garde-fous de saisie | Provisoires. Plausibilité (anti-faute de frappe, **pas des seuils médicaux**) : glycémie moyenne 40–450 mg/dL, HbA1c et GMI 3–20 %, pourcentages 0–100, durée de période ≤ 90 jours, date non future. Avertissements : TIR + TBR + TAR hors de 98–102 %, niveau 2 supérieur au niveau 1 (suppose la convention inclusive, voir D4), rattachement d'une prise de sang à plus de 7 jours d'une référence ou d'un bilan capteur à plus de 14 jours. |

## 14. Contradictions et ambiguïtés relevées

- **Synchronisation vs données fictives (§2 / §13).** Le Script 1 demande une synchronisation automatique *et* interdit toute base réelle
  avant validation. Résolution v0.1 : pas de synchronisation, gabarits d'architecture seulement.
- **Seuils TBR / TAR (§6).** Voir D4.
- **Référence de comparaison (§8).** La « dernière référence médicale » ne sert de base que si un bilan capteur y est associé. Sinon,
  repli sur le bilan précédent comparable (signalé). À confirmer.
- **Accès rapides (§8) vs saisie à développer (§4).** Les accès rapides sont affichés mais présentés « À venir », conformément à la
  consigne de ne pas faire passer un bouton inactif pour opérationnel.
- **Données de démonstration dans l'interface.** Un bandeau « données fictives » et un sélecteur de scénario sont affichés en
  permanence ; ils seront retirés avant tout usage réel.
- **Saisie manuelle vs « aucune base réelle » (§4 / §13 du Script 1).** La saisie est développée, mais elle n'écrit que dans le stockage local de l'appareil (D13) : aucune donnée n'est envoyée sur un serveur. Les saisies sont étiquetées « Saisie de démonstration ».
- **« Ne jamais écraser » vs correction d'une faute de frappe.** Voir D14 : aucune modification n'est possible en v0.2.
