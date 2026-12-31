import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { prestationKeys } from './data/prestations';

export const categories = {
  ia: 'Intelligence artificielle',
  data: 'Data Engineering',
  backend: 'Backend Engineering',
  automatisation: 'Automatisation',
} as const;

/** Un champ laissé vide dans /admin arrive sous forme de texte vide ou de null. */
const vide = <T extends z.ZodType>(schema: T) => z.preprocess((value) => (value === '' || value === null ? undefined : value), schema.optional());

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
      demo: vide(z.url()),
      demoNote: vide(z.string()),
      video: vide(z.url()),
      github: vide(z.url()),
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

/** Thématiques du blog. Leur page n'existe que si elles contiennent un article publié. */
const thematiques = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/categories' }),
  schema: z.object({
    name: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    intro: z.string(),
    order: z.number().default(99),
  }),
});

/** Articles du blog : le nom du fichier est l'URL. */
const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      seoTitle: vide(z.string()),
      description: z.string(),
      category: z.string(),
      publishedAt: z.coerce.date(),
      updatedAt: vide(z.coerce.date()),
      /** Un brouillon n'est jamais mis en ligne. */
      draft: z.boolean().default(true),
      cover: vide(image()),
      coverAlt: vide(z.string()),
      /** Prestation mise en avant à la fin de l'article, clé de src/data/prestations.ts. */
      service: vide(z.enum(prestationKeys)),
    }),
});

export const collections = { projets, thematiques, blog };
