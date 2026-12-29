export interface StackItem { name: string; role: string }
export interface StackGroup { title: string; items: StackItem[] }

export const stack = {
  backend: {
    title: 'Backend',
    items: [
      { name: 'Python', role: 'Langage principal de tous mes projets' },
      { name: 'FastAPI', role: 'API REST typées et documentées' },
      { name: 'SQLAlchemy et Alembic', role: 'Accès aux données et migrations' },
      { name: 'PostgreSQL', role: 'Base relationnelle et vectorielle' },
      { name: 'Redis', role: 'Cache et limitation de débit' },
    ],
  },
  data: {
    title: 'Data Engineering',
    items: [
      { name: 'Airbyte', role: 'Ingestion et synchronisation des sources' },
      { name: 'dbt', role: 'Transformation, tests et documentation SQL' },
      { name: 'Snowflake', role: 'Entrepôt de données' },
      { name: 'PySpark', role: 'Traitement de gros volumes' },
      { name: 'pandas', role: 'Nettoyage et préparation' },
    ],
  },
  ai: {
    title: 'Intelligence artificielle',
    items: [
      { name: 'LangChain et LlamaIndex', role: 'Orchestration des modèles et du RAG' },
      { name: 'pgvector', role: 'Recherche sémantique dans PostgreSQL' },
      { name: 'Mistral et Llama', role: 'Modèles ouverts, hébergeables en privé' },
      { name: 'OpenAI et Gemini', role: 'Modèles accessibles par API' },
    ],
  },
  infra: {
    title: 'Infrastructure',
    items: [
      { name: 'Docker', role: 'Même environnement du poste à la production' },
      { name: 'GitHub Actions', role: 'Tests, images et déploiements automatisés' },
      { name: 'Kubernetes et Helm', role: 'Déploiement et mise à jour des services' },
      { name: 'GCP', role: 'Infrastructure cloud' },
      { name: 'Sentry, Prometheus, Grafana', role: 'Erreurs et supervision' },
    ],
  },
} satisfies Record<string, StackGroup>;
