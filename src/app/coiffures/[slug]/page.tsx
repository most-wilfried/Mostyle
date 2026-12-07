import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ClockIcon, ScanFaceIcon, SparklesIcon, UsersIcon } from "lucide-react"

import { Portrait } from "@/components/illustrations/portrait"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { COIFFURES, formaterDuree, LIBELLE_UNIVERS, trouverCoiffure } from "@/data/coiffures"
import { fourchetteFcfa } from "@/lib/site"

export function generateStaticParams() {
  return COIFFURES.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: PageProps<"/coiffures/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const coiffure = trouverCoiffure(slug)
  return coiffure ? { title: coiffure.nom, description: coiffure.resume } : {}
}

export default function FicheCoiffure({ params }: PageProps<"/coiffures/[slug]">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Button asChild variant="ghost" className="-ml-3">
        <Link href="/coiffures">
          <ArrowLeftIcon aria-hidden="true" />
          Toutes les coiffures
        </Link>
      </Button>
      <Suspense fallback={<FicheSquelette />}>
        <Fiche params={params} />
      </Suspense>
    </div>
  )
}

function FicheSquelette() {
  return (
    <div aria-hidden="true" className="mt-4 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
      <div className="aspect-[6/7] w-full animate-pulse rounded-3xl bg-muted" />
      <div className="space-y-4">
        <div className="h-7 w-24 animate-pulse rounded-full bg-muted" />
        <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-muted" />
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  )
}

async function Fiche({ params }: { params: PageProps<"/coiffures/[slug]">["params"] }) {
  const { slug } = await params
  const coiffure = trouverCoiffure(slug)
  if (!coiffure) notFound()

  return (
      <div className="mt-4 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <div className="overflow-hidden rounded-3xl border border-border shadow-lift">
          <Portrait {...coiffure.illustration} titre={`Illustration : ${coiffure.nom}`} className="aspect-[6/7] w-full" />
        </div>
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{LIBELLE_UNIVERS[coiffure.univers]}</Badge>
            <Badge variant="exemple">Fiche d&apos;exemple</Badge>
          </div>
          <h1 className="titre-hero mt-3">{coiffure.nom}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{coiffure.resume}</p>

          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-sky p-4">
              <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <ClockIcon aria-hidden="true" className="size-4" />
                Durée
              </dt>
              <dd className="mt-1 text-lg font-bold">Environ {formaterDuree(coiffure.duree)}</dd>
            </div>
            <div className="rounded-2xl bg-rose-soft p-4">
              <dt className="text-sm text-muted-foreground">Main-d&apos;œuvre indicative</dt>
              <dd className="mt-1 text-lg font-bold">
                {fourchetteFcfa(coiffure.prixMin, coiffure.prixMax)}
              </dd>
            </div>
            <div className="col-span-2 rounded-2xl bg-mint/60 p-4">
              <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <SparklesIcon aria-hidden="true" className="size-4" />
                Entretien
              </dt>
              <dd className="mt-1">{coiffure.entretien}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[0.8125rem] text-muted-foreground">
            Chaque professionnel fixe son prix. Mèches et déplacement sont comptés à part.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/essai">
                <ScanFaceIcon aria-hidden="true" />
                Essayer cette coiffure
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/professionnels">
                <UsersIcon aria-hidden="true" />
                Trouver un professionnel
              </Link>
            </Button>
          </div>
        </div>
      </div>
  )
}
