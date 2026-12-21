import "server-only"

import { trouverCoiffure } from "@/data/coiffures"
import type { Langue } from "@/i18n/config"
import { prisma } from "@/lib/prisma"

/*
 * Vie d'une demande :
 *   nouvelle → en_discussion (le ou la pro répond, écrit ou propose un rendez-vous)
 *            → confirmee (un rendez-vous est confirmé dans la conversation)
 *   refusee (par le ou la pro) ou annulee (par le ou la client(e)) tant qu'elle est ouverte.
 */
export const STATUTS_DEMANDE = ["nouvelle", "en_discussion", "confirmee", "refusee", "annulee"] as const
export type StatutDemande = (typeof STATUTS_DEMANDE)[number]
export const DEMANDE_OUVERTE: StatutDemande[] = ["nouvelle", "en_discussion"]
export const MOMENTS = ["matin", "apres-midi", "soir", "indifferent"] as const
export type Moment = (typeof MOMENTS)[number]

/** Le ou la pro a répondu dans la conversation : ses demandes nouvelles passent « en discussion ». */
export async function demandesEnDiscussion(conversationId: string, auteurId: string, professionnelId: string) {
  if (auteurId !== professionnelId) return
  await prisma.demande.updateMany({ where: { conversationId, statut: "nouvelle" }, data: { statut: "en_discussion" } })
}

/** Un rendez-vous est confirmé : les demandes ouvertes de la conversation sont confirmées. */
export async function demandesConfirmees(conversationId: string) {
  await prisma.demande.updateMany({ where: { conversationId, statut: { in: DEMANDE_OUVERTE } }, data: { statut: "confirmee" } })
}

const inclure = {
  client: { select: { id: true, prenom: true, nom: true } },
  professionnel: { select: { id: true, prenom: true, nom: true, professionnel: { select: { nomSalon: true } } } },
} as const

export async function demandesRecues(proUserId: string) {
  return prisma.demande.findMany({ where: { professionnelId: proUserId }, orderBy: { creeLe: "desc" }, take: 200, include: inclure })
}

export async function demandesEnvoyees(clientId: string, limite = 50) {
  return prisma.demande.findMany({ where: { clientId }, orderBy: { creeLe: "desc" }, take: limite, include: inclure })
}

export const nombreDemandesNouvelles = (proUserId: string) => prisma.demande.count({ where: { professionnelId: proUserId, statut: "nouvelle" } })

export type DemandeAvecPersonnes = Awaited<ReturnType<typeof demandesRecues>>[number]

/** Demande prête à être envoyée au navigateur (dates en texte, nom de la coiffure traduit). */
export type DemandeFil = {
  id: string
  statut: StatutDemande
  prestation: string
  specialite: string | null
  coiffure: string | null
  jour: string
  moment: Moment
  lieu: "salon" | "domicile"
  quartier: string | null
  budget: number | null
  message: string | null
  photo: string | null
  creeLe: string
  conversationId: string
}

export function versFil(
  d: { id: string; statut: string; prestation: string; specialite: string | null; coiffure: string | null; jour: Date; moment: string; lieu: string; quartier: string | null; budget: number | null; message: string | null; photo: string | null; creeLe: Date; conversationId: string },
  langue: Langue,
): DemandeFil {
  return {
    ...d,
    statut: d.statut as StatutDemande,
    moment: d.moment as Moment,
    lieu: d.lieu === "domicile" ? "domicile" : "salon",
    coiffure: d.coiffure ? (trouverCoiffure(d.coiffure, langue)?.nom ?? null) : null,
    jour: d.jour.toISOString(),
    creeLe: d.creeLe.toISOString(),
  }
}
