import { COIFFURES } from "@/data/coiffures"
import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

/* Nombre de « J'aime » par coiffure, et ceux de la personne connectée. */
export async function GET() {
  const [groupes, u] = await Promise.all([prisma.jaimeCoiffure.groupBy({ by: ["coiffure"], _count: { _all: true } }), utilisateurCourant()])
  const slugs = new Set(COIFFURES.map((c) => c.slug))
  const compteurs = Object.fromEntries(groupes.filter((g) => slugs.has(g.coiffure)).map((g) => [g.coiffure, g._count._all]))
  const miens = u ? (await prisma.jaimeCoiffure.findMany({ where: { userId: u.id }, select: { coiffure: true } })).map((j) => j.coiffure) : []
  return Response.json({ compteurs, miens, connecte: !!u }, { headers: { "Cache-Control": "private, no-store" } })
}
