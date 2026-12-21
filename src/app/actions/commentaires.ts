"use server"

import { revalidatePath } from "next/cache"

import { ontEchange } from "@/lib/commentaires"
import { MOTIFS } from "@/lib/motifs"
import { prisma } from "@/lib/prisma"
import { adminVerifie, journaliser, utilisateurCourant } from "@/lib/session"

/*
 * Commentaires sur les profils (professionnels et clients) et signalements.
 * - On ne commente que quelqu'un avec qui on a déjà une conversation (anti-faux avis).
 * - Un commentaire par jour au plus sur une même personne.
 * - Le titulaire du profil peut signaler un commentaire ; l'administrateur décide.
 */

export type ResultatCommentaire = { ok?: boolean; erreur?: "acces" | "texte" | "note" | "pasDEchange" | "tropRecent" | "deja" | "motif" }

function rafraichir() {
  revalidatePath("/[lang]/pro/[id]", "page")
  revalidatePath("/[lang]/membre/[id]", "page")
  revalidatePath("/[lang]/admin", "layout")
}

export async function ajouterCommentaire(cibleId: string, texte: string, note: number | null): Promise<ResultatCommentaire> {
  const u = await utilisateurCourant()
  if (!u || u.id === cibleId) return { erreur: "acces" }
  const propre = texte.trim().slice(0, 1000)
  if (propre.length < 3) return { erreur: "texte" }
  if (note !== null && (!Number.isInteger(note) || note < 1 || note > 5)) return { erreur: "note" }
  if (!(await ontEchange(u.id, cibleId))) return { erreur: "pasDEchange" }
  const recent = await prisma.commentaire.findFirst({ where: { auteurId: u.id, cibleId, creeLe: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } })
  if (recent) return { erreur: "tropRecent" }
  await prisma.commentaire.create({ data: { auteurId: u.id, cibleId, texte: propre, note } })
  rafraichir()
  return { ok: true }
}

export async function supprimerMonCommentaire(id: string): Promise<ResultatCommentaire> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  await prisma.commentaire.deleteMany({ where: { id, auteurId: u.id } })
  rafraichir()
  return { ok: true }
}

export async function signalerCommentaire(id: string, motif: string): Promise<ResultatCommentaire> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  if (!(MOTIFS as readonly string[]).includes(motif)) return { erreur: "motif" }
  const c = await prisma.commentaire.findUnique({ where: { id } })
  // Seul le titulaire du profil commenté peut signaler (ou un administrateur).
  if (!c || (c.cibleId !== u.id && u.role !== "administrateur")) return { erreur: "acces" }
  try {
    await prisma.signalement.create({ data: { commentaireId: id, auteurId: u.id, motif } })
  } catch {
    return { erreur: "deja" }
  }
  rafraichir()
  return { ok: true }
}

/** Décision de l'administrateur : masquer le commentaire, ou le conserver. */
export async function traiterSignalement(id: string, decision: "supprimer" | "conserver"): Promise<ResultatCommentaire> {
  const u = await adminVerifie()
  if (!u) return { erreur: "acces" }
  const s = await prisma.signalement.findUnique({ where: { id }, include: { commentaire: { select: { cible: { select: { id: true, prenom: true, nom: true } } } } } })
  if (!s) return { erreur: "acces" }
  const statut = decision === "supprimer" ? "supprime" : "conserve"
  await prisma.$transaction([
    ...(decision === "supprimer" ? [prisma.commentaire.update({ where: { id: s.commentaireId }, data: { masque: true } })] : []),
    prisma.signalement.updateMany({ where: { commentaireId: s.commentaireId, statut: "en_attente" }, data: { statut, traiteLe: new Date() } }),
  ])
  const cible = s.commentaire.cible
  await journaliser(u, "signalement", { id: cible.id, nom: `${cible.prenom} ${cible.nom}` }, statut)
  rafraichir()
  return { ok: true }
}
