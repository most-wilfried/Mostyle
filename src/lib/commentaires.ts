import "server-only"

import { prisma } from "@/lib/prisma"

export { MOTIFS } from "@/lib/motifs"

/** Les deux personnes ont-elles déjà échangé un message (dans un sens ou dans l'autre) ? */
export async function ontEchange(a: string, b: string) {
  return !!(await prisma.conversation.findFirst({
    where: { OR: [{ clientId: a, professionnelId: b }, { clientId: b, professionnelId: a }], messages: { some: {} } },
    select: { id: true },
  }))
}

/** Commentaires visibles d'un profil, avec ceux déjà signalés par la personne connectée. */
export async function commentairesDe(cibleId: string, moiId: string | null) {
  const liste = await prisma.commentaire.findMany({
    where: { cibleId, masque: false },
    orderBy: { creeLe: "desc" },
    take: 50,
    include: {
      auteur: { select: { id: true, prenom: true, nom: true, professionnel: { select: { nomSalon: true } } } },
      signalements: moiId ? { where: { auteurId: moiId }, select: { id: true } } : false,
    },
  })
  return liste.map((c) => ({
    id: c.id,
    texte: c.texte,
    note: c.note,
    creeLe: c.creeLe.toISOString(),
    auteurId: c.auteur.id,
    // Un client apparaît avec son prénom et l'initiale de son nom.
    auteur: c.auteur.professionnel?.nomSalon ?? `${c.auteur.prenom} ${c.auteur.nom.slice(0, 1)}.`,
    signaleParMoi: Array.isArray(c.signalements) && c.signalements.length > 0,
  }))
}

export type CommentaireAffiche = Awaited<ReturnType<typeof commentairesDe>>[number]
