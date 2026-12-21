import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"

import { CarteProInscrit } from "@/components/professionnels/carte-pro-inscrit"
import { RechercheProfessionnels } from "@/components/professionnels/recherche-professionnels"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { estService, estSpecialite, type Specialite } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prosActifs } from "@/lib/pros"
import { utilisateurCourant } from "@/lib/session"
import { trierPourGenre } from "@/lib/suggestions"

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getDictionnaire()).pages.professionnels
  return { title: p.titreMeta, description: p.descriptionMeta }
}

export default async function PageProfessionnels({ searchParams }: PageProps<"/[lang]/professionnels">) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.pages.professionnels
  return (
    <>
      <EnTetePage titre={p.titre} intro={p.intro} />
      <Suspense>
        <ProsInscrits searchParams={searchParams} />
      </Suspense>
      <Suspense>
        <RechercheProfessionnels />
      </Suspense>
      <div className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
          <p className="text-lg font-bold">{p.encartTitre}</p>
          <p className="mt-1 text-muted-foreground">{p.encartTexte}</p>
          <Button asChild className="mt-4">
            <Link href={lien(langue, "/inscription?role=professionnel")}>{t.espacePro.bouton}</Link>
          </Button>
        </div>
      </div>
    </>
  )
}

/*
 * Professionnels inscrits et actifs ; pour un client connecté, triés selon son genre.
 * ?service= garde ceux et celles qui proposent la prestation ; ?specialite= montre d'abord les spécialistes.
 */
async function ProsInscrits({ searchParams }: { searchParams: PageProps<"/[lang]/professionnels">["searchParams"] }) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const params = await searchParams
  const brut = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  const service = estService(brut(params.service)) ? brut(params.service)! : null
  const specialite = estSpecialite(brut(params.specialite)) ? (brut(params.specialite) as Specialite) : null
  const [moi, pros] = await Promise.all([utilisateurCourant(), prosActifs()])
  let liste = trierPourGenre(pros, moi?.genre ?? null).filter((p) => p.userId !== moi?.id)
  if (service) liste = liste.filter((p) => p.services.includes(service))
  // Tri stable : les spécialistes passent devant, l'ordre reste le même entre eux.
  if (specialite) liste = [...liste.filter((p) => p.specialites.includes(specialite)), ...liste.filter((p) => !p.specialites.includes(specialite))]
  if (!liste.length) return null
  const sp = t.specialites
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6">
      <h2 className="titre-section">{t.pagePro.surMostyle}</h2>
      {moi?.genre === "homme" && <p className="mt-1 text-muted-foreground">{t.espace.suggestionsTexte.homme}</p>}
      {specialite && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-[0.9375rem]">
            <span className="font-semibold">{sp.filtre.replace("{specialite}", sp.noms[specialite])}</span>
            <span className="text-muted-foreground"> · {sp.filtreTexte}</span>
          </p>
          <Link
            href={lien(langue, service ? `/professionnels?service=${service}` : "/professionnels")}
            scroll={false}
            className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-accent-strong underline-offset-4 hover:underline"
          >
            {sp.retirerFiltre}
          </Link>
        </div>
      )}
      <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {liste.map((p) => (
          <li key={p.userId}>
            <CarteProInscrit pro={p} langue={langue} t={t} />
          </li>
        ))}
      </ul>
    </section>
  )
}
