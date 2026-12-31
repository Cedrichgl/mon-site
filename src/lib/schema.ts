import { site, routes } from '@/config/site';

const base = import.meta.env.SITE;
const abs = (path: string) => new URL(path, base).href;

export const personId = abs('/#cedric-hiheglo');

export function graph(nodes: object[]): string {
  // « < » est échappé pour qu'un texte ne puisse jamais fermer la balise script.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}

export const personSchema = () => ({
  '@type': 'Person',
  '@id': personId,
  name: site.name,
  jobTitle: site.role,
  url: abs('/'),
  sameAs: [site.github, site.linkedin].filter(Boolean),
  knowsAbout: ['Data Engineering', 'Intelligence artificielle', 'RAG', 'Agents IA', 'Python', 'FastAPI', 'PostgreSQL'],
  alumniOf: ['HETIC', 'Université Paris 1 Panthéon-Sorbonne', 'ISCOM Lyon'].map((name) => ({
    '@type': 'EducationalOrganization',
    name,
  })),
});

export const websiteSchema = () => ({
  '@type': 'WebSite',
  '@id': abs('/#site'),
  name: site.name,
  url: abs('/'),
  inLanguage: 'fr-FR',
  publisher: { '@id': personId },
});

export const serviceSchema = (name: string, description: string, path: string) => ({
  '@type': 'Service',
  name,
  description,
  url: abs(path),
  serviceType: name,
  areaServed: [{ '@type': 'City', name: site.city }, { '@type': 'Country', name: 'France' }],
  provider: { '@type': 'Person', '@id': personId, name: site.name, url: abs('/') },
});

export const breadcrumbSchema = (trail: { label: string; href: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.label, item: abs(item.href) })),
});

export const faqSchema = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') },
  })),
});

export const projectSchema = (p: { name: string; headline: string; description: string; path: string; image: string; tech: string[]; github?: string }) => ({
  '@type': 'CreativeWork',
  name: p.name,
  headline: p.headline,
  description: p.description,
  url: abs(p.path),
  image: abs(p.image),
  keywords: p.tech.join(', '),
  inLanguage: 'fr-FR',
  creator: { '@type': 'Person', '@id': personId, name: site.name, url: abs(routes.home) },
  ...(p.github ? { isBasedOn: p.github } : {}),
});

export const blogSchema = (name: string, description: string, path: string) => ({
  '@type': 'CollectionPage',
  name,
  description,
  url: abs(path),
  inLanguage: 'fr-FR',
});

export const articleSchema = (a: { title: string; description: string; path: string; published: Date; updated?: Date; image?: string; section?: string }) => ({
  '@type': 'BlogPosting',
  headline: a.title,
  description: a.description,
  url: abs(a.path),
  mainEntityOfPage: abs(a.path),
  datePublished: a.published.toISOString(),
  dateModified: (a.updated ?? a.published).toISOString(),
  image: abs(a.image ?? '/og.png'),
  inLanguage: 'fr-FR',
  author: { '@type': 'Person', '@id': personId, name: site.name, url: abs(routes.about) },
  ...(a.section ? { articleSection: a.section } : {}),
});
