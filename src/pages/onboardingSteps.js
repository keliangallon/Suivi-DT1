// Étapes du parcours de première connexion (cahier des charges §9).
// Maquette fonctionnelle : la navigation fonctionne, mais rien n'est enregistré.
// type : 'date' | 'number' | 'text' | 'select' | 'checkbox'
// unit : 'glucose' | 'hba1c' | '%' | chaîne libre — résolue à l'affichage selon les unités du patient.

const SENSOR_FIELDS = [
  { id: 'from', label: 'Début de la période', type: 'date' },
  { id: 'to', label: 'Fin de la période', type: 'date' },
  { id: 'coverage', label: 'Couverture du capteur', type: 'number', unit: '%' },
  { id: 'mean', label: 'Glycémie moyenne', type: 'number', unit: 'glucose' },
  { id: 'tir', label: 'TIR — temps dans la cible', type: 'number', unit: '%' },
  { id: 'tbr', label: 'TBR — temps en hypoglycémie', type: 'number', unit: '%' },
  { id: 'tar', label: 'TAR — temps en hyperglycémie', type: 'number', unit: '%' },
  { id: 'cv', label: 'CV — coefficient de variation', type: 'number', unit: '%' },
];

export const ONBOARDING_STEPS = [
  {
    id: 'lab',
    title: 'Dernière prise de sang',
    intro: 'Les résultats biologiques de votre dernier bilan, si vous les avez sous la main.',
    fields: [
      { id: 'labDate', label: 'Date de la prise de sang', type: 'date' },
      { id: 'labHba1c', label: 'HbA1c biologique', type: 'number', unit: 'hba1c' },
      {
        id: 'labLinked',
        label: 'Cette prise de sang a eu lieu lors d’une consultation, d’une hospitalisation ou d’un hôpital de jour',
        type: 'checkbox',
        hint: 'Vous l’associerez à cette référence à la dernière étape : elle ne sera enregistrée qu’une seule fois.',
      },
    ],
  },
  {
    id: 'sensor7',
    title: 'Capteur — 7 derniers jours',
    intro: 'Les résultats de votre capteur sur la semaine écoulée. Vous pouvez passer cette étape.',
    fields: SENSOR_FIELDS,
  },
  {
    id: 'sensor14',
    title: 'Capteur — 14 derniers jours',
    intro: 'Les mêmes indicateurs sur deux semaines. Le GMI peut être indiqué ici s’il figure dans votre rapport.',
    fields: [...SENSOR_FIELDS, { id: 'gmi', label: 'GMI — estimation du capteur', type: 'number', unit: 'hba1c' }],
  },
  {
    id: 'gmi',
    title: 'GMI estimé',
    intro: 'Seulement si le GMI n’était pas déjà indiqué dans un bilan capteur. C’est une estimation, pas une mesure de laboratoire.',
    fields: [
      { id: 'gmiDate', label: 'Date de l’estimation', type: 'date' },
      { id: 'gmiValue', label: 'GMI — estimation du capteur', type: 'number', unit: 'hba1c' },
    ],
  },
  {
    id: 'treatment',
    title: 'Mon traitement',
    intro: 'Les grandes lignes de votre traitement. Le détail (ratios, débits, stocks, ordonnances) se complète ensuite dans « Mon traitement ».',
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
    fields: [
      {
        id: 'refKind',
        label: 'Nature',
        type: 'select',
        options: ['Consultation', 'Hospitalisation', 'Hôpital de jour', 'Autre bilan médical'],
      },
      { id: 'refDate', label: 'Date', type: 'date' },
      { id: 'refPlace', label: 'Établissement ou professionnel', type: 'text', placeholder: 'Facultatif' },
      { id: 'refLinkLab', label: 'Y associer la prise de sang de la première étape', type: 'checkbox' },
      { id: 'refLinkSensor', label: 'Y associer le bilan capteur de 14 jours', type: 'checkbox' },
    ],
  },
];
