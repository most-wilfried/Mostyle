import "server-only"

import nodemailer, { type Transporter } from "nodemailer"
import { sendNotification, setVapidDetails, WebPushError } from "web-push"

import { prisma } from "@/lib/prisma"

/*
 * Notifications sortantes : WhatsApp (canal principal au Cameroun) et e-mail (secours).
 *
 * WhatsApp : API officielle WhatsApp Business Platform (Cloud API de Meta), depuis le numéro
 * de Mostyle. Un message envoyé à l'initiative de Mostyle doit utiliser un modèle approuvé
 * par Meta (voir docs/notifications.md). Aucune bibliothèque non officielle : elles enfreignent
 * les conditions de WhatsApp et font bannir le numéro.
 *
 * Notifications du navigateur (Web Push) : gratuites, sur chaque appareil où la personne
 * les a activées. Canal principal tant que WhatsApp n'est pas activé (payant).
 *
 * Sans clés dans .env.local, rien ne part : la notification est enregistrée « simulée ».
 * Le message ne contient jamais le numéro ni les données du client, seulement un lien.
 */

export type ModeleNotification = "nouvelle_demande" | "rdv_propose" | "rdv_confirme" | "nouveau_message" | "dossier_envoye" | "dossier_message" | "dossier_decision"

type Destinataire = { id: string; prenom: string; email: string; telephone: string | null }

const TEXTES: Record<ModeleNotification, { sujet: string; court: string; texte: (prenom: string, lien: string) => string }> = {
  nouvelle_demande: {
    sujet: "Nouvelle demande sur Mostyle",
    court: "Un(e) client(e) vous fait une demande. Touchez pour la voir.",
    texte: (p, l) => `Bonjour ${p}, vous avez reçu une nouvelle demande sur Mostyle. Voir la demande : ${l}`,
  },
  rdv_propose: {
    sujet: "Un rendez-vous vous est proposé sur Mostyle",
    court: "Touchez pour le voir et le confirmer.",
    texte: (p, l) => `Bonjour ${p}, un rendez-vous vous est proposé sur Mostyle. Consultez votre messagerie pour le confirmer : ${l}`,
  },
  rdv_confirme: {
    sujet: "Votre rendez-vous Mostyle est confirmé",
    court: "Touchez pour voir les détails.",
    texte: (p, l) => `Bonjour ${p}, votre rendez-vous a été confirmé sur Mostyle. Détails dans votre messagerie : ${l}`,
  },
  dossier_envoye: {
    sujet: "Nouveau dossier de vérification sur Mostyle",
    court: "Un(e) professionnel(le) a envoyé son dossier. Touchez pour le voir.",
    texte: (p, l) => `Bonjour ${p}, un dossier de vérification attend l'équipe sur Mostyle : ${l}`,
  },
  dossier_message: {
    sujet: "Votre dossier Mostyle : nouveau message",
    court: "Un message à propos du dossier de vérification. Touchez pour le lire.",
    texte: (p, l) => `Bonjour ${p}, vous avez un nouveau message à propos du dossier de vérification sur Mostyle : ${l}`,
  },
  dossier_decision: {
    sujet: "Votre dossier Mostyle a été examiné",
    court: "L'équipe a examiné votre dossier. Touchez pour voir la réponse.",
    texte: (p, l) => `Bonjour ${p}, l'équipe Mostyle a examiné votre dossier de vérification. Voir la réponse : ${l}`,
  },
  nouveau_message: {
    sujet: "Nouveau message sur Mostyle",
    court: "Touchez pour lire le message.",
    texte: (p, l) => `Bonjour ${p}, vous avez un nouveau message sur Mostyle. Consultez votre messagerie : ${l}`,
  },
}

/** Pas plus d'une notification du même modèle au même compte dans cet intervalle (anti-spam, coût). */
const INTERVALLE_MINIMUM_MS: Record<ModeleNotification, number> = {
  nouvelle_demande: 0,
  rdv_propose: 0,
  rdv_confirme: 0,
  nouveau_message: 30 * 60 * 1000,
  dossier_envoye: 0,
  dossier_message: 10 * 60 * 1000,
  dossier_decision: 0,
}

export const urlPublique = () => (process.env.MOSTYLE_URL_PUBLIQUE ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "")

const masquerTelephone = (t: string) => t.replace(/^(\+\d{4})\d+(\d{3})$/, "$1•••••$2")
const masquerEmail = (e: string) => e.replace(/^(.)[^@]*(@.*)$/, "$1•••$2")

/* ------------------------------------------------------------------ WhatsApp */

async function envoyerWhatsApp(telephone: string, modele: ModeleNotification, prenom: string, lien: string) {
  const jeton = process.env.WHATSAPP_JETON
  const idNumero = process.env.WHATSAPP_ID_NUMERO
  if (!jeton || !idNumero) return { statut: "simule" as const }
  const version = process.env.WHATSAPP_VERSION_API ?? "v23.0"
  // Le nom du modèle approuvé chez Meta peut différer : WHATSAPP_MODELE_<MODELE> (sinon le même nom).
  const nomModele = process.env[`WHATSAPP_MODELE_${modele.toUpperCase()}`] ?? modele
  const reponse = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(idNumero)}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: telephone.replace(/\D/g, ""),
      type: "template",
      template: {
        name: nomModele,
        language: { code: process.env.WHATSAPP_LANGUE ?? "fr" },
        components: [{ type: "body", parameters: [{ type: "text", text: prenom }, { type: "text", text: lien }] }],
      },
    }),
    signal: AbortSignal.timeout(10_000),
  })
  const corps = (await reponse.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } }
  if (!reponse.ok) return { statut: "echec" as const, erreur: corps.error?.message?.slice(0, 300) ?? `HTTP ${reponse.status}` }
  return { statut: "envoye" as const, reference: corps.messages?.[0]?.id }
}

/* ------------------------------------------------- Notifications du navigateur */

let vapidPret = false
async function envoyerPush(userId: string, modele: ModeleNotification, chemin: string) {
  const publique = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privee = process.env.VAPID_PRIVATE_KEY
  if (!publique || !privee) return []
  if (!vapidPret) {
    setVapidDetails(`mailto:${process.env.MOSTYLE_EMAIL_CONTACT ?? "contact@mostyle.invalid"}`, publique, privee)
    vapidPret = true
  }
  const abonnements = await prisma.abonnementPush.findMany({ where: { userId } })
  const charge = JSON.stringify({ titre: TEXTES[modele].sujet, texte: TEXTES[modele].court, url: chemin, tag: chemin })
  return Promise.all(
    abonnements.map(async (a) => {
      const destination = a.appareil ?? "appareil"
      try {
        await sendNotification({ endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } }, charge, { TTL: 60 * 60 * 24, timeout: 10_000 })
        return { canal: "push", destination, statut: "envoye" }
      } catch (e) {
        // Abonnement expiré ou retiré par l'appareil : on l'oublie.
        if (e instanceof WebPushError && (e.statusCode === 404 || e.statusCode === 410)) await prisma.abonnementPush.delete({ where: { id: a.id } }).catch(() => {})
        return { canal: "push", destination, statut: "echec", erreur: String(e).slice(0, 300) }
      }
    }),
  )
}

/* -------------------------------------------------------------------- E-mail */

let transport: Transporter | null = null
function transporteur() {
  if (!process.env.SMTP_HOTE || !process.env.SMTP_UTILISATEUR || !process.env.SMTP_MOT_DE_PASSE) return null
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOTE,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: { user: process.env.SMTP_UTILISATEUR, pass: process.env.SMTP_MOT_DE_PASSE },
  })
  return transport
}

async function envoyerEmail(email: string, modele: ModeleNotification, prenom: string, lien: string) {
  const t = transporteur()
  if (!t) return { statut: "simule" as const }
  const { sujet, texte } = TEXTES[modele]
  const info = await t.sendMail({
    from: process.env.SMTP_EXPEDITEUR ?? `Mostyle <${process.env.SMTP_UTILISATEUR}>`,
    to: email,
    subject: sujet,
    text: texte(prenom, lien),
    html: `<p>${texte(prenom, `<a href="${lien}">${lien}</a>`)}</p><p style="color:#536477;font-size:13px">Mostyle — ce message est automatique.</p>`,
  })
  return { statut: "envoye" as const, reference: info.messageId }
}

/* ---------------------------------------------------------------- Point d'entrée */

/**
 * Prévient une personne par WhatsApp (sur le numéro donné à l'inscription) et par e-mail.
 * N'interrompt jamais l'action en cours : une erreur d'envoi est seulement enregistrée.
 */
export async function notifier(destinataire: Destinataire, modele: ModeleNotification, chemin: string) {
  const lien = `${urlPublique()}${chemin}`
  const intervalle = INTERVALLE_MINIMUM_MS[modele]
  if (intervalle) {
    const recent = await prisma.notification.findFirst({
      where: { userId: destinataire.id, modele, creeLe: { gte: new Date(Date.now() - intervalle) }, statut: { in: ["envoye", "simule"] } },
    })
    if (recent) return
  }

  const traces: { canal: string; destination: string; statut: string; erreur?: string; reference?: string }[] = []
  try {
    traces.push(...(await envoyerPush(destinataire.id, modele, chemin)))
  } catch (e) {
    traces.push({ canal: "push", destination: "—", statut: "echec", erreur: String(e).slice(0, 300) })
  }
  if (destinataire.telephone) {
    try {
      const r = await envoyerWhatsApp(destinataire.telephone, modele, destinataire.prenom, lien)
      traces.push({ canal: "whatsapp", destination: masquerTelephone(destinataire.telephone), ...r })
    } catch (e) {
      traces.push({ canal: "whatsapp", destination: masquerTelephone(destinataire.telephone), statut: "echec", erreur: String(e).slice(0, 300) })
    }
  } else {
    traces.push({ canal: "whatsapp", destination: "—", statut: "ignore", erreur: "Aucun numéro enregistré" })
  }
  try {
    const r = await envoyerEmail(destinataire.email, modele, destinataire.prenom, lien)
    traces.push({ canal: "email", destination: masquerEmail(destinataire.email), ...r })
  } catch (e) {
    traces.push({ canal: "email", destination: masquerEmail(destinataire.email), statut: "echec", erreur: String(e).slice(0, 300) })
  }
  await prisma.notification.createMany({ data: traces.map((t) => ({ ...t, userId: destinataire.id, modele, lien })) })
}

/** Texte exact du message, pour l'aperçu dans l'administration et la documentation. */
export const texteNotification = (modele: ModeleNotification, prenom: string, lien: string) => TEXTES[modele].texte(prenom, lien)
