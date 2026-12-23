import "server-only"

import { prisma } from "@/lib/prisma"

/* Professionnels inscrits et actifs (visibles des clients). */
export async function prosActifs() {
  const pros = await prisma.professionnel.findMany({
    where: { statut: "actif" },
    orderBy: { creeLe: "desc" },
    include: {
      user: { select: { id: true, prenom: true, nom: true, genre: true } },
      realisations: { orderBy: { creeLe: "desc" }, take: 1, include: { vues: { where: { vue: { in: ["face", "main", "pied"] } }, take: 1 } } },
      tarifs: { orderBy: { prixMin: "asc" }, take: 1, select: { prixMin: true } },
      _count: { select: { realisations: true } },
    },
  })
  return pros.map((p) => ({
    userId: p.user.id,
    nom: p.nomSalon ?? `${p.user.prenom} ${p.user.nom}`,
    genre: p.user.genre,
    clientele: p.clientele,
    services: p.services,
    specialites: p.specialites,
    deplacement: p.deplacement,
    ville: p.ville,
    quartier: p.quartier,
    presentation: p.presentation,
    nbRealisations: p._count.realisations,
    photo: p.photo ?? p.realisations[0]?.vues[0]?.fichier ?? null,
    prixDepart: p.tarifs[0]?.prixMin ?? null,
    misEnAvant: !!p.misEnAvantJusquau && p.misEnAvantJusquau > new Date(),
  }))
}

export type ProActif = Awaited<ReturnType<typeof prosActifs>>[number]
