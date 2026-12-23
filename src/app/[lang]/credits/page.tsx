import type { Metadata } from "next"
import { Suspense } from "react"
import { SmartphoneIcon, WalletIcon } from "lucide-react"

import { rechargerCredits } from "@/app/actions/paiements"
import { Bloc, Chargement } from "@/components/espace/blocs"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RECHARGES_ESSAIS } from "@/data/offres"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { ESSAIS_GRATUITS } from "@/lib/essais"
import { prestataireActif, type StatutPaiement } from "@/lib/paiements"
import { PRIX_ESSAI } from "@/lib/prix-essais"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { fcfa } from "@/lib/site"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).credits.titreMeta, robots: { index: false } }
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function PageCredits({ searchParams }: Props) {
  const t = await getDictionnaire()
  return (
    <>
      <EnTetePage titre={t.credits.titre} intro={t.credits.intro} />
      <Suspense fallback={<Chargement />}>
        <Contenu searchParams={searchParams} />
      </Suspense>
    </>
  )
}

/* Crédits d'essai : ouverts à tout compte connecté, client ou professionnel(le). */
async function Contenu({ searchParams }: Props) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const c = t.credits
  const p = t.paiements
  const u = await exigerUtilisateur(langue, "/credits")
  const { erreur } = await searchParams
  const [compte, paiements] = await Promise.all([
    prisma.user.findUnique({ where: { id: u.id }, select: { soldeEssais: true } }),
    prisma.paiement.findMany({ where: { userId: u.id, objet: "recharge_essais" }, orderBy: { creeLe: "desc" }, take: 10 }),
  ])
  const jour = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Douala" }).format(d)
  const prix = (n: number) => fcfa(n, langue)

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-5 px-4 py-8 sm:px-6">
      <p role="status" className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-lg">
        <WalletIcon aria-hidden="true" className="size-5 shrink-0 text-accent-strong" />
        {c.solde} <span className="font-bold">{prix(compte?.soldeEssais ?? 0)}</span>
      </p>
      {erreur && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[0.9375rem] font-medium text-destructive">
          {p.erreur}
        </p>
      )}
      {prestataireActif() === "simule" && <p className="rounded-xl border border-border bg-sky px-4 py-2.5 text-[0.9375rem]">{p.simulationNote}</p>}

      <ul className="grid gap-4 sm:grid-cols-3">
        {RECHARGES_ESSAIS.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="text-2xl font-bold">{prix(r.montant)}</p>
            <p className="text-sm text-muted-foreground">{c.equivaut.replace("{n}", String(Math.floor(r.montant / PRIX_ESSAI.coiffure)))}</p>
            <form action={rechargerCredits} className="mt-auto">
              <input type="hidden" name="offre" value={r.id} />
              <input type="hidden" name="langue" value={langue} />
              <Button type="submit" className="w-full" aria-label={c.rechargerAria.replace("{prix}", prix(r.montant))}>
                <SmartphoneIcon aria-hidden="true" />
                {c.recharger}
              </Button>
            </form>
          </li>
        ))}
      </ul>

      <div className="space-y-1 text-sm text-muted-foreground">
        <p>{c.gratuits.replace("{coiffure}", String(ESSAIS_GRATUITS.coiffure)).replace("{ongles}", String(ESSAIS_GRATUITS.ongles))}</p>
        <p>{c.tarifs.replace("{coiffure}", prix(PRIX_ESSAI.coiffure)).replace("{vues}", prix(PRIX_ESSAI.coiffureVues)).replace("{ongles}", prix(PRIX_ESSAI.ongles))}</p>
        <p>{c.rembourse}</p>
        <p>{p.moyens}</p>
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
                  <span className="font-semibold">{prix(x.montant)}</span>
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
