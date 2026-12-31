import data from '@/data/reglages.json';

/** L'administration n'enregistre pas les champs vides : chacun peut donc manquer. */
type LegalKey = 'status' | 'siret' | 'address' | 'vat' | 'hostName' | 'hostAddress' | 'emailProvider';
const reglages = data as { github: string; email?: string; linkedin?: string; demos: typeof data.demos; legal: Partial<Record<LegalKey, string>> };

/**
 * Identité du site. Les coordonnées et mentions légales se modifient dans /admin (src/data/reglages.json).
 * Une valeur vide n'est jamais affichée sur les pages commerciales ;
 * sur les pages légales, elle apparaît comme un emplacement à compléter.
 */
export const site = {
  name: 'Cédric HIHEGLO',
  role: 'Data & IA Engineer freelance',
  city: 'Paris',
  locale: 'fr_FR',

  github: reglages.github,
  linkedin: reglages.linkedin ?? '',
  email: reglages.email ?? '',
  demos: reglages.demos,
  legal: reglages.legal,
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
  blog: '/blog/',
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
