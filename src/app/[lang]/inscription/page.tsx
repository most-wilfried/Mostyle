import { Suspense } from "react"
import type { Metadata } from "next"

import { FormulaireInscription } from "@/components/formulaires/formulaire-inscription"
import { EnTetePage } from "@/components/site/en-tete-page"
import { getDictionnaire } from "@/i18n/serveur"
import { googleActif } from "@/lib/auth"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.inscription.titreMeta }
}

export default async function PageInscription() {
  const p = (await getDictionnaire()).pages.inscription
  return (
    <>
      <EnTetePage titre={p.titre} intro={p.intro} />
      <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
        <Suspense fallback={<div className="h-[36rem] animate-pulse rounded-2xl bg-muted" aria-hidden="true" />}>
          <FormulaireInscription google={googleActif()} />
        </Suspense>
      </div>
    </>
  )
}
