import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createApp } from '../server/app.mjs';
import { createSender } from '../server/mailer.mjs';
import { BUDGETS, SERVICES, createLimiter, parseContact } from '../server/contact.mjs';

const valid = {
  nom: 'Camille Exemple', email: 'camille@example.com', entreprise: 'Démo', prestation: 'assistant-rag', budget: '5k-15k',
  message: 'Nous voulons interroger nos contrats plus facilement.', consentement: 'oui', site_web: '', duree: '9000', page: '/',
};
let server, base, dist, sent, behaviour;

before(async () => {
  dist = mkdtempSync(join(tmpdir(), 'site-'));
  mkdirSync(join(dist, 'projets'));
  mkdirSync(join(dist, 'admin'));
  writeFileSync(join(dist, 'admin', 'index.html'), 'admin');
  writeFileSync(join(dist, 'index.html'), 'accueil');
  writeFileSync(join(dist, 'projets', 'index.html'), 'projets');
  writeFileSync(join(dist, '404.html'), 'introuvable');
  const app = createApp({ dist, send: (mail) => behaviour(mail), addresses: { from: 'a@example.com', to: 'b@example.com' }, limiter: () => true });
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://localhost:${server.address().port}`;
});
beforeEach(() => { sent = []; behaviour = async (mail) => { sent.push(mail); }; });
after(() => { server.close(); rmSync(dist, { recursive: true }); });

const post = (body, headers = {}) =>
  fetch(`${base}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('une demande valide est transmise, avec réponse au visiteur', async () => {
  const res = await post(valid);
  assert.equal(res.status, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].replyTo.address, 'camille@example.com');
  assert.match(sent[0].text, /interroger nos contrats/);
});

test('les champs obligatoires sont signalés un par un', async () => {
  const res = await post({ duree: '9000' });
  assert.equal(res.status, 422);
  assert.deepEqual(Object.keys((await res.json()).errors).sort(), ['consentement', 'email', 'message', 'nom', 'prestation']);
  assert.equal(sent.length, 0);
});

test('le champ piège et les envois trop rapides sont écartés sans le dire', async () => {
  for (const extra of [{ site_web: 'http://spam' }, { duree: '200' }, { duree: 'x' }]) {
    const res = await post({ ...valid, ...extra });
    assert.equal(res.status, 200);
  }
  assert.equal(sent.length, 0);
});

test('aucun saut de ligne ne passe dans le sujet', () => {
  const { data } = parseContact({ ...valid, nom: 'Camille\r\nBcc: x@example.com' });
  assert.doesNotMatch(data.nom, /[\r\n]/);
});

test('une valeur héritée d’Object n’est pas une prestation', () => {
  assert.ok(parseContact({ ...valid, prestation: 'constructor' }).errors.prestation);
});

test('sans JavaScript, le formulaire redirige vers la confirmation', async () => {
  const res = await fetch(`${base}/api/contact`, { method: 'POST', redirect: 'manual', body: new URLSearchParams({ ...valid, duree: '' }) });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/merci/');
  assert.equal(sent.length, 1);
});

test('une panne SMTP est signalée au visiteur', async () => {
  behaviour = async () => { throw new Error('panne'); };
  assert.equal((await post(valid)).status, 502);
});

test('un envoi depuis un autre site est refusé', async () => {
  // fetch réserve l'en-tête sec-fetch-site au navigateur : on passe par le module http.
  const { request } = await import('node:http');
  const status = await new Promise((resolve) => {
    const req = request(`${base}/api/contact`, { method: 'POST', headers: { 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' } }, (res) => { res.resume(); resolve(res.statusCode); });
    req.end(JSON.stringify(valid));
  });
  assert.equal(status, 403);
  assert.equal(sent.length, 0);
});

test('la limite de débit bloque puis se réinitialise', () => {
  let time = 0;
  const allow = createLimiter({ max: 2, windowMs: 100, now: () => time });
  assert.deepEqual([allow('ip'), allow('ip'), allow('ip'), allow('autre')], [true, true, false, true]);
  time = 101;
  assert.equal(allow('ip'), true);
});

test('redirections 301, barre finale et 404', async () => {
  const get = (path) => fetch(base + path, { redirect: 'manual' });
  let res = await get('/portfolio?x=1');
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), '/projets/?x=1');
  res = await get('/projets?a=b');
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), '/projets/?a=b');
  assert.equal((await get('/projets/')).status, 200);
  res = await get('/inconnue/');
  assert.equal(res.status, 404);
  assert.equal(await res.text(), 'introuvable');
  assert.equal((await get('//example.com/projets')).status, 404);
  assert.equal((await get('/')).headers.get('x-content-type-options'), 'nosniff');
});

test('le formulaire et le serveur proposent les mêmes choix', () => {
  const source = readFileSync(new URL('../src/data/services.ts', import.meta.url), 'utf8');
  for (const [value, label] of Object.entries({ ...SERVICES, ...BUDGETS })) assert.ok(source.includes(`value: '${value}', label: '${label}'`), value);
});

/** fetch interdit de choisir l'en-tête Host : on passe par le module http. */
async function visit(options, path, headers, method = 'GET', body) {
  const { request } = await import('node:http');
  const app = createApp({ dist, send: async () => {}, addresses: {}, siteUrl: 'https://www.exemple.fr', ...options });
  const local = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
  try {
    return await new Promise((resolve, reject) => {
      const req = request({ port: local.address().port, path, method, headers }, (res) => { res.resume(); resolve(res); });
      req.on('error', reject);
      req.end(body);
    });
  } finally { local.close(); }
}

test('la racine du domaine renvoie vers www, sans toucher aux autres adresses', async () => {
  const res = await visit({}, '/projets/?a=b', { host: 'exemple.fr' });
  assert.equal(res.statusCode, 301);
  assert.equal(res.headers.location, 'https://www.exemple.fr/projets/?a=b');
  assert.equal((await visit({}, '/', { host: 'www.exemple.fr' })).statusCode, 200);
  assert.equal((await visit({}, '/healthz', { host: 'exemple.fr' })).statusCode, 200);
  assert.equal((await visit({}, '/', { host: 'www.exemple.fr' })).headers['x-robots-tag'], undefined);
  const technical = await visit({}, '/', { host: 'mon-site.up.railway.app' });
  assert.equal(technical.statusCode, 200);
  assert.equal(technical.headers['x-robots-tag'], 'noindex');
});

test('la limite de débit suit l’adresse du visiteur, pas celle du proxy', async () => {
  const keys = [];
  const limiter = (key) => { keys.push(key); return true; };
  const headers = { 'content-type': 'application/json', 'x-real-ip': '203.0.113.7' };
  await visit({ limiter, clientIpHeader: 'x-real-ip' }, '/api/contact', headers, 'POST', JSON.stringify(valid));
  await visit({ limiter }, '/api/contact', headers, 'POST', JSON.stringify(valid));
  assert.equal(keys[0], '203.0.113.7');
  assert.notEqual(keys[1], '203.0.113.7');
});

test('Resend reçoit la demande, et un refus remonte en erreur', async () => {
  const env = { CONTACT_FROM: 'a@example.com', CONTACT_TO: 'b@example.com', RESEND_API_KEY: 'cle' };
  let call;
  const mail = { from: 'a@example.com', to: 'b@example.com', replyTo: { name: 'X', address: 'x@example.com' }, subject: 's', text: 't' };
  await createSender(env, async (url, init) => { call = { url, init }; return new Response('{}'); })(mail);
  assert.equal(call.url, 'https://api.resend.com/emails');
  assert.equal(call.init.headers.Authorization, 'Bearer cle');
  assert.deepEqual(JSON.parse(call.init.body), { from: 'a@example.com', to: ['b@example.com'], reply_to: 'x@example.com', subject: 's', text: 't' });
  await assert.rejects(createSender(env, async () => new Response('', { status: 403 }))(mail), { code: 'RESEND_403' });
  assert.equal(createSender({ ...env, CONTACT_TO: '' }), null);
  assert.equal(createSender({ ...env, RESEND_API_KEY: '' }), null);
});

test('l’administration peut joindre GitHub, les autres pages non', async () => {
  const admin = await fetch(`${base}/admin/`);
  assert.equal(admin.status, 200);
  assert.match(admin.headers.get('content-security-policy'), /connect-src[^;]*https:\/\/api\.github\.com/);
  assert.match(admin.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(admin.headers.get('x-robots-tag'), 'noindex');
  assert.doesNotMatch((await fetch(`${base}/`)).headers.get('content-security-policy'), /github/);
});
