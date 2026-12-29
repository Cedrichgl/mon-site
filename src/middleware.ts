import { defineMiddleware } from 'astro:middleware';

/**
 * Typographie française : espace insécable avant « : ; ? ! » et à l'intérieur
 * des guillemets, pour qu'un signe ne passe jamais seul à la ligne.
 * Seul le texte visible du <body> est modifié, jamais les attributs ni les scripts.
 */
const NBSP = '\u00a0';
const fix = (text: string) => text.replace(/ (?=[:;?!»](?:\s|$|[.,)]))/g, NBSP).replace(/« /g, `«${NBSP}`);

export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get('content-type')?.includes('text/html')) return response;
  const html = await response.text();
  const start = html.indexOf('<body');
  if (start < 0) return new Response(html, response);
  const body = html
    .slice(start)
    .split(/(<(script|style|pre|code)\b[\s\S]*?<\/\2>)/)
    // split() renvoie aussi le nom de la balise capturée : on l'écarte.
    .filter((_, i) => i % 3 !== 2)
    .map((part, i) => (i % 2 ? part : part.replace(/>([^<]+)(?=<)/g, (_m, text) => `>${fix(text)}`)))
    .join('');
  return new Response(html.slice(0, start) + body, response);
});
