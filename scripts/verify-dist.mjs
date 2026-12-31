/** Contrôle SEO et accessibilité du site généré. Échoue si une règle n'est pas respectée. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const files = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html') && !f.startsWith('admin'));
const errors = [];
const seen = { title: new Map(), description: new Map(), h1: new Map() };
const pages = new Map();
const decode = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const strip = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}(?:="([^"]*)")?(?=[\\s>/])`)); return m ? decode(m[1] ?? '') : null; };

for (const file of files) {
  const html = readFileSync(join(dist, file), 'utf8');
  const url = '/' + relative('.', file).replace(/index\.html$/, '');
  pages.set(url, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))) });
}

const inbound = new Map([...pages.keys()].map((k) => [k, 0]));
for (const [url, { html, ids }] of pages) {
  const fail = (message) => errors.push(`${url} : ${message}`);
  const title = strip(html.match(/<title>(.*?)<\/title>/s)?.[1] ?? '');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const h1 = [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)].map((m) => strip(m[1]));

  if (h1.length !== 1) fail(`${h1.length} H1 au lieu d'un seul`);
  for (const [kind, value] of Object.entries({ title, description, h1: h1[0] })) {
    if (!value) fail(`${kind} manquant`);
    else if (seen[kind].has(value)) fail(`${kind} identique à ${seen[kind].get(value)}`);
    else seen[kind].set(value, url);
  }
  if (!noindex) {
    if (title.length > 70) fail(`title de ${title.length} caractères`);
    if (description.length < 110 || description.length > 165) fail(`description de ${description.length} caractères`);
    if (!html.includes('rel="canonical"')) fail('canonical manquant');
  }

  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const mainLevels = [...main.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  mainLevels.forEach((level, i) => { if (i && level - mainLevels[i - 1] > 1) fail(`saut de H${mainLevels[i - 1]} à H${level}`); });
  if (!levels.length) fail('aucun titre');

  for (const [tag] of html.matchAll(/<img[^>]*>/g)) {
    if (!attr(tag, 'alt')) fail(`image sans texte alternatif : ${attr(tag, 'src')}`);
    if (!attr(tag, 'width') || !attr(tag, 'height')) fail(`image sans dimensions : ${attr(tag, 'src')}`);
  }
  const all = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(all).size !== all.length) fail(`identifiants en double : ${all.filter((id, i) => all.indexOf(id) !== i)}`);

  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { JSON.parse(json); } catch { fail('données structurées illisibles'); }
  }
  for (const [tag] of html.matchAll(/<a\s[^>]*>/g)) {
    const href = attr(tag, 'href');
    if (!href) { fail('lien sans adresse'); continue; }
    if (/^(https?:|mailto:)/.test(href)) continue;
    const [path, hash] = href.split('#');
    const target = path || url;
    if (!pages.has(target)) { if (!existsSync(join(dist, target))) fail(`lien cassé : ${href}`); continue; }
    if (hash && !pages.get(target).ids.has(decodeURIComponent(hash))) fail(`ancre inexistante : ${href}`);
    if (target !== url) inbound.set(target, inbound.get(target) + 1);
  }
  void ids;
}
for (const [url, count] of inbound) if (!count && !['/404.html', '/merci/'].includes(url)) errors.push(`${url} : page orpheline`);

const sitemap = readFileSync(join(dist, 'sitemap-0.xml'), 'utf8');
for (const [url, { html }] of pages) {
  const listed = sitemap.includes(`${url}</loc>`) && [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].some((m) => new URL(m[1]).pathname === url);
  const noindex = html.includes('content="noindex');
  if (listed === noindex) errors.push(`${url} : ${noindex ? 'noindex mais présent dans' : 'absent de'} le sitemap`);
}

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problème(s).`); process.exit(1); }
console.log(`${pages.size} pages contrôlées : titres, descriptions, H1, hiérarchie, images, liens, ancres, données structurées et sitemap.`);
