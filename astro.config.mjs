import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const site = env.PUBLIC_SITE_URL || 'https://www.example.com';

if (!env.PUBLIC_SITE_URL) {
  console.warn(
    '\n[SEO] PUBLIC_SITE_URL n\'est pas défini : les URL canoniques et le sitemap utilisent https://www.example.com.' +
      '\n      Renseignez votre domaine dans .env avant la mise en ligne.\n',
  );
}

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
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
