import "server-only"

import { sendNotification, setVapidDetails, WebPushError } from "web-push"

import { lien, type Langue } from "@/i18n/config"
import { dictionnaire } from "@/i18n/serveur"
import { composerEmail, envoyerEmail } from "@/lib/emails"
import { prisma } from "@/lib/prisma"
import { urlPublique } from "@/lib/url"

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

/** Ce qui personnalise le message : qui écrit, quelle prestation, quand, pour combien. */
export type DetailsNotification = { nom?: string; prestation?: string; date?: Date; avecHeure?: boolean; prix?: number | null }

/**
 * Modèles importants : e-mail envoyé à chaque fois (si la personne les accepte).
 * Les autres (messages) : e-mail seulement si aucune notification n'a pu s'afficher sur un appareil.
 */
const IMPORTANTS: ModeleNotification[] = ["nouvelle_demande", "rdv_propose", "rdv_confirme", "dossier_envoye", "dossier_decision"]

const formaterPrix = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n).replace(/\u202f|\u00a0/g, " ")} FCFA`

/** Texte du modèle, avec le nom, la prestation et la date à la place des repères {nom}, {prestation}, {date}. */
export function textesNotification(modele: ModeleNotification, langue: Langue, d: DetailsNotification = {}) {
  const t = dictionnaire(langue)
  const m = t.emails.notifications[modele]
  const noms = t.services.noms as Record<string, string>
  const date = d.date
    ? new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        ...(d.avecHeure ? { hour: "2-digit", minute: "2-digit" } : {}),
        timeZone: "Africa/Douala",
      }).format(d.date)
    : "—"
  const prestation = d.prestation ? (noms[d.prestation] ?? d.prestation) : null
  const remplir = (x: string) =>
    x
      .replaceAll("{nom}", d.nom ?? t.emails.equipe)
      .replaceAll("{prestation}", prestation ? prestation.toLowerCase() : "—")
      .replaceAll("{date}", date)
  const e = t.emails.details
  const details = [
    ...(d.nom ? [{ libelle: e.de, valeur: d.nom }] : []),
    ...(prestation ? [{ libelle: e.prestation, valeur: prestation }] : []),
    ...(d.date ? [{ libelle: e.date, valeur: date.charAt(0).toUpperCase() + date.slice(1) }] : []),
    ...(d.prix != null ? [{ libelle: e.prix, valeur: formaterPrix(d.prix) }] : []),
  ]
  return { sujet: remplir(m.sujet), titre: remplir(m.titre), texte: remplir(m.texte), court: remplir(m.court), bouton: m.bouton, details }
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

export { urlPublique }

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
async function envoyerPush(userId: string, titre: string, texte: string, chemin: string) {
  const publique = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privee = process.env.VAPID_PRIVATE_KEY
  if (!publique || !privee) return []
  if (!vapidPret) {
    setVapidDetails(`mailto:${process.env.MOSTYLE_EMAIL_CONTACT ?? "contact@mostyle.invalid"}`, publique, privee)
    vapidPret = true
  }
  const abonnements = await prisma.abonnementPush.findMany({ where: { userId } })
  const charge = JSON.stringify({ titre, texte, url: chemin, tag: chemin })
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

/* ---------------------------------------------------------------- Point d'entrée */

/**
 * Prévient une personne par WhatsApp (sur le numéro donné à l'inscription) et par e-mail.
 * N'interrompt jamais l'action en cours : une erreur d'envoi est seulement enregistrée.
 */
export async function notifier(destinataire: Destinataire, modele: ModeleNotification, chemin: string, details: DetailsNotification = {}) {
  const intervalle = INTERVALLE_MINIMUM_MS[modele]
  if (intervalle) {
    const recent = await prisma.notification.findFirst({
      where: { userId: destinataire.id, modele, creeLe: { gte: new Date(Date.now() - intervalle) }, statut: { in: ["envoye", "simule"] } },
    })
    if (recent) return
  }
  const reglages = await prisma.user.findUnique({ where: { id: destinataire.id }, select: { langue: true, emailsNotifications: true } })
  const langue: Langue = reglages?.langue === "en" ? "en" : "fr"
  const cheminLocal = lien(langue, chemin)
  const adresse = `${urlPublique()}${cheminLocal}`
  const x = textesNotification(modele, langue, details)

  const traces: { canal: string; destination: string; statut: string; erreur?: string; reference?: string }[] = []
  try {
    traces.push(...(await envoyerPush(destinataire.id, x.sujet, x.court, cheminLocal)))
  } catch (e) {
    traces.push({ canal: "push", destination: "—", statut: "echec", erreur: String(e).slice(0, 300) })
  }
  if (destinataire.telephone) {
    try {
      const r = await envoyerWhatsApp(destinataire.telephone, modele, destinataire.prenom, adresse)
      traces.push({ canal: "whatsapp", destination: masquerTelephone(destinataire.telephone), ...r })
    } catch (e) {
      traces.push({ canal: "whatsapp", destination: masquerTelephone(destinataire.telephone), statut: "echec", erreur: String(e).slice(0, 300) })
    }
  } else {
    traces.push({ canal: "whatsapp", destination: "—", statut: "ignore", erreur: "Aucun numéro enregistré" })
  }

  const pushAffiche = traces.some((t) => t.canal === "push" && t.statut === "envoye")
  const destinationEmail = masquerEmail(destinataire.email)
  if (reglages && !reglages.emailsNotifications) {
    traces.push({ canal: "email", destination: destinationEmail, statut: "ignore", erreur: "E-mails de notification refusés par la personne" })
  } else if (!IMPORTANTS.includes(modele) && pushAffiche) {
    traces.push({ canal: "email", destination: destinationEmail, statut: "ignore", erreur: "Notification déjà affichée sur un appareil" })
  } else {
    const contenu = composerEmail({
      langue,
      prenom: destinataire.prenom,
      titre: x.titre,
      apercu: x.texte,
      paragraphes: [x.texte],
      details: x.details,
      bouton: { texte: x.bouton, lien: adresse },
      raison: "notification",
    })
    const r = await envoyerEmail(destinataire.email, x.sujet, contenu, modele)
    traces.push({ canal: "email", destination: destinationEmail, ...r })
  }
  await prisma.notification.createMany({ data: traces.map((t) => ({ ...t, userId: destinataire.id, modele, lien: adresse })) })
}
