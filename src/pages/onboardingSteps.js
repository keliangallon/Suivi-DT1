// Étapes du parcours de première connexion (cahier des charges §9).
//
// - `entry` : l'étape utilise le vrai formulaire de saisie correspondant (voir entryTypes.js) ;
//   ce qui est saisi est donc réellement enregistré (en mode démonstration : sur cet appareil).
// - `fixedPeriod` : durée imposée pour un bilan capteur.
// - `fields` + `mockup` : étape encore à l'état de maquette (rien n'est enregistré) —
//   « Mon traitement » sera développé avec l'édition de la fiche traitement.

export const ONBOARDING_STEPS = [
  {
    id: 'lab',
    title: 'Dernière prise de sang',
    intro: 'Les résultats biologiques de votre dernier bilan, si vous les avez sous la main.',
    entry: 'hba1c',
  },
  {
    id: 'sensor7',
    title: 'Capteur — 7 derniers jours',
    intro: 'Les résultats de votre capteur sur la semaine écoulée. Vous pouvez passer cette étape.',
    entry: 'bilan',
    fixedPeriod: 7,
  },
  {
    id: 'sensor14',
    title: 'Capteur — 14 derniers jours',
    intro: 'Les mêmes indicateurs sur deux semaines. Le GMI peut être indiqué ici s’il figure dans votre rapport.',
    entry: 'bilan',
    fixedPeriod: 14,
  },
  {
    id: 'gmi',
    title: 'GMI estimé',
    intro: 'Seulement si le GMI n’était pas déjà indiqué dans un bilan capteur. C’est une estimation, pas une mesure de laboratoire.',
    entry: 'gmi',
  },
  {
    id: 'treatment',
    title: 'Mon traitement',
    intro: 'Les grandes lignes de votre traitement. Le détail (ratios, débits, stocks, ordonnances) se complétera ensuite dans « Mon traitement ».',
    mockup: true,
    fields: [
      { id: 'insulinRapid', label: 'Insuline des repas', type: 'text', placeholder: 'Nom de votre insuline' },
      { id: 'insulinBasal', label: 'Insuline de fond', type: 'text', placeholder: 'Nom de votre insuline' },
      { id: 'devices', label: 'Dispositifs (stylo, pompe, capteur)', type: 'text', placeholder: 'Ex. : modèle de capteur' },
    ],
  },
  {
    id: 'reference',
    title: 'Dernière référence médicale',
    intro: 'La dernière consultation, hospitalisation, hôpital de jour ou autre bilan médical : c’est la référence de comparaison par défaut.',
    entry: 'reference',
  },
];
