import { Suspense } from "react"
import type { Metadata } from "next"

import { Catalogue, CatalogueStatique } from "@/components/coiffures/catalogue"
import { EnTetePage } from "@/components/site/en-tete-page"
import { getDictionnaire } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getDictionnaire()).pages.coiffures
  return { title: p.titreMeta, description: p.descriptionMeta }
}

export default async function PageCoiffures() {
  const p = (await getDictionnaire()).pages.coiffures
  return (
    <>
      <EnTetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <Suspense fallback={<CatalogueStatique />}>
        <Catalogue />
      </Suspense>
    </>
  )
}
