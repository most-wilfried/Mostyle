import "server-only"

import { positionApprochee, RAYON_RECHERCHE_KM, type Point } from "@/data/quartiers"
import { prisma } from "@/lib/prisma"

/*
 * Recherche par proximité (PostGIS). La position d'un(e) professionnel(le) n'est jamais
 * renvoyée au navigateur : seule une distance arrondie sort de ce fichier.
 */

/** Enregistre la position d'un profil. GPS arrondi à environ 100 m : assez pour trier, pas pour retrouver une porte. */
export async function enregistrerPosition(proId: string, point: Point | null, precise: boolean) {
  if (!point) {
    await prisma.$executeRaw`UPDATE "professionnel" SET "position" = NULL, "positionPrecise" = false WHERE "id" = ${proId}`
    return
  }
  const arrondi = (n: number) => Math.round(n * 1000) / 1000
  await prisma.$executeRaw`
    UPDATE "professionnel"
    SET "position" = ST_SetSRID(ST_MakePoint(${arrondi(point.lng)}::float8, ${arrondi(point.lat)}::float8), 4326)::geography,
        "positionPrecise" = ${precise}
    WHERE "id" = ${proId}`
}

/** Place un profil au centre de son quartier (ou de sa ville), sans écraser une position GPS. */
export async function placerSelonQuartier(proId: string, ville: string, quartier: string) {
  const pro = await prisma.professionnel.findUnique({ where: { id: proId }, select: { positionPrecise: true } })
  if (pro?.positionPrecise) return
  await enregistrerPosition(proId, positionApprochee(ville, quartier), false)
}

/**
 * Distance (en km) entre l'origine et chaque profil actif placé dans le rayon de recherche.
 * ST_DWithin utilise l'index GIST de la colonne « position ».
 */
export async function distancesDepuis(origine: Point): Promise<Map<string, { km: number; rayonKm: number }>> {
  const lignes = await prisma.$queryRaw<{ userId: string; km: number; rayonKm: number }[]>`
    WITH o AS (SELECT ST_SetSRID(ST_MakePoint(${origine.lng}::float8, ${origine.lat}::float8), 4326)::geography AS g)
    SELECT p."userId", ST_Distance(p."position", o.g) / 1000 AS km, p."rayonKm"
    FROM "professionnel" p, o
    WHERE p."statut" = 'actif' AND p."position" IS NOT NULL
      AND ST_DWithin(p."position", o.g, ${RAYON_RECHERCHE_KM * 1000}::float8)`
  return new Map(lignes.map((l) => [l.userId, { km: Number(l.km), rayonKm: l.rayonKm }]))
}

/** Profil du professionnel : sa position est-elle placée, et comment ? (pour l'éditeur) */
export async function etatPosition(proId: string): Promise<"gps" | "quartier" | "aucune"> {
  const [l] = await prisma.$queryRaw<{ placee: boolean; precise: boolean }[]>`
    SELECT "position" IS NOT NULL AS placee, "positionPrecise" AS precise FROM "professionnel" WHERE "id" = ${proId}`
  if (!l?.placee) return "aucune"
  return l.precise ? "gps" : "quartier"
}
