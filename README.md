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

### Depuis le navigateur : `/admin/`

L'administration ([Sveltia CMS](https://sveltiacms.app/docs)) est servie par le site. Chaque enregistrement crée un commit sur `main`, puis Railway reconstruit le site en une à deux minutes. Il n'y a ni base de données ni mot de passe côté serveur.

Première connexion :

1. Sur GitHub : Settings, Developer settings, Personal access tokens, **Fine-grained tokens**, Generate new token.
2. Choisir une durée, puis **Only select repositories** : `mon-site`.
3. Permissions, Repository permissions : **Contents** sur **Read and write**. Rien d'autre.
4. Ouvrir `/admin/`, « Se connecter avec un jeton d'accès », coller le jeton.

Le jeton reste dans le navigateur. Ne pas l'utiliser sur un ordinateur partagé, et le révoquer sur GitHub en cas de doute.

| Rubrique | Contenu |
| --- | --- |
| Articles du blog | Créer, modifier, publier (désactiver « Brouillon ») |
| Thématiques du blog | Catégories ; une thématique s'affiche dès qu'elle contient un article publié |
| Projets | Études de cas |
| Textes des pages | Titres et descriptions Google, introductions, FAQ, parcours |
| Réglages | Coordonnées, LinkedIn, mentions légales |

Le blog et son lien de menu n'existent pas tant qu'aucun article n'est publié. Le dépôt étant public, un brouillon reste lisible sur GitHub.

### Depuis le code

- **Champs de l'administration** : `public/admin/config.yml`, à garder aligné sur `src/content.config.ts` et les fichiers de `src/data/`.
- **Corps des pages de service** : `src/pages/*.astro`.
- **Technologies** : `src/data/stack.ts`. **Prestations du formulaire** : `src/data/services.ts`.
- **Changer une URL** : ajouter l'ancienne dans `server/redirects.mjs`.
- **Mise à jour de l'administration** : ses scripts et polices sont copiés de `node_modules` vers `public/admin/cms/` (voir `astro.config.mjs`). Les versions sont fixées ; la construction s'arrête avec un message si une nouvelle version n'est plus compatible.

## Répartition des mots-clés

| Page | Intention |
| --- | --- |
| `/` | Le nom et la vue d'ensemble de l'offre |
| `/data-ia-engineer-freelance/` | Mission qui combine données et IA, méthode, coût |
| `/data-engineer-freelance-paris/` | Pipelines et entrepôts de données |
| `/freelance-ia-paris/` | Applications IA, IA privée |
| `/developpement-agents-ia/`, `/assistant-ia-rag/`, `/developpement-backend-python/` | Une prestation précise |

L'accueil et `/data-ia-engineer-freelance/` visent des requêtes proches. Surveillez dans Search Console laquelle ressort ; si elles se concurrencent, différenciez davantage leurs titres.
