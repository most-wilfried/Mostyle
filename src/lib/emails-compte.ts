import "server-only"

import type { Langue } from "@/i18n/config"
import { dictionnaire } from "@/i18n/serveur"
import { composerEmail, envoyerEmail } from "@/lib/emails"
import { prisma } from "@/lib/prisma"

export type TypeCode = "sign-in" | "email-verification" | "forget-password" | "change-email"

const masquer = (e: string) => e.replace(/^(.)[^@]*(@.*)$/, "$1•••$2")

/**
 * E-mail avec un code à 6 chiffres (confirmation d'adresse, mot de passe oublié, nouvelle adresse).
 * Appelé par Better Auth. Une adresse sans compte ne reçoit rien (sauf une nouvelle adresse à confirmer).
 */
export async function envoyerCodeCompte(email: string, code: string, type: TypeCode, demandeur?: { prenom?: string; langue?: string }) {
  const compte = await prisma.user.findUnique({ where: { email }, select: { id: true, prenom: true, langue: true } })
  if (!compte && type !== "change-email") return
  const langueBrute = compte?.langue ?? demandeur?.langue
  const langue: Langue = langueBrute === "en" ? "en" : "fr"
  const e = dictionnaire(langue).emails
  const m = e.codes[type]
  const quand = new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Douala" }).format(new Date())
  const contenu = composerEmail({
    langue,
    prenom: compte?.prenom ?? demandeur?.prenom,
    titre: m.titre,
    apercu: e.codes.apercu.replace("{code}", code),
    paragraphes: [m.texte],
    code,
    securite: e.codes.securite,
    notes: [e.codes.validite, e.codes.demandeLe.replace("{date}", quand), e.codes.pasVous],
    raison: "compte",
  })
  const r = await envoyerEmail(email, m.sujet.replace("{code}", code), contenu, `code-${type}`)
  // Trace sans le code : seulement le type, l'état et l'adresse masquée.
  await prisma.notification
    .create({ data: { userId: compte?.id ?? null, canal: "email", destination: masquer(email), modele: `code_${type}`, statut: r.statut, erreur: r.erreur, reference: r.reference } })
    .catch(() => {})
}
