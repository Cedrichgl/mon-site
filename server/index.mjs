import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { createApp } from './app.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');

const env = process.env;
const dist = fileURLToPath(new URL('../dist', import.meta.url));
if (!existsSync(dist)) {
  console.error('Le dossier dist est absent : lancez « npm run build » avant « npm start ».');
  process.exit(1);
}

let send = null;
if (env.SMTP_HOST && env.CONTACT_FROM && env.CONTACT_TO) {
  const port = Number(env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465, // la demande ne circule jamais en clair
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  send = (mail) => transport.sendMail(mail);
} else {
  console.warn('[contact] SMTP non configuré : le formulaire répondra « indisponible ». Voir .env.example.');
}

const port = Number(env.PORT || 3000);
const app = createApp({
  dist,
  send,
  addresses: { from: env.CONTACT_FROM, to: env.CONTACT_TO },
  trustProxy: Number(env.TRUST_PROXY || 0),
});
const server = app.listen(port, (error) => {
  if (error) {
    console.error(`Démarrage impossible : ${error.message}`);
    process.exit(1);
  }
  console.info(`Site disponible sur http://localhost:${port}`);
});
process.on('SIGTERM', () => server.close(() => process.exit(0)));
