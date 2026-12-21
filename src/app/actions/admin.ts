"use server"

import { revalidatePath } from "next/cache"

import { prisma } from "@/lib/prisma"
import { adminVerifie, journaliser } from "@/lib/session"

const STATUTS = ["actif", "refuse", "suspendu", "a_verifier"] as const

/**
 * Change l'état d'un profil professionnel. Réservé aux administrateurs : le rôle est relu
 * en base à chaque appel, avec le code à deux facteurs et une session active (adminVerifie). Plus tard, l'activation dépendra de la vérification d'identité (P2-10).
 */
export async function changerStatutPro(professionnelId: string, statut: string) {
  const u = await adminVerifie()
  if (!u) return { erreur: "acces" }
  if (!(STATUTS as readonly string[]).includes(statut)) return { erreur: "formulaire" }
  const p = await prisma.professionnel.update({ where: { id: professionnelId }, data: { statut }, include: { user: { select: { id: true, prenom: true, nom: true } } } })
  await journaliser(u, "statut_pro", { id: p.user.id, nom: p.nomSalon ?? `${p.user.prenom} ${p.user.nom}` }, statut)
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true }
}
