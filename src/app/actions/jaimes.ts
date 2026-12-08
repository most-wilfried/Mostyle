"use server"

import { COIFFURES } from "@/data/coiffures"
import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

/** Ajoute ou retire le « J'aime » de la personne connectée sur une coiffure du catalogue. */
export async function basculerJaime(coiffure: string): Promise<{ erreur?: "connexion" | "inconnue"; jaime?: boolean; total?: number }> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "connexion" }
  if (!COIFFURES.some((c) => c.slug === coiffure)) return { erreur: "inconnue" }
  const existant = await prisma.jaimeCoiffure.findUnique({ where: { userId_coiffure: { userId: u.id, coiffure } } })
  if (existant) await prisma.jaimeCoiffure.delete({ where: { id: existant.id } })
  else await prisma.jaimeCoiffure.create({ data: { userId: u.id, coiffure } }).catch(() => {}) // double clic : déjà créé
  const total = await prisma.jaimeCoiffure.count({ where: { coiffure } })
  return { jaime: !existant, total }
}
