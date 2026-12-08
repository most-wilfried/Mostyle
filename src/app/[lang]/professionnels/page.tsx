import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"

import { RechercheProfessionnels } from "@/components/professionnels/recherche-professionnels"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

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
