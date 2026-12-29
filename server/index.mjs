import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.mjs';
import { createSender } from './mailer.mjs';
import { DEFAULT_SITE_URL } from './site-url.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');

const env = process.env;
const dist = fileURLToPath(new URL('../dist', import.meta.url));
if (!existsSync(dist)) {
  console.error('Le dossier dist est absent : lancez « npm run build » avant « npm start ».');
  process.exit(1);
}

const send = createSender(env);
if (!send) console.warn('[contact] Envoi non configuré : le formulaire répondra « indisponible ». Voir .env.example.');

const port = Number(env.PORT || 3000);
const app = createApp({
  dist,
  send,
  addresses: { from: env.CONTACT_FROM, to: env.CONTACT_TO },
  trustProxy: Number(env.TRUST_PROXY || 0),
  // Railway place l'adresse du visiteur dans X-Real-IP et réécrit toute valeur envoyée par le client.
  clientIpHeader: env.CLIENT_IP_HEADER || (env.RAILWAY_ENVIRONMENT_NAME ? 'x-real-ip' : ''),
  siteUrl: env.PUBLIC_SITE_URL || DEFAULT_SITE_URL,
});
const server = app.listen(port, (error) => {
  if (error) {
    console.error(`Démarrage impossible : ${error.message}`);
    process.exit(1);
  }
  console.info(`Site disponible sur http://localhost:${port}`);
});
process.on('SIGTERM', () => server.close(() => process.exit(0)));
