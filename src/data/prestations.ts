import type { ServiceValue } from './services';

/** Prestations qu'un article peut mettre en avant. Garder public/admin/config.yml aligné. */
export const prestationKeys = ['application-ia', 'agent-ia', 'assistant-rag', 'data-pipeline', 'backend'] as const;

export const prestations: Record<(typeof prestationKeys)[number], { href: string; label: string; text: string; value: ServiceValue }> = {
  'application-ia': { href: '/freelance-ia-paris/', label: 'Voir ce que je développe en IA', text: 'Une tâche à confier à l’IA dans votre entreprise ?', value: 'application-ia' },
  'agent-ia': { href: '/developpement-agents-ia/', label: 'Comprendre le développement d’agents IA', text: 'Un processus répétitif à automatiser ?', value: 'agent-ia' },
  'assistant-rag': { href: '/assistant-ia-rag/', label: 'Découvrir l’assistant documentaire', text: 'Des documents à interroger en langage courant ?', value: 'assistant-rag' },
  'data-pipeline': { href: '/data-engineer-freelance-paris/', label: 'Voir les prestations Data Engineering', text: 'Des données à réunir et à fiabiliser ?', value: 'data-pipeline' },
  backend: { href: '/developpement-backend-python/', label: 'Explorer le développement backend', text: 'Une API ou une application métier à construire ?', value: 'backend' },
};
