import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"

import { simulerPaiement } from "@/app/actions/paiements"
import { Chargement } from "@/components/espace/blocs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prestataireActif } from "@/lib/paiements"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { fcfa } from "@/lib/site"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).paiements.simule.titreMeta, robots: { index: false } }
}

export default function PagePaiementSimule({ params }: PageProps<"/[lang]/paiement/simule/[id]">) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu params={params} />
    </Suspense>
  )
}

/* Remplace la page de Fapshi pendant le développement. Introuvable dès qu'un vrai prestataire est actif. */
async function Contenu({ params }: { params: PageProps<"/[lang]/paiement/simule/[id]">["params"] }) {
  const { id } = await params
  const langue = await getLangue()
  const t = await getDictionnaire()
  const s = t.paiements.simule
  const u = await exigerUtilisateur(langue, `/paiement/simule/${id}`)
  if (prestataireActif() !== "simule") notFound()
  const p = await prisma.paiement.findUnique({ where: { id } })
  if (!p || p.userId !== u.id || p.prestataire !== "simule") notFound()
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <form action={simulerPaiement} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">{s.titre}</h1>
          <Badge variant="simulation">{t.paiements.statuts.en_attente}</Badge>
        </div>
        <p className="text-[0.9375rem] text-muted-foreground">{s.texte}</p>
        <p className="text-[0.9375rem]">
          {s.montant} : <span className="font-bold">{fcfa(p.montant, langue)}</span>
        </p>
        <fieldset>
          <legend className="text-[0.9375rem] font-semibold">{s.moyen}</legend>
          <div className="mt-2 grid gap-2">
            {(["mobile money", "orange money"] as const).map((m, i) => (
              <label key={m} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 text-[0.9375rem]">
                <input type="radio" name="moyen" value={m} defaultChecked={i === 0} className="size-5 accent-accent-strong" />
                {t.paiements.moyensNoms[m]}
              </label>
            ))}
          </div>
        </fieldset>
        <input type="hidden" name="id" value={p.id} />
        <input type="hidden" name="langue" value={langue} />
        <div className="flex flex-col gap-2">
          <Button type="submit" name="resultat" value="reussi">
            {s.reussir}
          </Button>
          <Button type="submit" name="resultat" value="echoue" variant="outline">
            {s.echouer}
          </Button>
        </div>
      </form>
    </div>
  )
}
