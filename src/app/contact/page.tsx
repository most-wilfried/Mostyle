import type { Metadata } from "next"

import { FormulaireContact } from "@/components/formulaires/formulaire-contact"
import { EnTetePage } from "@/components/site/en-tete-page"

export const metadata: Metadata = { title: "Contact" }

export default function PageContact() {
  return (
    <>
      <EnTetePage surtitre="Aide" titre="Nous écrire" intro="Une question, une idée, ou vous êtes professionnel et voulez participer au lancement ?" />
      <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
        <FormulaireContact />
      </div>
    </>
  )
}
