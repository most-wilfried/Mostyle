import type { Metadata } from "next"

import { FormulaireConnexion } from "@/components/formulaires/formulaire-connexion"
import { EnTetePage } from "@/components/site/en-tete-page"

export const metadata: Metadata = { title: "Connexion" }

export default function PageConnexion() {
  return (
    <>
      <EnTetePage surtitre="Mon compte" titre="Connexion" intro="Retrouvez vos essais, vos favoris et vos demandes." />
      <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
        <FormulaireConnexion />
      </div>
    </>
  )
}
