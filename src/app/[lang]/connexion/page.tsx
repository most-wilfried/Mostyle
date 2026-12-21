import type { Metadata } from "next"
import { Suspense } from "react"

import { FormulaireConnexion } from "@/components/formulaires/formulaire-connexion"
import { EnTetePage } from "@/components/site/en-tete-page"
import { getDictionnaire } from "@/i18n/serveur"
import { googleActif } from "@/lib/auth"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.connexion.titreMeta }
}

export default async function PageConnexion() {
  const p = (await getDictionnaire()).pages.connexion
  return (
    <>
      <EnTetePage titre={p.titre} intro={p.intro} />
      <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
        <Suspense>
          <FormulaireConnexion google={googleActif()} />
        </Suspense>
      </div>
    </>
  )
}
