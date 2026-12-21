import "server-only"

import { prisma } from "@/lib/prisma"

const JOUR_MS = 86400_000
const DUREE_MAX_MS = 600 * 60_000

/** Minuit (heure du Cameroun) d'un jour « AAAA-MM-JJ ». */
export const minuitCameroun = (jour: string) => new Date(`${jour}T00:00:00+01:00`)

/**
 * Le ou la pro est-il ou elle libre sur ce créneau ?
 * - « absence » : le créneau touche une absence (congés, formation…) ;
 * - « occupe » : il chevauche un autre rendez-vous déjà confirmé.
 * `ignorer` : le rendez-vous en cours d'examen (contre-proposition, confirmation).
 */
export async function indisponibilite(professionnelUserId: string, debut: Date, dureeMinutes: number, ignorer?: string): Promise<"absence" | "occupe" | null> {
  const fin = new Date(debut.getTime() + dureeMinutes * 60_000)
  const absence = await prisma.absence.findFirst({
    where: { professionnel: { userId: professionnelUserId }, debut: { lt: fin }, fin: { gt: new Date(debut.getTime() - JOUR_MS) } },
  })
  // La fin enregistrée est le dernier jour inclus : l'absence court jusqu'au lendemain minuit.
  if (absence && absence.debut < fin && new Date(absence.fin.getTime() + JOUR_MS) > debut) return "absence"
  const confirmes = await prisma.rendezVous.findMany({
    where: { professionnelId: professionnelUserId, statut: "confirme", id: ignorer ? { not: ignorer } : undefined, debut: { lt: fin, gt: new Date(debut.getTime() - DUREE_MAX_MS) } },
    select: { debut: true, dureeMinutes: true },
  })
  if (confirmes.some((r) => r.debut < fin && new Date(r.debut.getTime() + r.dureeMinutes * 60_000) > debut)) return "occupe"
  return null
}

/** Absences en cours ou à venir, pour l'affichage (jours au format AAAA-MM-JJ). */
export async function absencesAVenir(professionnelId: string) {
  const liste = await prisma.absence.findMany({
    where: { professionnelId, fin: { gte: new Date(Date.now() - JOUR_MS) } },
    orderBy: { debut: "asc" },
    take: 20,
  })
  const jour = (d: Date) => new Date(d.getTime() + 60 * 60 * 1000).toISOString().slice(0, 10)
  return liste.map((a) => ({ id: a.id, debut: jour(a.debut), fin: jour(a.fin), motif: a.motif }))
}

export type AbsenceAffichee = Awaited<ReturnType<typeof absencesAVenir>>[number]
