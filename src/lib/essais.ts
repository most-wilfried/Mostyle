import "server-only"

import { readdir, rm } from "node:fs/promises"
import path from "node:path"

import { prisma } from "@/lib/prisma"
import type { DomaineEssai } from "@/lib/prix-essais"

/*
 * Règles des essais sur photo.
 * - Essais gratuits par domaine (2 pour la coiffure, 3 pour les ongles), donnés une seule fois à l'ouverture du compte,
 *   jamais rechargés. Un essai sans image (irréalisable, raté) est rendu.
 * - Ensuite, chaque essai est payant (src/lib/prix-essais.ts). L'essai coiffure sur plusieurs vues
 *   est toujours payant : il est débité des crédits d'essai, rechargés par Mobile Money (/credits).
 *   Un compte de test voit la demande de paiement et passe sans débit.
 * - Accord obligatoire avant l'envoi : 18 ans ou plus, photo utilisée pour l'essai.
 * - Après l'essai, la personne choisit si on peut le montrer dans les présentations des coiffures.
 *   Sans cet accord, l'essai et sa photo sont supprimés au bout de 30 jours.
 */
/** Essais gratuits donnés une seule fois à l'ouverture du compte, par domaine. */
export const ESSAIS_GRATUITS: Record<DomaineEssai, number> = { coiffure: 2, ongles: 3 }
export const MAX_ESSAIS_PAR_JOUR = 5
export const CONSERVATION_JOURS = 30
/** Version des textes d'accord : à changer quand leur contenu change. */
export const VERSION_ACCORDS = "2026-12-20"

/** Vues prises en direct en plus de la face. */
export const VUES_ESSAI = ["gauche", "droite", "dessus", "arriere"] as const
export type VueEssai = (typeof VUES_ESSAI)[number]
/** Toutes les vues en plus de la face sont facultatives : la personne est souvent seule pour les prendre. */
export const VUES_FACULTATIVES: readonly VueEssai[] = ["gauche", "droite", "dessus", "arriere"]

export const DOSSIER_ESSAIS = path.join(process.cwd(), "stockage", "essais")

const ID = /^[a-z0-9-]+$/i

/**
 * Comptes de test (RENDU_COMPTES_TEST dans .env.local) : le paiement est simulé (la demande s'affiche,
 * puis passe), pas de quota du jour. Seul le plafond de dépense du mois s'applique. À supprimer avant l'ouverture.
 */
export function comptesTest() {
  return (process.env.RENDU_COMPTES_TEST ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export function estCompteTest(email: string) {
  return comptesTest().includes(email.toLowerCase())
}

export function dateSuppression(depuis = new Date()) {
  return new Date(depuis.getTime() + CONSERVATION_JOURS * 24 * 60 * 60 * 1000)
}

/**
 * Efface tous les fichiers d'un essai sur le disque : photos, vues, modèle importé, résultats
 * (tous commencent par l'identifiant de l'essai ; le nom ne peut pas sortir du dossier).
 */
export async function effacerFichierEssai(userId: string, essaiId: string) {
  if (!ID.test(userId) || !ID.test(essaiId)) return
  const dossier = path.join(DOSSIER_ESSAIS, userId)
  const fichiers = await readdir(dossier).catch(() => [] as string[])
  for (const f of fichiers) if (f === `${essaiId}.webp` || f.startsWith(`${essaiId}-`)) await rm(path.join(dossier, f), { force: true })
}

/** Supprime les essais dont la date de conservation est passée (fichiers compris). */
export async function purgerEssaisExpires(userId?: string) {
  const expires = await prisma.essai.findMany({
    where: { supprimerLe: { lte: new Date() }, ...(userId ? { userId } : {}) },
    select: { id: true, userId: true },
  })
  for (const e of expires) await effacerFichierEssai(e.userId, e.id)
  if (expires.length) await prisma.essai.deleteMany({ where: { id: { in: expires.map((e) => e.id) } } })
  return expires.length
}

const COMPTEUR = { coiffure: "essaisGratuitsUtilises", ongles: "essaisOnglesGratuitsUtilises" } as const

/** Prend un essai gratuit du domaine s'il en reste (sûr même avec deux envois en même temps). */
export async function prendreEssaiGratuit(userId: string, domaine: DomaineEssai) {
  const champ = COMPTEUR[domaine]
  const pris = await prisma.user.updateMany({ where: { id: userId, [champ]: { lt: ESSAIS_GRATUITS[domaine] } }, data: { [champ]: { increment: 1 } } })
  return pris.count > 0
}

/** Débite un essai payant des crédits d'essai, s'il y en a assez (sûr même avec deux envois en même temps). */
export async function debiterSolde(userId: string, montant: number) {
  const pris = await prisma.user.updateMany({ where: { id: userId, soldeEssais: { gte: montant } }, data: { soldeEssais: { decrement: montant } } })
  return pris.count > 0
}

/** Rembourse un essai payant (essai sans image ou enregistrement raté). */
export async function rembourserSolde(userId: string, montant: number) {
  await prisma.user.update({ where: { id: userId }, data: { soldeEssais: { increment: montant } } })
}

/** Rend un essai gratuit (essai sans image ou enregistrement raté). */
export async function rendreEssaiGratuit(userId: string, domaine: DomaineEssai) {
  await prisma.user.update({ where: { id: userId }, data: { [COMPTEUR[domaine]]: { decrement: 1 } } })
}

/** Essais d'une personne, les plus récents d'abord, après nettoyage des essais expirés. */
export async function essaisDe(userId: string, email: string) {
  await purgerEssaisExpires(userId)
  const [essais, compte] = await Promise.all([
    prisma.essai.findMany({ where: { userId }, orderBy: { creeLe: "desc" } }),
    prisma.user.findUnique({ where: { id: userId }, select: { essaisGratuitsUtilises: true, essaisOnglesGratuitsUtilises: true, soldeEssais: true } }),
  ])
  const reste = (domaine: DomaineEssai, n: number | undefined) => Math.max(0, ESSAIS_GRATUITS[domaine] - (n ?? ESSAIS_GRATUITS[domaine]))
  return {
    essais,
    test: estCompteTest(email),
    solde: compte?.soldeEssais ?? 0,
    gratuitsRestants: { coiffure: reste("coiffure", compte?.essaisGratuitsUtilises), ongles: reste("ongles", compte?.essaisOnglesGratuitsUtilises) },
  }
}

/** Domaine d'essai d'une prestation : coiffure (et barbe), ongles (mains), sinon aucun pour l'instant. */
export function domaineDeService(service: string): DomaineEssai | null {
  if (service === "coiffure" || service === "barbier") return "coiffure"
  if (service === "ongles" || service === "manucure") return "ongles"
  return null
}

/**
 * Modèle de départ pris dans la réalisation d'un(e) professionnel(le) (« Essayer sur moi ») :
 * la coiffure du catalogue si elle y correspond, sinon sa photo (face ou main) sert de modèle importé.
 */
export async function modeleDeRealisation(id: string | undefined, domaine: DomaineEssai) {
  if (!id || !/^[a-z0-9]{10,40}$/i.test(id)) return null
  const r = await prisma.realisation.findUnique({ where: { id }, select: { service: true, coiffure: true, vues: { select: { vue: true, fichier: true } } } })
  if (!r || domaineDeService(r.service) !== domaine) return null
  const vue = r.vues.find((v) => v.vue === (domaine === "ongles" ? "main" : "face")) ?? r.vues[0]
  return { coiffure: r.coiffure, photo: vue?.fichier ?? null }
}
