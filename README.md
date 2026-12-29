# Site de Cédric HIHEGLO, Data & IA Engineer freelance

Site statique [Astro](https://astro.build), servi par un petit serveur Node qui gère le formulaire de contact, les redirections 301, la page 404 et les en-têtes de sécurité.

## Démarrer

Node 22.12 ou plus récent.

```bash
npm ci
cp .env.example .env
npm run dev
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Développement, sur `localhost:4321` (l'envoi du formulaire n'y fonctionne pas) |
| `npm run build` puis `npm start` | Version de production, sur `localhost:3000` |
| `npm run check` | Vérification des types |
| `npm test` | Tests du serveur et du formulaire |
| `npm run verify` | Contrôle SEO de `dist/` : titres, H1, liens, ancres, images, données structurées, sitemap |

L'intégration continue (`.github/workflows/ci.yml`) lance ces contrôles à chaque push.

## À compléter avant la mise en ligne

Les informations manquantes s'affichent sur un fond jaune, `[À compléter : …]`, dans les mentions légales et la politique de confidentialité.

1. `src/config/site.ts` : `linkedin`, `email` et le bloc `legal` (statut, SIRET, adresse, TVA, hébergeur, prestataire d'emails).
2. L'envoi des emails : `CONTACT_FROM`, `CONTACT_TO` et `RESEND_API_KEY` (ou `SMTP_*`). Sans cela, le formulaire répond qu'il est indisponible.
3. Relire la durée de conservation (3 ans) dans `politique-de-confidentialite.astro`.

## Variables d'environnement

Elles sont décrites dans `.env.example`. Les variables `PUBLIC_*` sont lues **pendant le build** : reconstruisez le site après une modification. Les autres sont lues au démarrage.

## Déployer sur Railway

L'adresse officielle est `https://www.cedrichiheglo.com` (définie dans `server/site-url.mjs`).

1. Railway : **New Project**, **Deploy from GitHub repo**, `mon-site`. Le `Dockerfile` est détecté.
2. **Variables** : `CONTACT_FROM`, `CONTACT_TO`, `RESEND_API_KEY`. Railway fournit `PORT`.
3. **Settings** : healthcheck path `/healthz`, région européenne si elle est proposée.
4. **Settings > Networking** : générez un domaine Railway pour un premier contrôle, puis ajoutez le domaine personnalisé `www.cedrichiheglo.com`.
5. IONOS, DNS du domaine : créez le CNAME `www` **et** l'enregistrement TXT de vérification donnés par Railway. Sans le TXT, le domaine répond 404. Ne touchez pas aux enregistrements MX.
6. IONOS : redirigez `cedrichiheglo.com` vers `https://www.cedrichiheglo.com` en 301. La racine ne peut pas recevoir de CNAME chez IONOS. Autre solution : confier les DNS à Cloudflare, puis ajouter aussi la racine dans Railway ; le serveur fera la redirection.

Le SMTP sortant est bloqué par Railway hors offre Pro : utilisez l'API Resend, après y avoir vérifié le domaine expéditeur.

Ailleurs : `docker build -t mon-site .` puis `docker run -p 3000:3000 --env-file .env mon-site`, avec le HTTPS géré par votre proxy et `TRUST_PROXY` égal au nombre exact de proxys. Un hébergement purement statique ne ferait fonctionner ni le formulaire ni les 301.

Après la mise en ligne : ajoutez la propriété dans Google Search Console (`PUBLIC_GSC_VERIFICATION` pour la balise), puis soumettez `/sitemap-index.xml`.

## Mesure d'audience

Aucune par défaut. Renseignez l'une des deux :

- `PUBLIC_PLAUSIBLE_DOMAIN` : sans cookie, sans bandeau ;
- `PUBLIC_GA4_ID` : le bandeau s'affiche et rien n'est chargé avant l'accord.

Les clics sur les CTA, les démos et GitHub ainsi que les envois du formulaire sont suivis (`src/scripts/analytics.ts`).

## Modifier le contenu

- **Titres SEO et descriptions** : `src/config/seo.ts`.
- **Menu, identité, liens de démo** : `src/config/site.ts`.
- **Ajouter un projet** : copier un fichier de `src/content/projets/` et ses images dans `src/assets/projets/`. La page, la carte et le sitemap suivent.
- **Publier un article** : copier `src/content/ressources/_modele.md` sans le `_` et passer `draft` à `false`. La rubrique `/ressources/` n'existe pas tant qu'aucun article n'est publié ; pensez ensuite à l'ajouter au menu.
- **Changer une URL** : ajouter l'ancienne dans `server/redirects.mjs`.

## Répartition des mots-clés

| Page | Intention |
| --- | --- |
| `/` | Le nom et la vue d'ensemble de l'offre |
| `/data-ia-engineer-freelance/` | Mission qui combine données et IA, méthode, coût |
| `/data-engineer-freelance-paris/` | Pipelines et entrepôts de données |
| `/freelance-ia-paris/` | Applications IA, IA privée |
| `/developpement-agents-ia/`, `/assistant-ia-rag/`, `/developpement-backend-python/` | Une prestation précise |

L'accueil et `/data-ia-engineer-freelance/` visent des requêtes proches. Surveillez dans Search Console laquelle ressort ; si elles se concurrencent, différenciez davantage leurs titres.
