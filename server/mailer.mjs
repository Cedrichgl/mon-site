import nodemailer from 'nodemailer';

/**
 * Choisit le mode d'envoi : API HTTPS de Resend, sinon SMTP, sinon aucun (null).
 * Railway bloque le SMTP sortant hors offre Pro, d'où l'envoi par API.
 */
export function createSender(env, fetcher = fetch) {
  if (!env.CONTACT_FROM || !env.CONTACT_TO) return null;
  if (env.RESEND_API_KEY) return resendSender(env.RESEND_API_KEY, fetcher);
  if (!env.SMTP_HOST) return null;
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
  return (mail) => transport.sendMail(mail);
}

const resendSender = (key, fetcher) => async (mail) => {
  const response = await fetcher('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'contact-form/1.0' },
    // Adresse seule : un nom saisi par le visiteur pourrait rendre l'en-tête invalide. Il figure dans le message.
    body: JSON.stringify({ from: mail.from, to: [mail.to], reply_to: mail.replyTo.address, subject: mail.subject, text: mail.text }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw Object.assign(new Error('Envoi refusé par Resend'), { code: `RESEND_${response.status}` });
};
