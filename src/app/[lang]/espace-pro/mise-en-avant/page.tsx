import type { Metadata } from "next"
import { Suspense } from "react"
import { CheckCircle2Icon, SmartphoneIcon } from "lucide-react"

import { acheterMiseEnAvant } from "@/app/actions/paiements"
import { Bloc, Chargement } from "@/components/espace/blocs"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { OFFRES_MISE_EN_AVANT } from "@/data/offres"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prestataireActif, type StatutPaiement } from "@/lib/paiements"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { fcfa } from "@/lib/site"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).paiements.titreMeta, robots: { index: false } }
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function PageMiseEnAvant({ searchParams }: Props) {
  const t = await getDictionnaire()
  return (
    <>
      <EnTetePage titre={t.paiements.titre} intro={t.paiements.intro} />
      <Suspense fallback={<Chargement />}>
        <Contenu searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function Contenu({ searchParams }: Props) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.paiements
  const u = await exigerUtilisateur(langue, "/espace-pro/mise-en-avant", ["pro"])
  const pro = u.professionnel!
  const { erreur } = await searchParams
  const [fiche, paiements] = await Promise.all([
    prisma.professionnel.findUnique({ where: { id: pro.id }, select: { misEnAvantJusquau: true } }),
    prisma.paiement.findMany({ where: { userId: u.id }, orderBy: { creeLe: "desc" }, take: 10 }),
  ])
  const locale = langue === "fr" ? "fr-FR" : "en-GB"
  const jour = (d: Date) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Douala" }).format(d)
  const fin = fiche?.misEnAvantJusquau && fiche.misEnAvantJusquau > new Date() ? fiche.misEnAvantJusquau : null
  const actif = pro.statut === "actif"
  const simule = prestataireActif() === "simule"

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-5 px-4 py-8 sm:px-6">
      <p role="status" className="flex items-start gap-2 rounded-xl border border-border bg-card px-4 py-3 text-[0.9375rem]">
        {fin && <CheckCircle2Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-strong" />}
        {fin ? p.actifJusquau.replace("{date}", jour(fin)) : p.inactif}
      </p>
      {erreur && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[0.9375rem] font-medium text-destructive">
          {p.erreur}
        </p>
      )}
      {simule && <p className="rounded-xl border border-border bg-sky px-4 py-2.5 text-[0.9375rem]">{p.simulationNote}</p>}

      {actif ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {OFFRES_MISE_EN_AVANT.map((o) => {
            const prix = fcfa(o.prix, langue)
            return (
              <li key={o.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
                <p className="text-lg font-bold">{p.offre.replace("{jours}", String(o.jours))}</p>
                <p className="text-2xl font-bold">{prix}</p>
                <form action={acheterMiseEnAvant} className="mt-auto">
                  <input type="hidden" name="offre" value={o.id} />
                  <input type="hidden" name="langue" value={langue} />
                  <Button type="submit" className="w-full" aria-label={p.payerAria.replace("{prix}", prix).replace("{jours}", String(o.jours))}>
                    <SmartphoneIcon aria-hidden="true" />
                    {p.payer.replace("{prix}", prix)}
                  </Button>
                </form>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-border bg-card px-4 py-3 text-[0.9375rem]">{p.nonActif}</p>
      )}
      <div className="space-y-1 text-sm text-muted-foreground">
        <p>{p.moyens}</p>
        <p>{p.cumul}</p>
        <p>{p.exemplePrix}</p>
      </div>

      <Bloc titre={p.historique}>
        {paiements.length === 0 ? (
          <p className="text-[0.9375rem] text-muted-foreground">{p.aucunPaiement}</p>
        ) : (
          <ul className="divide-y divide-border">
            {paiements.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[0.9375rem]">
                <span>
                  <span className="font-semibold">{fcfa(x.montant, langue)}</span>
                  <span className="text-muted-foreground"> · {jour(x.creeLe)}</span>
                  {x.moyen && <span className="text-muted-foreground"> · {p.moyensNoms[x.moyen as keyof typeof p.moyensNoms] ?? x.moyen}</span>}
                </span>
                <Badge variant={x.statut === "reussi" ? "fixe" : "outline"}>{p.statuts[x.statut as StatutPaiement] ?? x.statut}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Bloc>
    </div>
  )
}
