import { routes } from './site';

export interface PageSeo {
  title: string;
  description: string;
  /** Libellé court du fil d'Ariane. */
  crumb: string;
  noindex?: boolean;
}

/**
 * Métadonnées de toutes les pages fixes, au même endroit.
 * Les études de cas portent les leurs dans l'en-tête de leur fichier Markdown.
 * `npm run verify` contrôle l'unicité et la longueur de ces textes après le build.
 */
export const seo: Record<string, PageSeo> = {
  [routes.home]: {
    title: 'Cédric HIHEGLO – Data & IA Engineer freelance à Paris',
    description:
      'Je conçois des pipelines de données, des assistants documentaires et des agents IA pour les PME et les cabinets. Projets et démo à consulter en ligne.',
    crumb: 'Accueil',
  },
  [routes.dataIa]: {
    title: 'Data IA Engineer freelance : applications IA et Data Pipelines',
    description:
      'Données, IA et backend réunis chez un seul interlocuteur : domaines d’intervention, prestations, méthode de travail et modalités d’une mission freelance.',
    crumb: 'Data IA Engineer freelance',
  },
  [routes.dataEngineer]: {
    title: 'Data Engineer freelance Paris : Data Pipelines et architecture Data',
    description:
      'Ingestion Airbyte, modélisation dbt, entrepôt Snowflake, traitements Python et PySpark : je construis des pipelines de données testés et documentés, à Paris.',
    crumb: 'Data Engineer freelance Paris',
  },
  [routes.freelanceIa]: {
    title: 'Freelance IA Paris : agents IA et applications sur mesure',
    description:
      'Applications IA, agents et assistants documentaires développés sur mesure à Paris. Découvrez les applications déjà en ligne et l’approche IA privée.',
    crumb: 'Freelance IA Paris',
  },
  [routes.agents]: {
    title: 'Développement d’agents IA pour automatiser vos processus métier',
    description:
      'Agent IA ou simple chatbot ? Cas d’usage, garde-fous, intégration à vos outils et étapes de développement, avec deux applications concrètes à l’appui.',
    crumb: 'Développement d’agents IA',
  },
  [routes.rag]: {
    title: 'Assistant IA RAG : interrogez vos documents, sources à l’appui',
    description:
      'Un assistant qui répond à partir de vos contrats, dossiers et procédures en citant la page exacte. Fonctionnement, limites, hébergement privé et démo.',
    crumb: 'Assistant IA RAG',
  },
  [routes.backend]: {
    title: 'Développement backend Python : API FastAPI et PostgreSQL',
    description:
      'API REST, authentification, base PostgreSQL, tests et déploiement Docker : le backend Python qui fait tourner vos applications métier et vos outils IA.',
    crumb: 'Développement backend Python',
  },
  [routes.projects]: {
    title: 'Projets Data, IA et backend – études de cas détaillées',
    description:
      'Assistant documentaire, agent de veille, prospection assistée par IA, pipelines dbt et API : problème, architecture et enseignements de chaque projet.',
    crumb: 'Projets',
  },
  [routes.about]: {
    title: 'À propos de Cédric HIHEGLO : du SEO à la Data et à l’IA',
    description:
      'Marketing digital, plusieurs années de SEO, puis un Master en Data Sciences : le parcours qui m’a mené à construire des applications Data et IA.',
    crumb: 'À propos',
  },
  [routes.contact]: {
    title: 'Contact – Parlons de votre projet Data ou IA',
    description:
      'Décrivez votre besoin en quelques lignes : pipeline de données, assistant documentaire, agent IA ou API. Je vous réponds personnellement par email.',
    crumb: 'Contact',
  },
  [routes.legal]: {
    title: 'Mentions légales',
    description: 'Éditeur, hébergeur et conditions d’utilisation du site de Cédric HIHEGLO.',
    crumb: 'Mentions légales',
    noindex: true,
  },
  [routes.privacy]: {
    title: 'Politique de confidentialité',
    description: 'Données collectées par le formulaire de contact, finalités, durées de conservation et droits.',
    crumb: 'Politique de confidentialité',
    noindex: true,
  },
  '/merci/': {
    title: 'Votre message est bien parti',
    description: 'Confirmation d’envoi de votre demande de contact.',
    crumb: 'Merci',
    noindex: true,
  },
  '/404/': {
    title: 'Page introuvable',
    description: 'Cette page n’existe pas ou a été déplacée.',
    crumb: 'Page introuvable',
    noindex: true,
  },
};
