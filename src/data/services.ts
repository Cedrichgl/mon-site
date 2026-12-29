import { routes } from '@/config/site';

/** Valeurs acceptées par le formulaire : garder server/contact.mjs aligné. */
export const serviceOptions = [
  { value: 'application-ia', label: 'Application IA sur mesure' },
  { value: 'agent-ia', label: 'Agent IA et automatisation' },
  { value: 'assistant-rag', label: 'Assistant documentaire (RAG)' },
  { value: 'data-pipeline', label: 'Data Pipeline ou infrastructure Data' },
  { value: 'backend', label: 'Backend Python et API' },
  { value: 'autre', label: 'Je ne sais pas encore' },
] as const;

export type ServiceValue = (typeof serviceOptions)[number]['value'];

export const budgetOptions = [
  { value: 'moins-5k', label: 'Moins de 5 000 €' },
  { value: '5k-15k', label: 'De 5 000 à 15 000 €' },
  { value: '15k-40k', label: 'De 15 000 à 40 000 €' },
  { value: 'plus-40k', label: 'Plus de 40 000 €' },
] as const;

/** Les cinq prestations présentées en page d'accueil. */
export const services = [
  {
    name: 'Applications IA sur mesure',
    benefit:
      'Un outil construit autour de votre façon de travailler, avec vos données et vos règles, plutôt qu’un abonnement de plus à adapter tant bien que mal.',
    href: routes.freelanceIa,
    link: 'Voir ce qu’un freelance IA peut développer',
  },
  {
    name: 'Agents IA et automatisation',
    benefit:
      'Collecte, tri, synthèse, rédaction : l’agent prépare le travail répétitif, vos équipes gardent la validation.',
    href: routes.agents,
    link: 'Comprendre le développement d’agents IA',
  },
  {
    name: 'Assistants documentaires RAG',
    benefit:
      'Vos collaborateurs posent une question et obtiennent la réponse avec la page du document qui la justifie.',
    href: routes.rag,
    link: 'Découvrir l’assistant documentaire',
  },
  {
    name: 'Data Pipelines et infrastructures Data',
    benefit:
      'Des données collectées, contrôlées et réunies automatiquement, pour que vos chiffres ne dépendent plus d’un export manuel.',
    href: routes.dataEngineer,
    link: 'Voir les prestations Data Engineering',
  },
  {
    name: 'Développement backend Python et API',
    benefit:
      'Une base technique testée et documentée, sur laquelle vos applications peuvent évoluer sans tout réécrire.',
    href: routes.backend,
    link: 'Explorer le développement backend',
  },
];
