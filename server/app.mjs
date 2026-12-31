import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import compression from 'compression';
import { buildMail, createLimiter, parseContact } from './contact.mjs';
import { redirects } from './redirects.mjs';

const CSP = [
  "default-src 'self'",
  "script-src 'self' https://plausible.io https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
  "connect-src 'self' https://plausible.io https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "font-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

/** /admin est une application qui dialogue avec GitHub depuis le navigateur : elle a sa propre politique. */
const ADMIN_CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://*.githubusercontent.com",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self' blob: data: https://api.github.com https://www.githubstatus.com https://*.githubusercontent.com",
  "worker-src 'self' blob:",
  "manifest-src 'self' blob:",
  "frame-src 'self' blob: https://www.youtube-nocookie.com",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

/**
 * @param {object} options
 * @param {string} options.dist        dossier généré par `npm run build`
 * @param {null | ((mail: object) => Promise<unknown>)} options.send  envoi d'email, null si non configuré
 * @param {{from?: string, to?: string}} options.addresses
 */
export function createApp({ dist, send, addresses = {}, trustProxy = 0, clientIpHeader = '', siteUrl = '', limiter = createLimiter() }) {
  const official = siteUrl ? new URL(siteUrl) : null;
  const alias = official && (official.hostname.startsWith('www.') ? official.hostname.slice(4) : `www.${official.hostname}`);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', trustProxy);
  app.use(compression());
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': CSP,
      'Strict-Transport-Security': 'max-age=31536000',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    });
    next();
  });

  app.use('/admin', (_req, res, next) => {
    res.set({ 'Content-Security-Policy': ADMIN_CSP, 'X-Robots-Tag': 'noindex' });
    next();
  });

  app.get('/healthz', (_req, res) => res.type('text').send('ok'));

  // Une seule adresse officielle : cedrichiheglo.com → www.cedrichiheglo.com.
  // L'adresse technique de l'hébergeur reste consultable, mais hors de Google.
  app.use((req, res, next) => {
    if (alias && req.hostname === alias) return res.redirect(301, official.origin + req.originalUrl);
    if (/\.up\.railway\.app$/.test(req.hostname ?? '')) res.set('X-Robots-Tag', 'noindex');
    next();
  });

  app.post('/api/contact', express.json({ limit: '32kb' }), express.urlencoded({ extended: false, limit: '32kb' }), async (req, res) => {
    const wantsJson = Boolean(req.is('json'));
    const fail = (status, message, errors) =>
      wantsJson ? res.status(status).json({ message, errors }) : res.status(status).type('html').send(errorPage(message, errors));

    // Un formulaire envoyé depuis un autre site est refusé.
    if (req.get('sec-fetch-site') === 'cross-site') return fail(403, 'Envoi refusé : utilisez le formulaire du site.');
    if (!limiter((clientIpHeader && req.get(clientIpHeader)) || req.ip)) return fail(429, 'Trop d’envois en peu de temps. Réessayez dans un quart d’heure.');

    const { spam, errors, data } = parseContact(req.body);
    const success = () => (wantsJson ? res.json({ ok: true }) : res.redirect(303, '/merci/'));
    // Un robot reçoit la même réponse qu'un envoi réussi, il n'apprend donc rien.
    if (spam) {
      console.info('[contact] envoi écarté par la protection anti-spam');
      return success();
    }
    if (errors) return fail(422, 'Certains champs sont à corriger.', errors);
    if (!send) {
      console.error('[contact] envoi impossible : configuration d’envoi incomplète (voir .env.example)');
      return fail(503, 'L’envoi est momentanément indisponible. Votre texte est conservé, réessayez plus tard.');
    }
    try {
      await send(buildMail(data, addresses));
      return success();
    } catch (error) {
      // Le contenu de la demande n'est jamais écrit dans les journaux.
      console.error('[contact] échec de l’envoi :', error?.code ?? error?.name ?? 'erreur inconnue');
      return fail(502, 'L’envoi a échoué. Votre texte est conservé, réessayez dans un instant.');
    }
  });

  app.get(/.*/, (req, res, next) => {
    const query = req.originalUrl.slice(req.path.length);
    const withSlash = req.path.endsWith('/') ? req.path : `${req.path}/`;
    const target = redirects[req.path] ?? redirects[withSlash];
    if (target) return res.redirect(301, target + query);
    // /page → /page/ en une seule redirection. Le chemin est vérifié avant toute lecture du disque.
    if (withSlash !== req.path && /^\/[a-z0-9/-]+$/.test(req.path) && !req.path.includes('//')) {
      const folder = join(dist, req.path);
      if (existsSync(folder) && statSync(folder).isDirectory()) return res.redirect(301, withSlash + query);
    }
    next();
  });

  app.use('/_astro', express.static(join(dist, '_astro'), { immutable: true, maxAge: '1y', redirect: false }));
  app.use(express.static(dist, { maxAge: 0, redirect: false }));
  app.use((_req, res) => res.status(404).sendFile(join(dist, '404.html')));
  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, _next) => {
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error('[serveur]', error);
    res.status(status).json({ message: status === 413 ? 'Votre message est trop long.' : 'La demande n’a pas pu être traitée.' });
  });
  return app;
}

/** Page d'erreur du formulaire sans JavaScript. Ne contient aucun texte saisi par le visiteur. */
function errorPage(message, errors = {}) {
  const items = Object.values(errors).map((text) => `<li>${text}</li>`).join('');
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Demande non envoyée</title><body style="font:1.1rem/1.6 system-ui;max-width:36rem;margin:4rem auto;padding:0 1.25rem;color:#1d2e45"><h1>Votre demande n’est pas partie</h1><p>${message}</p><ul>${items}</ul><p>Revenez à la page précédente : votre saisie y est conservée par le navigateur.</p></body></html>`;
}
