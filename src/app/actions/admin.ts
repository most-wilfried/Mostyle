"use server"

import { revalidatePath } from "next/cache"

import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

const STATUTS = ["actif", "refuse", "suspendu", "a_verifier"] as const

/**
 * Change l'état d'un profil professionnel. Réservé aux administrateurs : le rôle est relu
 * en base à chaque appel. Plus tard, l'activation dépendra de la vérification d'identité (P2-10).
 */
export async function changerStatutPro(professionnelId: string, statut: string) {
  const u = await utilisateurCourant()
  if (u?.role !== "administrateur") return { erreur: "acces" }
  if (!(STATUTS as readonly string[]).includes(statut)) return { erreur: "formulaire" }
  await prisma.professionnel.update({ where: { id: professionnelId }, data: { statut } })
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true }
}
