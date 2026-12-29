/**
 * Identité du site. Tout ce qui est marqué « À COMPLÉTER » attend une information de Cédric.
 * Une valeur vide n'est jamais affichée sur les pages commerciales ;
 * sur les pages légales, elle apparaît comme un emplacement à compléter.
 */
export const site = {
  name: 'Cédric HIHEGLO',
  role: 'Data & IA Engineer freelance',
  city: 'Paris',
  locale: 'fr_FR',

  github: 'https://github.com/Cedrichgl',
  linkedin: '', // À COMPLÉTER : adresse du profil LinkedIn
  email: '', // À COMPLÉTER : adresse professionnelle à afficher (facultatif)

  demos: {
    ragprod: 'https://ragprod.srv1369915.hstgr.cloud/',
    ragprodVideo: 'https://www.youtube.com/watch?v=BP9khiuS_ng',
  },

  legal: {
    status: '', // À COMPLÉTER : ex. « Entrepreneur individuel »
    siret: '', // À COMPLÉTER
    address: '', // À COMPLÉTER : adresse professionnelle ou de domiciliation
    vat: '', // À COMPLÉTER : n° de TVA, ou mention « TVA non applicable, art. 293 B du CGI »
    hostName: 'Railway',
    hostAddress: '', // À COMPLÉTER : adresse et téléphone de Railway, voir ses conditions d'utilisation
    emailProvider: '', // À COMPLÉTER : prestataire (Resend, IONOS…) qui achemine les demandes
  },
} as const;

export const routes = {
  home: '/',
  dataIa: '/data-ia-engineer-freelance/',
  dataEngineer: '/data-engineer-freelance-paris/',
  freelanceIa: '/freelance-ia-paris/',
  agents: '/developpement-agents-ia/',
  rag: '/assistant-ia-rag/',
  backend: '/developpement-backend-python/',
  projects: '/projets/',
  about: '/a-propos/',
  contact: '/contact/',
  legal: '/mentions-legales/',
  privacy: '/politique-de-confidentialite/',
} as const;

export const mainNav = [
  { label: 'Data & IA', href: routes.dataIa },
  { label: 'Data Engineering', href: routes.dataEngineer },
  { label: 'Freelance IA', href: routes.freelanceIa },
  {
    label: 'Prestations',
    children: [
      { label: 'Agents IA', note: 'Automatiser un processus métier', href: routes.agents },
      { label: 'Assistants RAG', note: 'Interroger vos documents', href: routes.rag },
      { label: 'Backend Python', note: 'API et applications métier', href: routes.backend },
    ],
  },
  { label: 'Projets', href: routes.projects },
  { label: 'À propos', href: routes.about },
];
