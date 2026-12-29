/** Validation et envoi des demandes de contact. Sans dépendance au serveur HTTP, pour être testable. */
export const SERVICES = {
  'application-ia': 'Application IA sur mesure',
  'agent-ia': 'Agent IA et automatisation',
  'assistant-rag': 'Assistant documentaire (RAG)',
  'data-pipeline': 'Data Pipeline ou infrastructure Data',
  backend: 'Backend Python et API',
  autre: 'Je ne sais pas encore',
};
export const BUDGETS = {
  'moins-5k': 'Moins de 5 000 €',
  '5k-15k': 'De 5 000 à 15 000 €',
  '15k-40k': 'De 15 000 à 40 000 €',
  'plus-40k': 'Plus de 40 000 €',
};

const EMAIL = /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+\.[^\s@<>()",;:\\]{2,}$/;
const MIN_DURATION_MS = 3000;

/** Une ligne : sans caractère de contrôle, pour ne jamais injecter d'en-tête dans l'email. */
const line = (value, max) => (typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '');
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

export function parseContact(body) {
  const input = body && typeof body === 'object' ? body : {};
  // « duree » est vide quand JavaScript est désactivé : ce n'est pas un indice de spam.
  const duration = input.duree === '' || input.duree === undefined ? null : Number(input.duree);
  if (line(input.site_web, 200) || (duration !== null && !(duration >= MIN_DURATION_MS))) return { spam: true };

  const data = {
    nom: line(input.nom, 121),
    email: line(input.email, 201),
    entreprise: line(input.entreprise, 160),
    prestation: line(input.prestation, 40),
    budget: line(input.budget, 40),
    message: typeof input.message === 'string' ? input.message.trim() : '',
    page: line(input.page, 200),
  };
  const errors = {};
  if (data.nom.length < 2 || data.nom.length > 120) errors.nom = 'Indiquez votre nom et votre prénom.';
  if (data.email.length > 200 || !EMAIL.test(data.email)) errors.email = 'Indiquez une adresse email valide, par exemple nom@entreprise.fr.';
  if (!has(SERVICES, data.prestation)) errors.prestation = 'Choisissez une prestation, ou « Je ne sais pas encore ».';
  if (data.message.length < 20) errors.message = 'Décrivez votre projet en 20 caractères au moins.';
  if (data.message.length > 5000) errors.message = 'Votre message dépasse 5 000 caractères.';
  if (input.consentement !== 'oui') errors.consentement = 'Cochez cette case pour que je puisse traiter votre demande.';
  if (Object.keys(errors).length) return { errors };
  return { data };
}

export function buildMail(data, { from, to }) {
  return {
    from,
    to,
    replyTo: { name: data.nom, address: data.email },
    subject: `Demande de contact : ${SERVICES[data.prestation]} (${data.nom})`,
    text: [
      `Nom : ${data.nom}`,
      `Email : ${data.email}`,
      `Entreprise : ${data.entreprise || 'non précisée'}`,
      `Prestation : ${SERVICES[data.prestation]}`,
      `Budget : ${has(BUDGETS, data.budget) ? BUDGETS[data.budget] : 'à définir'}`,
      `Page : ${data.page || 'inconnue'}`,
      'Consentement au traitement des données : oui',
      '',
      data.message,
    ].join('\n'),
  };
}

/** Limite de débit en mémoire : `max` envois par adresse IP sur la période. */
export function createLimiter({ max = 5, windowMs = 15 * 60_000, now = Date.now } = {}) {
  const hits = new Map();
  return (key) => {
    const time = now();
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset <= time) hits.delete(k);
    const entry = hits.get(key);
    if (!entry || entry.reset <= time) {
      hits.set(key, { count: 1, reset: time + windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= max;
  };
}
