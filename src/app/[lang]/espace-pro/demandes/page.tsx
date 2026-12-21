import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { BoutonFermer, BoutonRepondre } from "@/components/demandes/actions-demande"
import { PastilleStatut, ResumeDemande } from "@/components/demandes/resume-demande"
import { Chargement } from "@/components/espace/blocs"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { demandesRecues, versFil, type StatutDemande } from "@/lib/demandes"
import { exigerUtilisateur } from "@/lib/session"
import { cn } from "@/lib/utils"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).demande.recuesTitreMeta, robots: { index: false } }
}

const ONGLETS = { nouvelles: ["nouvelle"], discussion: ["en_discussion"], confirmees: ["confirmee"], fermees: ["refusee", "annulee"] } as const satisfies Record<string, readonly StatutDemande[]>
type Onglet = keyof typeof ONGLETS
const estOnglet = (v: unknown): v is Onglet => typeof v === "string" && v in ONGLETS

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function PageDemandesRecues({ searchParams }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu searchParams={searchParams} />
    </Suspense>
  )
}

async function Contenu({ searchParams }: Props) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const dm = t.demande
  const u = await exigerUtilisateur(langue, "/espace-pro/demandes", ["pro"])
  const { onglet: brut } = await searchParams
  const onglet: Onglet = estOnglet(brut) ? brut : "nouvelles"
  const toutes = await demandesRecues(u.id)
  const compte = (o: Onglet) => toutes.filter((d) => (ONGLETS[o] as readonly string[]).includes(d.statut)).length
  const liste = toutes.filter((d) => (ONGLETS[onglet] as readonly string[]).includes(d.statut))
  const date = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Douala" }).format(d)

  return (
    <>
      <EnTetePage titre={dm.recuesTitre} intro={dm.recuesIntro}>
        <Link href={lien(langue, "/espace-pro")} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-accent-strong hover:underline">
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          {t.espace.pro.titre}
        </Link>
      </EnTetePage>
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
        <nav aria-label={dm.recuesTitre} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex w-max gap-1 border-b border-border sm:w-auto">
            {(Object.keys(ONGLETS) as Onglet[]).map((o) => (
              <li key={o}>
                <Link
                  href={lien(langue, `/espace-pro/demandes${o === "nouvelles" ? "" : `?onglet=${o}`}`)}
                  aria-current={o === onglet ? "page" : undefined}
                  scroll={false}
                  className={cn(
                    "-mb-px inline-flex min-h-11 items-center gap-1.5 border-b-2 px-3 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors",
                    o === onglet ? "border-accent-strong text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {dm.onglets[o]}
                  <span className={cn("rounded-full px-2 text-[0.8125rem]", o === "nouvelles" && compte(o) > 0 ? "bg-rose-soft" : "bg-muted")}>{compte(o)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {liste.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-border p-6 text-center text-muted-foreground">{dm.videOnglet}</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {liste.map((d) => {
              const nomClient = `${d.client.prenom} ${d.client.nom}`
              const ouverte = d.statut === "nouvelle" || d.statut === "en_discussion"
              return (
                <li key={d.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky font-bold">
                        {d.client.prenom.slice(0, 1)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold">
                          <Link href={lien(langue, `/membre/${d.client.id}`)} className="hover:underline">
                            {nomClient}
                          </Link>
                        </p>
                        <p className="text-[0.8125rem] text-muted-foreground">{dm.recueLe.replace("{date}", date(d.creeLe))}</p>
                      </div>
                    </div>
                    <PastilleStatut statut={d.statut as StatutDemande} />
                  </div>
                  <ResumeDemande demande={versFil(d, langue)} />
                  <div className="mt-4 flex flex-wrap gap-2">
                    {d.statut === "nouvelle" ? (
                      <BoutonRepondre id={d.id} />
                    ) : (
                      <Button asChild variant={ouverte ? "default" : "outline"}>
                        <Link href={lien(langue, `/messages/${d.conversationId}`)}>{dm.ouvrirDiscussion}</Link>
                      </Button>
                    )}
                    {ouverte && <BoutonFermer id={d.id} role="pro" nom={nomClient} />}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </>
  )
}
