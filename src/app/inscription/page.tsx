import { Suspense } from "react"
import type { Metadata } from "next"

import { FormulaireInscription } from "@/components/formulaires/formulaire-inscription"
import { EnTetePage } from "@/components/site/en-tete-page"

export const metadata: Metadata = { title: "Inscription" }

export default function PageInscription() {
  return (
    <>
      <EnTetePage surtitre="Mon compte" titre="Inscription" intro="Client ou professionnel : créez votre compte en une minute." />
      <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
        <Suspense fallback={<div className="h-[36rem] animate-pulse rounded-2xl bg-muted" aria-hidden="true" />}>
          <FormulaireInscription />
        </Suspense>
      </div>
    </>
  )
}
