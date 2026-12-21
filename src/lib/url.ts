/** Adresse publique du site, pour les liens envoyés hors du site (e-mails, WhatsApp, PDF). */
export const urlPublique = () => (process.env.MOSTYLE_URL_PUBLIQUE ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "")
