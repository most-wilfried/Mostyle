import "server-only"

import { timingSafeEqual } from "node:crypto"

import { offreMiseEnAvant, rechargeEssais } from "@/data/offres"
import { prisma } from "@/lib/prisma"

/*
 * Paiements Mobile Money (MTN MoMo, Orange Money). Une seule « prise » pour tous les
 * prestataires : on peut passer de Fapshi à un autre agrégateur, ou aux API directes de MTN
 * et d'Orange, en ajoutant un prestataire ici, sans toucher aux écrans.
 *
 *   MOSTYLE_PAIEMENT = simule (défaut) | fapshi
 *   FAPSHI_API_USER, FAPSHI_API_KEY      clés du service (tableau de bord Fapshi → Developers)
 *   FAPSHI_URL                           https://sandbox.fapshi.com (défaut, test) ou https://live.fapshi.com
 *   FAPSHI_WEBHOOK_SECRET                secret choisi dans le tableau de bord, reçu dans l'en-tête x-wh-secret
 *
 * Règle d'or : le résultat d'un paiement est toujours redemandé au prestataire par le serveur.
 * Ni l'adresse de retour ni le webhook ne suffisent à eux seuls.
 */

export type StatutPaiement = "cree" | "en_attente" | "reussi" | "echoue" | "expire"
export type NomPrestataire = "simule" | "fapshi"

type Initiation = { reference: string; lien: string }
type Etat = { statut: StatutPaiement; moyen?: string | null }

export function prestataireActif(): NomPrestataire {
  return process.env.MOSTYLE_PAIEMENT === "fapshi" ? "fapshi" : "simule"
}

/* ---------------------------------------------------------------- Simulé */
// Pour développer sans argent ni clé : la page /paiement/simule/[id] joue le rôle du prestataire.

const simule = {
  async initier(p: { id: string }): Promise<Initiation> {
    return { reference: `sim_${p.id}`, lien: `/paiement/simule/${p.id}` }
  },
  async etat(reference: string): Promise<Etat> {
    const p = await prisma.paiement.findUnique({ where: { reference }, select: { statut: true, moyen: true } })
    return { statut: (p?.statut as StatutPaiement) ?? "echoue", moyen: p?.moyen }
  },
}

/* ---------------------------------------------------------------- Fapshi */
// Documentation : https://docs.fapshi.com (initiate-pay, payment-status, webhook). Frais : 3 %.

const fapshiBase = () => (process.env.FAPSHI_URL ?? "https://sandbox.fapshi.com").replace(/\/$/, "")
function fapshiEntetes() {
  const apiuser = process.env.FAPSHI_API_USER
  const apikey = process.env.FAPSHI_API_KEY
  if (!apiuser || !apikey) throw new Error("Clés Fapshi absentes de .env.local")
  return { apiuser, apikey, "Content-Type": "application/json" }
}
const STATUTS_FAPSHI: Record<string, StatutPaiement> = { CREATED: "cree", PENDING: "en_attente", SUCCESSFUL: "reussi", FAILED: "echoue", EXPIRED: "expire" }

const fapshi = {
  async initier(p: { id: string; montant: number; email: string; userId: string; message: string; retour: string }): Promise<Initiation> {
    const r = await fetch(`${fapshiBase()}/initiate-pay`, {
      method: "POST",
      headers: fapshiEntetes(),
      body: JSON.stringify({ amount: p.montant, email: p.email, redirectUrl: p.retour, userId: p.userId.replace(/[^\w-]/g, "").slice(0, 100), externalId: p.id, message: p.message }),
      signal: AbortSignal.timeout(15_000),
    })
    const corps = (await r.json().catch(() => ({}))) as { link?: string; transId?: string; message?: string }
    if (!r.ok || !corps.link || !corps.transId) throw new Error(`Fapshi initiate-pay : ${corps.message ?? r.status}`)
    return { reference: corps.transId, lien: corps.link }
  },
  async etat(reference: string): Promise<Etat> {
    const r = await fetch(`${fapshiBase()}/payment-status/${encodeURIComponent(reference)}`, { headers: fapshiEntetes(), signal: AbortSignal.timeout(15_000) })
    const corps = (await r.json().catch(() => ({}))) as { status?: string; medium?: string }
    if (!r.ok) throw new Error(`Fapshi payment-status : ${r.status}`)
    return { statut: STATUTS_FAPSHI[corps.status ?? ""] ?? "en_attente", moyen: corps.medium ?? null }
  },
}

const prestataires = { simule, fapshi }

/* ---------------------------------------------------------------- Opérations */

export type ObjetPaiement = "mise_en_avant" | "recharge_essais"

/** Montant d'une offre, vérifié côté serveur (jamais pris du navigateur). */
export function montantOffre(objet: ObjetPaiement, offreId: string) {
  if (objet === "mise_en_avant") return offreMiseEnAvant(offreId)?.prix ?? null
  return rechargeEssais(offreId)?.montant ?? null
}

/** Crée un paiement et renvoie l'adresse de la page de paiement (Fapshi, ou simulée). */
export async function demarrerPaiement(u: { id: string; email: string }, objet: ObjetPaiement, offreId: string, retour: (id: string) => string, message: string) {
  const montant = montantOffre(objet, offreId)
  if (!montant) throw new Error("Offre inconnue")
  const nom = prestataireActif()
  const paiement = await prisma.paiement.create({ data: { userId: u.id, objet, offre: offreId, montant, prestataire: nom } })
  try {
    const i = await prestataires[nom].initier({ id: paiement.id, montant, email: u.email, userId: u.id, message, retour: retour(paiement.id) })
    await prisma.paiement.update({ where: { id: paiement.id }, data: { reference: i.reference, statut: "en_attente" } })
    return i.lien
  } catch (e) {
    await prisma.paiement.update({ where: { id: paiement.id }, data: { statut: "echoue" } })
    throw e
  }
}

/**
 * Redemande l'état au prestataire, l'enregistre, et applique l'effet une seule fois.
 * Appelé au retour sur le site, par le webhook, et en rafraîchissant la page d'attente.
 */
export async function actualiserPaiement(id: string) {
  const p = await prisma.paiement.findUnique({ where: { id } })
  if (!p?.reference) return p
  if (p.statut === "reussi" && p.applique) return p
  const etat = await prestataires[p.prestataire as NomPrestataire].etat(p.reference)
  await prisma.paiement.update({
    where: { id },
    data: { statut: etat.statut, moyen: etat.moyen ?? p.moyen, confirmeLe: etat.statut === "reussi" ? (p.confirmeLe ?? new Date()) : p.confirmeLe },
  })
  if (etat.statut === "reussi") await appliquer(id)
  return prisma.paiement.findUnique({ where: { id } })
}

/** Effet d'un paiement réussi, protégé contre le double appel (webhook et retour en même temps). */
async function appliquer(id: string) {
  await prisma.$transaction(async (tx) => {
    const verrou = await tx.paiement.updateMany({ where: { id, statut: "reussi", applique: false }, data: { applique: true } })
    if (verrou.count !== 1) return
    const p = await tx.paiement.findUniqueOrThrow({ where: { id } })
    if (p.objet === "recharge_essais") {
      await tx.user.update({ where: { id: p.userId }, data: { soldeEssais: { increment: p.montant } } })
      return
    }
    if (p.objet !== "mise_en_avant") return
    const offre = offreMiseEnAvant(p.offre)
    const pro = await tx.professionnel.findUnique({ where: { userId: p.userId }, select: { id: true, misEnAvantJusquau: true } })
    if (!offre || !pro) return
    // Prolonge à partir de la fin actuelle si la mise en avant court encore.
    const depart = pro.misEnAvantJusquau && pro.misEnAvantJusquau > new Date() ? pro.misEnAvantJusquau : new Date()
    await tx.professionnel.update({ where: { id: pro.id }, data: { misEnAvantJusquau: new Date(depart.getTime() + offre.jours * 86_400_000) } })
  })
}

/** Le webhook vient-il bien de Fapshi ? Compare le secret en temps constant. */
export function secretWebhookValide(recu: string | null) {
  const attendu = process.env.FAPSHI_WEBHOOK_SECRET
  if (!attendu || !recu) return false
  const a = Buffer.from(attendu)
  const b = Buffer.from(recu)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Paiement simulé : la page de test choisit le résultat (seulement avec le prestataire « simule »). */
export async function terminerSimulation(id: string, userId: string, reussi: boolean, moyen: string) {
  if (prestataireActif() !== "simule") return false
  const r = await prisma.paiement.updateMany({ where: { id, userId, prestataire: "simule", statut: { in: ["cree", "en_attente"] } }, data: { statut: reussi ? "reussi" : "echoue", moyen } })
  return r.count === 1
}
