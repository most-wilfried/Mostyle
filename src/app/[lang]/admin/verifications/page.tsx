import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"

import { Chargement } from "@/components/espace/blocs"
import type { Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { cn } from "@/lib/utils"
import { purgerPiecesExpirees } from "@/lib/verification"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).verification.admin.titreMeta, robots: { index: false } }
}

const ONGLETS = ["envoye", "a_completer", "valide", "refuse", "brouillon"] as const
type Onglet = (typeof ONGLETS)[number]
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function AdminVerifications({ searchParams }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu searchParams={searchParams} />
    </Suspense>
  )
}

async function Contenu({ searchParams }: Props) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const a = t.verification.admin
  await exigerUtilisateur(langue, "/admin/verifications", ["admin"])
  await purgerPiecesExpirees()
  const { statut } = await searchParams
  const onglet: Onglet = (ONGLETS as readonly string[]).includes(String(statut)) ? (statut as Onglet) : "envoye"
  const [comptes, dossiers] = await Promise.all([
    prisma.dossierVerification.groupBy({ by: ["statut"], _count: true }),
    prisma.dossierVerification.findMany({
      where: { statut: onglet },
      orderBy: onglet === "envoye" ? { envoyeLe: "asc" } : { majLe: "desc" },
      take: 200,
      include: { professionnel: { include: { user: { select: { prenom: true, nom: true, email: true } } } }, _count: { select: { messages: { where: { equipe: false, luLe: null } } } } },
    }),
  ])
  const nombre = (s: Onglet) => comptes.find((c) => c.statut === s)?._count ?? 0
  const date = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Douala" }).format(d)

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold">{a.titre}</h1>
        <p className="mt-1 text-muted-foreground">{a.intro}</p>
      </div>
      <nav aria-label={a.titre} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-1 border-b border-border sm:w-auto">
          {ONGLETS.map((o) => (
            <li key={o}>
              <Link
                href={lien(langue, `/admin/verifications${o === "envoye" ? "" : `?statut=${o}`}`)}
                aria-current={o === onglet ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex min-h-11 items-center gap-1.5 border-b-2 px-3 text-[0.9375rem] font-semibold whitespace-nowrap",
                  o === onglet ? "border-accent-strong text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {a.onglets[o]}
                <span className={cn("rounded-full px-2 text-[0.8125rem]", o === "envoye" && nombre(o) > 0 ? "bg-rose-soft" : "bg-muted")}>{nombre(o)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {dossiers.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-muted-foreground">{a.aucun}</p>
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {dossiers.map((d) => {
            const p = d.professionnel
            return (
              <li key={d.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {p.nomSalon ?? `${p.user.prenom} ${p.user.nom}`}
                    {d._count.messages > 0 && <span className="ml-2 rounded-full bg-rose-soft px-2 text-[0.8125rem]">{d._count.messages}</span>}
                  </p>
                  <p className="text-[0.875rem] break-words text-muted-foreground">
                    {p.user.email} · {p.services.map((s) => t.services.noms[s as Service] ?? s).join(", ")} · {p.ville}
                  </p>
                  {d.envoyeLe && <p className="text-[0.8125rem] text-muted-foreground">{a.envoyeLe.replace("{date}", date(d.envoyeLe))}</p>}
                </div>
                <Link
                  href={lien(langue, `/admin/verifications/${d.id}`)}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-border px-4 font-semibold hover:bg-muted"
                >
                  {a.ouvrir}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
