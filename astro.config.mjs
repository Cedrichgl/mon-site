import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';
import { DEFAULT_SITE_URL } from './server/site-url.mjs';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const site = env.PUBLIC_SITE_URL || DEFAULT_SITE_URL;

/** Copie l'interface d'administration dans public/admin, pour ne charger aucun script d'un autre site. */
const admin = {
  name: 'admin',
  hooks: {
    'astro:config:setup': async () => {
      const from = 'node_modules/@sveltia/cms';
      const to = 'public/admin/cms';
      await rm(to, { recursive: true, force: true });
      await cp(`${from}/dist/chunks`, `${to}/chunks`, { recursive: true, filter: (file) => !file.endsWith('.map') });
      await cp(`${from}/locales/fr.json`, `${to}/locales/fr.json`);
      // Bibliothèques chargées à la demande : adresses des pages, collage depuis Word, photos, dates en français.
      await cp('node_modules/@sindresorhus/transliterate', `${to}/lib/@sindresorhus/transliterate`, { recursive: true, filter: (file) => !/\.(md|ts|json)$/.test(file) });
      await cp('node_modules/turndown/lib/turndown.browser.es.js', `${to}/lib/turndown/lib/turndown.browser.es.js`);
      await cp('node_modules/exifr/dist/lite.esm.mjs', `${to}/lib/exifr/dist/lite.esm.mjs`);
      const french = await readFile('node_modules/dayjs/esm/locale/fr.js', 'utf8');
      await mkdir(`${to}/lib/dayjs/esm/locale`, { recursive: true });
      await writeFile(`${to}/lib/dayjs/esm/locale/fr.js`, french.replace(/^import dayjs.*$/m, '').replace(/^dayjs\.locale\(.*$/m, ''));
      let script = await readFile(`${from}/dist/sveltia-cms.js`, 'utf8');
      const local = (search, value) => {
        if (script.search(search) < 0) throw new Error(`Administration : ${search} introuvable, adapter astro.config.mjs à cette version de Sveltia CMS.`);
        script = script.replace(search, value);
      };
      const fonts = [
        [/https:\/\/cdn\.jsdelivr\.net\/fontsource\/fonts\/material-symbols-outlined:vf@[\d.]+\/latin-wght-normal\.woff2/, '@fontsource-variable/material-symbols-outlined', 'material-symbols-outlined-latin-wght-normal.woff2'],
        [/https:\/\/cdn\.jsdelivr\.net\/fontsource\/fonts\/source-sans-3:vf@[\d.]+\/latin-wght-normal\.woff2/, '@fontsource-variable/source-sans-3', 'source-sans-3-latin-wght-normal.woff2'],
        [/https:\/\/cdn\.jsdelivr\.net\/fontsource\/fonts\/source-sans-3:vf@[\d.]+\/latin-wght-italic\.woff2/, '@fontsource-variable/source-sans-3', 'source-sans-3-latin-wght-italic.woff2'],
        [/https:\/\/cdn\.jsdelivr\.net\/fontsource\/fonts\/noto-sans-mono@[\d.]+\/latin-400-normal\.woff2/, '@fontsource/noto-sans-mono', 'noto-sans-mono-latin-400-normal.woff2'],
      ];
      for (const [url, name, file] of fonts) {
        await cp(`node_modules/${name}/files/${file}`, `${to}/fonts/${file}`);
        local(url, `/admin/cms/fonts/${file}`);
      }
      local(/https:\/\/unpkg\.com\/@sveltia\/cms@[\d.]+\/locales/, '/admin/cms/locales');
      local(/`https:\/\/unpkg\.com\/\$\{e\}`,(n=[^;]+);return n\?`\$\{t\}@\$\{n\}`:t/, '`/admin/cms/lib/${e}`;return t');
      await writeFile(`${to}/sveltia-cms.js`, script);
    },
  },
};

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    admin,
    // Les pages en noindex ne doivent pas figurer dans le sitemap.
    sitemap({ filter: (page) => !/\/(merci|mentions-legales|politique-de-confidentialite)\/$/.test(page) }),
  ],
  vite: {
    // Scripts toujours externes : la politique CSP du serveur interdit les scripts en ligne.
    build: { assetsInlineLimit: 0 },
    // En développement, le formulaire est transmis au serveur Node (npm start).
    server: { proxy: { '/api': 'http://localhost:3000' } },
  },
});
