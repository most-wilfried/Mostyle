import { Suspense } from "react"
import type { Metadata } from "next"

import { Catalogue, CatalogueStatique } from "@/components/coiffures/catalogue"
import { EnTetePage } from "@/components/site/en-tete-page"

export const metadata: Metadata = {
  title: "Coiffures",
  description: "Coiffures homme et femme : tresses, vanilles, dégradés, locks, afro… avec durée et prix indicatif de main-d'œuvre.",
}

export default function PageCoiffures() {
  return (
    <>
      <EnTetePage surtitre="Catalogue" titre="Toutes les coiffures" intro="Cherchez un modèle par son nom, puis ouvrez sa fiche pour l'essayer ou trouver un professionnel." />
      <Suspense fallback={<CatalogueStatique />}>
        <Catalogue />
      </Suspense>
    </>
  )
}
