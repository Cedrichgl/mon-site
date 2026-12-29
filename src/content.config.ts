import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const categories = {
  ia: 'Intelligence artificielle',
  data: 'Data Engineering',
  backend: 'Backend Engineering',
  automatisation: 'Automatisation',
} as const;

const projets = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projets' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      /** H1 de l'étude de cas. */
      headline: z.string(),
      seoTitle: z.string(),
      seoDescription: z.string(),
      order: z.number(),
      /** La première catégorie est la catégorie principale. */
      categories: z.array(z.enum(['ia', 'data', 'backend', 'automatisation'])).min(1),
      problem: z.string(),
      summary: z.string(),
      features: z.array(z.string()),
      tech: z.array(z.string()),
      cover: image(),
      coverAlt: z.string(),
      gallery: z.array(z.object({ src: image(), alt: z.string(), caption: z.string() })).default([]),
      demo: z.url().optional(),
      demoNote: z.string().optional(),
      video: z.url().optional(),
      github: z.url().optional(),
      /** Schéma d'architecture affiché dans la section 6. */
      flow: z.array(z.object({ title: z.string(), detail: z.string() })),
      architecture: z.string(),
      /** Uniquement ce qui est vérifiable dans le code ou dans l'application. */
      validated: z.array(z.string()),
      lessons: z.array(z.object({ title: z.string(), text: z.string() })),
      service: z.object({ href: z.string(), label: z.string(), value: z.string() }),
      related: z.array(z.string()).default([]),
    }),
});

/** Rubrique Ressources : aucune page n'est générée tant qu'aucun article n'est publié. */
const ressources = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/ressources' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    /** Page de prestation vers laquelle l'article renvoie. */
    service: z.object({ href: z.string(), label: z.string() }).optional(),
  }),
});

export const collections = { projets, ressources };
