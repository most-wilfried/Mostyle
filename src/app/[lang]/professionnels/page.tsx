import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"

import { CarteProInscrit } from "@/components/professionnels/carte-pro-inscrit"
import { RechercheProfessionnels } from "@/components/professionnels/recherche-professionnels"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prosActifs } from "@/lib/pros"
import { utilisateurCourant } from "@/lib/session"
import { trierPourGenre } from "@/lib/suggestions"

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getDictionnaire()).pages.professionnels
  return { title: p.titreMeta, description: p.descriptionMeta }
}

export default async function PageProfessionnels() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.pages.professionnels
  return (
    <>
      <EnTetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <Suspense>
        <ProsInscrits />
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

/* Professionnels inscrits et actifs ; pour un client connecté, triés selon son genre. */
async function ProsInscrits() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const [moi, pros] = await Promise.all([utilisateurCourant(), prosActifs()])
  const liste = trierPourGenre(pros, moi?.genre ?? null).filter((p) => p.userId !== moi?.id)
  if (!liste.length) return null
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6">
      <h2 className="titre-section">{t.pagePro.surMostyle}</h2>
      {moi?.genre === "homme" && <p className="mt-1 text-muted-foreground">{t.espace.suggestionsTexte.homme}</p>}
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
