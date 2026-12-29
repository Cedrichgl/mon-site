/**
 * Mesure d'audience, active uniquement si une solution est configurée (voir .env.example).
 * - Plausible : sans cookie, chargé directement.
 * - Google Analytics 4 : chargé seulement après un accord explicite.
 *
 * Événements : clic_cta, clic_demo, clic_video, clic_github, formulaire_envoye.
 */
type Props = Record<string, string>;
type W = Window & {
  dataLayer?: unknown[];
  plausible?: ((event: string, options?: { props: Props }) => void) & { q?: unknown[] };
};

const w = window as W;
const plausibleDomain = import.meta.env.PUBLIC_PLAUSIBLE_DOMAIN as string | undefined;
const gaId = import.meta.env.PUBLIC_GA4_ID as string | undefined;
const CONSENT_KEY = 'consentement-audience';
let gaReady = false;

function gtag(..._args: unknown[]) {
  // gtag.js attend l'objet « arguments » lui-même, pas un tableau.
  // eslint-disable-next-line prefer-rest-params
  (w.dataLayer ??= []).push(arguments);
}

function load(src: string, attributes: Props = {}) {
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value);
  document.head.append(script);
}

function startGa() {
  if (!gaId || gaReady) return;
  gaReady = true;
  gtag('js', new Date());
  gtag('config', gaId);
  load(`https://www.googletagmanager.com/gtag/js?id=${gaId}`);
}

export function track(event: string, props: Props = {}) {
  const data = { page: location.pathname, ...props };
  w.plausible?.(event, { props: data });
  if (gaReady) gtag('event', event, data);
}

if (plausibleDomain) {
  const queue = ((...args: unknown[]) => (queue.q ??= []).push(args)) as unknown as NonNullable<W['plausible']>;
  w.plausible ??= queue;
  load('https://plausible.io/js/script.js', { 'data-domain': plausibleDomain });
}

const read = () => { try { return localStorage.getItem(CONSENT_KEY); } catch { return null; } };
const write = (value: string) => { try { localStorage.setItem(CONSENT_KEY, value); } catch { /* stockage indisponible */ } };

const banner = document.querySelector<HTMLElement>('[data-consent]');
if (gaId && banner) {
  const choice = read();
  if (choice === 'oui') startGa();
  if (!choice) banner.hidden = false;

  banner.addEventListener('click', (event) => {
    const value = (event.target as HTMLElement).closest<HTMLElement>('[data-consent-choice]')?.dataset.consentChoice;
    if (!value) return;
    const wasActive = gaReady;
    write(value);
    banner.hidden = true;
    if (value === 'oui') startGa();
    else if (wasActive) {
      // Retrait du consentement : on efface les cookies de mesure puis on repart sans le script.
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (!name.startsWith('_ga')) continue;
        const root = location.hostname.split('.').slice(-2).join('.');
        for (const domain of ['', `;domain=.${root}`]) document.cookie = `${name}=;max-age=0;path=/${domain}`;
      }
      location.reload();
    }
  });
  document.querySelector('[data-consent-open]')?.addEventListener('click', () => { banner.hidden = false; });
}

document.addEventListener('click', (event) => {
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
  if (!link) return;
  const label = link.dataset.trackLabel ?? link.textContent?.trim().slice(0, 80) ?? '';
  if (link.dataset.track) track(`clic_${link.dataset.track}`, { libelle: label });
  else if (link.hostname === 'github.com') track('clic_github', { libelle: link.pathname });
});

document.addEventListener('contact:envoye', (event) => {
  track('formulaire_envoye', { prestation: (event as CustomEvent<string>).detail });
});
