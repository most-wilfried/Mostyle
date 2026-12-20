import "server-only"

import { prisma } from "@/lib/prisma"

/*
 * Chiffres du tableau de bord. Les dates sont regroupées à l'heure de Douala (UTC+1, sans heure d'été).
 * Chaque indicateur est donné pour la période choisie et pour la période d'avant, de même durée.
 */

export const PERIODES = ["7", "30", "90", "365"] as const
export type Periode = (typeof PERIODES)[number]
export const periodeValide = (p: unknown): Periode => ((PERIODES as readonly unknown[]).includes(p) ? (p as Periode) : "30")

const HEURE = 3600_000
const JOUR = 24 * HEURE
const iso = (d: Date) => d.toISOString().slice(0, 10)

function bornes(periode: Periode) {
  const local = new Date(Date.now() + HEURE)
  const aujourdhui = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate())
  const cles: string[] = []
  let debutLocal: number
  if (periode === "365") {
    debutLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - 11, 1)
    for (let i = 0; i < 12; i++) cles.push(iso(new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - 11 + i, 1))))
  } else {
    const n = Number(periode)
    debutLocal = aujourdhui - (n - 1) * JOUR
    for (let i = 0; i < n; i++) cles.push(iso(new Date(debutLocal + i * JOUR)))
  }
  const debut = new Date(debutLocal - HEURE)
  const avant = new Date(debut.getTime() - (Date.now() - debut.getTime()))
  return { debut, avant, cles, pas: periode === "365" ? "month" : "day" }
}

type Ligne = { k: string; a: number; b: number }

/** Remplit les jours (ou mois) sans donnée avec des zéros, dans l'ordre. */
const remplir = (cles: string[], lignes: Ligne[]) => {
  const m = new Map(lignes.map((l) => [l.k, l]))
  return cles.map((k) => ({ cle: k, valeurs: [m.get(k)?.a ?? 0, m.get(k)?.b ?? 0] }))
}

export async function statistiques(periode: Periode) {
  const { debut, avant, cles, pas } = bornes(periode)
  const entre = (de: Date, a?: Date) => (a ? { gte: de, lt: a } : { gte: de })
  const deuxPeriodes = async <T,>(f: (filtre: { gte: Date; lt?: Date }) => Promise<T>) => Promise.all([f(entre(debut)), f(entre(avant, debut))])
  const jour = (col: string) => `to_char(date_trunc('${pas}', ${col} + interval '1 hour'), 'YYYY-MM-DD')`

  const [
    visites,
    heures,
    pages,
    sources,
    appareils,
    inscriptions,
    essaisSerie,
    depenseSerie,
    kVisites,
    kVisiteurs,
    kComptes,
    kPros,
    kDiscussions,
    kRdv,
    kEssais,
    kDepense,
    kAvis,
    totaux,
    aTraiter,
  ] = await Promise.all([
    prisma.$queryRawUnsafe<Ligne[]>(
      `SELECT ${jour('"creeLe"')} k, count(*)::int a, count(DISTINCT visiteur)::int b FROM visite WHERE "creeLe" >= $1 GROUP BY 1`,
      debut,
    ),
    prisma.$queryRawUnsafe<{ h: number; n: number }[]>(
      `SELECT extract(hour from "creeLe" + interval '1 hour')::int h, count(*)::int n FROM visite WHERE "creeLe" >= $1 GROUP BY 1`,
      debut,
    ),
    prisma.$queryRawUnsafe<{ cle: string; n: number }[]>(
      `SELECT chemin cle, count(*)::int n FROM visite WHERE "creeLe" >= $1 GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
      debut,
    ),
    prisma.$queryRawUnsafe<{ cle: string | null; n: number }[]>(
      `SELECT source cle, count(DISTINCT visiteur)::int n FROM visite WHERE "creeLe" >= $1 GROUP BY 1 ORDER BY 2 DESC LIMIT 6`,
      debut,
    ),
    prisma.$queryRawUnsafe<{ cle: string; n: number }[]>(
      `SELECT appareil cle, count(DISTINCT visiteur)::int n FROM visite WHERE "creeLe" >= $1 GROUP BY 1 ORDER BY 2 DESC`,
      debut,
    ),
    prisma.$queryRawUnsafe<Ligne[]>(
      `SELECT ${jour('u."createdAt"')} k, (count(*) - count(p.id))::int a, count(p.id)::int b
       FROM "user" u LEFT JOIN professionnel p ON p."userId" = u.id
       WHERE u."createdAt" >= $1 AND u.role <> 'administrateur' GROUP BY 1`,
      debut,
    ),
    prisma.$queryRawUnsafe<Ligne[]>(
      `SELECT ${jour('"creeLe"')} k, count(*) FILTER (WHERE domaine = 'coiffure')::int a, count(*) FILTER (WHERE domaine = 'ongles')::int b
       FROM essai WHERE "creeLe" >= $1 GROUP BY 1`,
      debut,
    ),
    prisma.$queryRawUnsafe<Ligne[]>(
      `SELECT ${jour('"creeLe"')} k, coalesce(sum("coutMilliDollars"), 0)::int a, 0 b FROM appel_rendu WHERE "creeLe" >= $1 GROUP BY 1`,
      debut,
    ),
    deuxPeriodes((creeLe) => prisma.visite.count({ where: { creeLe } })),
    deuxPeriodes(async (f) => {
      const r = await prisma.$queryRawUnsafe<{ n: number }[]>(
        `SELECT count(DISTINCT (visiteur, date_trunc('day', "creeLe" + interval '1 hour')))::int n FROM visite WHERE "creeLe" >= $1 AND ($2::timestamp IS NULL OR "creeLe" < $2)`,
        f.gte,
        f.lt ?? null,
      )
      return r[0]?.n ?? 0
    }),
    deuxPeriodes((createdAt) => prisma.user.count({ where: { createdAt, role: { not: "administrateur" } } })),
    deuxPeriodes((creeLe) => prisma.professionnel.count({ where: { creeLe } })),
    deuxPeriodes((creeLe) => prisma.conversation.count({ where: { creeLe } })),
    deuxPeriodes((creeLe) => prisma.rendezVous.count({ where: { creeLe } })),
    deuxPeriodes((creeLe) => prisma.essai.count({ where: { creeLe } })),
    deuxPeriodes(async (creeLe) => (await prisma.appelRendu.aggregate({ where: { creeLe }, _sum: { coutMilliDollars: true } }))._sum.coutMilliDollars ?? 0),
    deuxPeriodes((creeLe) => prisma.commentaire.aggregate({ where: { creeLe, masque: false }, _count: true, _avg: { note: true } })),
    Promise.all([
      prisma.user.count({ where: { role: { not: "administrateur" } } }),
      prisma.professionnel.count({ where: { statut: "actif" } }),
      prisma.essai.count(),
      prisma.commentaire.count({ where: { masque: false } }),
    ]),
    Promise.all([prisma.professionnel.count({ where: { statut: "a_verifier" } }), prisma.signalement.count({ where: { statut: "en_attente" } })]),
  ])

  const parHeure = Array.from({ length: 24 }, (_, h) => ({ cle: String(h), valeurs: [heures.find((x) => x.h === h)?.n ?? 0] }))

  return {
    pas: pas as "day" | "month",
    visites: remplir(cles, visites),
    parHeure,
    pages,
    sources,
    appareils,
    inscriptions: remplir(cles, inscriptions),
    essais: remplir(cles, essaisSerie),
    depense: remplir(cles, depenseSerie).map((x) => ({ cle: x.cle, valeurs: [x.valeurs[0] / 1000] })),
    indicateurs: {
      visites: kVisites,
      visiteurs: kVisiteurs,
      comptes: kComptes,
      pros: kPros,
      discussions: kDiscussions,
      rdv: kRdv,
      essais: kEssais,
      depense: kDepense.map((n) => n / 1000) as [number, number],
      avis: kAvis.map((a) => a._count) as [number, number],
      noteMoyenne: kAvis.map((a) => (a._avg.note == null ? null : Math.round(a._avg.note * 10) / 10)) as [number | null, number | null],
    },
    totaux: { comptes: totaux[0], prosActifs: totaux[1], essais: totaux[2], avis: totaux[3] },
    aTraiter: { pros: aTraiter[0], signalements: aTraiter[1] },
  }
}

export type Statistiques = Awaited<ReturnType<typeof statistiques>>
