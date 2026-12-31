import { routes } from './site';
import home from '@/data/pages/accueil.json';
import dataIa from '@/data/pages/data-ia.json';
import dataEngineer from '@/data/pages/data-engineer.json';
import freelanceIa from '@/data/pages/freelance-ia.json';
import agents from '@/data/pages/agents-ia.json';
import rag from '@/data/pages/assistant-rag.json';
import backend from '@/data/pages/backend-python.json';
import projects from '@/data/pages/projets.json';
import about from '@/data/pages/a-propos.json';
import contact from '@/data/pages/contact.json';
import blog from '@/data/pages/blog.json';

const pages = { home, dataIa, dataEngineer, freelanceIa, agents, rag, backend, projects, about, contact, blog };
const meta = (page: { seoTitle: string; seoDescription: string }) => ({ title: page.seoTitle, description: page.seoDescription });

export interface PageSeo {
  title: string;
  description: string;
  /** Libellé court du fil d'Ariane. */
  crumb: string;
  noindex?: boolean;
}

/**
 * Métadonnées des pages fixes. Les titres et descriptions modifiables dans /admin sont dans src/data/pages/.
 * Les études de cas portent les leurs dans l'en-tête de leur fichier Markdown.
 * `npm run verify` contrôle l'unicité et la longueur de ces textes après le build.
 */
export const seo: Record<string, PageSeo> = {
  [routes.home]: {
    ...meta(pages.home),
    crumb: 'Accueil',
  },
  [routes.dataIa]: {
    ...meta(pages.dataIa),
    crumb: 'Data IA Engineer freelance',
  },
  [routes.dataEngineer]: {
    ...meta(pages.dataEngineer),
    crumb: 'Data Engineer freelance Paris',
  },
  [routes.freelanceIa]: {
    ...meta(pages.freelanceIa),
    crumb: 'Freelance IA Paris',
  },
  [routes.agents]: {
    ...meta(pages.agents),
    crumb: 'Développement d’agents IA',
  },
  [routes.rag]: {
    ...meta(pages.rag),
    crumb: 'Assistant IA RAG',
  },
  [routes.backend]: {
    ...meta(pages.backend),
    crumb: 'Développement backend Python',
  },
  [routes.projects]: {
    ...meta(pages.projects),
    crumb: 'Projets',
  },
  [routes.about]: {
    ...meta(pages.about),
    crumb: 'À propos',
  },
  [routes.contact]: {
    ...meta(pages.contact),
    crumb: 'Contact',
  },
  [routes.blog]: {
    ...meta(pages.blog),
    crumb: 'Blog',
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
