import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"

import { Bloc, Chargement } from "@/components/espace/blocs"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).journal.titre, robots: { index: false } }
}

export default function Journal() {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu />
    </Suspense>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const j = t.journal
  await exigerUtilisateur(langue, "/admin/journal", ["admin"])
  const lignes = await prisma.journalAdmin.findMany({ orderBy: { creeLe: "desc" }, take: 200 })
  const existants = new Set(
    (await prisma.user.findMany({ where: { id: { in: lignes.map((l) => l.cibleId).filter((x): x is string => !!x) } }, select: { id: true } })).map((u) => u.id),
  )
  const quand = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "medium", timeStyle: "short" }).format(d)
  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold">{j.titre}</h1>
        <p className="mt-1 text-muted-foreground">{j.intro}</p>
      </div>
      <Bloc titre={`${j.titre} (${lignes.length})`}>
        {lignes.length ? (
          <ol className="divide-y divide-border">
            {lignes.map((l) => {
              const action = j.actions[l.action as keyof typeof j.actions] ?? l.action
              const sansCible = l.action === "connexion" || l.action === "deux_facteurs" || l.action === "codes_secours"
              return (
                <li key={l.id} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <p className="min-w-0 text-[0.9375rem] break-words">
                    <span className="font-semibold">{l.auteurNom}</span> {action}
                    {!sansCible && l.cibleNom && (
                      <>
                        {" "}
                        {l.cibleId && existants.has(l.cibleId) ? (
                          <Link href={lien(langue, `/admin/utilisateurs/${l.cibleId}`)} className="font-semibold underline">
                            {l.cibleNom}
                          </Link>
                        ) : (
                          <span className="font-semibold">{l.cibleNom}</span>
                        )}
                      </>
                    )}
                    {l.detail && <span className="text-muted-foreground"> · {l.detail}</span>}
                  </p>
                  <time dateTime={l.creeLe.toISOString()} className="shrink-0 text-[0.8125rem] text-muted-foreground">
                    {quand(l.creeLe)}
                  </time>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="text-muted-foreground">{j.aucun}</p>
        )}
        {lignes.length === 200 && <p className="mt-3 text-[0.875rem] text-muted-foreground">{j.plus}</p>}
      </Bloc>
    </div>
  )
}
