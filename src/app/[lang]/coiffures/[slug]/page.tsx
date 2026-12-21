import { Suspense } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ClockIcon, DropletsIcon, ScanFaceIcon, UsersIcon } from "lucide-react"

import { BoutonJaime } from "@/components/coiffures/jaimes"
import { VisuelCoiffure } from "@/components/coiffures/visuel-coiffure"
import { VisionneuseVues } from "@/components/vues/visionneuse-vues"
import { serviceDeSpecialite, vuesPour } from "@/data/services"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { COIFFURES, formaterDuree, specialiteDeCoiffure, trouverCoiffure } from "@/data/coiffures"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { fourchetteFcfa } from "@/lib/site"

export function generateStaticParams() {
  return COIFFURES.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: PageProps<"/[lang]/coiffures/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const coiffure = trouverCoiffure(slug, await getLangue())
  return coiffure ? { title: coiffure.nom, description: coiffure.resume } : {}
}

export default async function FicheCoiffure({ params }: PageProps<"/[lang]/coiffures/[slug]">) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Button asChild variant="ghost" className="-ml-3">
        <Link href={lien(langue, "/coiffures")}>
          <ArrowLeftIcon aria-hidden="true" />
          {t.pages.fiche.retour}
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

async function Fiche({ params }: { params: PageProps<"/[lang]/coiffures/[slug]">["params"] }) {
  const { slug } = await params
  const langue = await getLangue()
  const t = await getDictionnaire()
  const f = t.pages.fiche
  const coiffure = trouverCoiffure(slug, langue)
  if (!coiffure) notFound()

  return (
      <div className="mt-4 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <div className="overflow-hidden rounded-3xl border border-border shadow-lift">
          <VisionneuseVues
            alt={coiffure.nom}
            className="rounded-none border-0"
            vues={vuesPour("coiffure").map((vue) => ({ vue }))}
            rendu={{
              face: (
                <VisuelCoiffure
                  coiffure={coiffure}
                  alt={coiffure.photo ? coiffure.nom : `${t.coiffures.illustration} ${coiffure.nom}`}
                  sizes="(min-width: 768px) 560px, 100vw"
                  prioritaire
                  className="h-full w-full"
                />
              ),
            }}
          />
          {coiffure.photo?.autres && (
            <ul className="grid grid-cols-3 gap-2 bg-card p-2">
              {coiffure.photo.autres.map((p, k) => (
                <li key={p.fichier} className="relative overflow-hidden rounded-md">
                  <Image
                    src={`/coiffures/${p.fichier}`}
                    alt={`${coiffure.nom} (${k + 2})`}
                    width={p.largeur}
                    height={p.hauteur}
                    sizes="(min-width: 768px) 180px, 33vw"
                    className="aspect-[6/7] w-full object-cover"
                  />
                  <a
                    href={p.lien}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-x-0 bottom-0 truncate bg-foreground/65 px-1.5 py-1 text-[0.8125rem] text-background hover:underline"
                  >
                    {p.auteur}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{coiffure.univers === "homme" ? t.coiffures.homme : t.coiffures.femme}</Badge>
            <Badge variant="exemple">{f.ficheExemple}</Badge>
          </div>
          <div className="mt-3 flex items-start justify-between gap-3">
            <h1 className="titre-page">{coiffure.nom}</h1>
            <BoutonJaime slug={coiffure.slug} nom={coiffure.nom} className="mt-1 shrink-0" />
          </div>
          <p className="mt-3 text-lg text-muted-foreground">{coiffure.resume}</p>

          <dl className="mt-6 grid grid-cols-2 border-y border-border">
            <div className="py-4 pr-4">
              <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <ClockIcon aria-hidden="true" className="size-4" />
                {f.duree}
              </dt>
              <dd className="mt-1 text-lg font-bold">
                {f.environ} {formaterDuree(coiffure.duree)}
              </dd>
            </div>
            <div className="border-l border-border py-4 pl-4">
              <dt className="text-sm text-muted-foreground">{f.prix}</dt>
              <dd className="mt-1 text-lg font-bold">
                {fourchetteFcfa(coiffure.prixMin, coiffure.prixMax, langue)}
              </dd>
            </div>
            <div className="col-span-2 border-t border-border py-4">
              <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <DropletsIcon aria-hidden="true" className="size-4" />
                {f.entretien}
              </dt>
              <dd className="mt-1">{coiffure.entretien}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[0.8125rem] text-muted-foreground">
            {f.note}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={lien(langue, `/essai?coiffure=${coiffure.slug}`)}>
                <ScanFaceIcon aria-hidden="true" />
                {f.essayer}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={lien(langue, lienPros(coiffure.slug))}>
                <UsersIcon aria-hidden="true" />
                {f.trouver}
              </Link>
            </Button>
          </div>
        </div>
      </div>
  )
}

/* Lien vers les professionnel(le)s : ceux et celles qui pratiquent ce type de coiffure d'abord. */
function lienPros(slug: string) {
  const sp = specialiteDeCoiffure(slug)
  return sp ? `/professionnels?service=${serviceDeSpecialite(sp)}&specialite=${sp}` : "/professionnels?service=coiffure"
}
