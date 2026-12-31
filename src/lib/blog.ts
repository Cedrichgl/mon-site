import { getCollection, type CollectionEntry } from 'astro:content';

export type Article = CollectionEntry<'blog'>;
export type Thematique = CollectionEntry<'thematiques'>;

/** Articles publiés, du plus récent au plus ancien. */
export const getArticles = async (): Promise<Article[]> =>
  (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime() || a.id.localeCompare(b.id));

/** Thématiques qui contiennent au moins un article publié : aucune page vide n'est créée. */
export async function getThematiques(): Promise<Thematique[]> {
  const used = new Set((await getArticles()).map((a) => a.data.category));
  return (await getCollection('thematiques', ({ id }) => used.has(id))).sort((a, b) => a.data.order - b.data.order);
}

export const articlePath = (id: string) => `/blog/${id}/`;
export const thematiquePath = (id: string) => `/blog/categorie/${id}/`;
export const formatDate = (date: Date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const readingTime = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 220));
