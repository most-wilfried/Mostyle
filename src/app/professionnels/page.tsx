import type { Metadata } from "next"
import Link from "next/link"

import { CarteProfessionnel } from "@/components/professionnels/carte-professionnel"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { PROFESSIONNELS } from "@/data/professionnels"

export const metadata: Metadata = {
  title: "Professionnels",
  description: "Coiffeurs, barbiers, manucures et esthéticiennes : travaux, quartier et prix de la main-d'œuvre.",
}

export default function PageProfessionnels() {
  return (
    <>
      <EnTetePage
        surtitre="Vitrine"
        titre="Les professionnels"
        intro="Coiffure, barbier, manucure, esthétique. Les profils ci-dessous sont des exemples fictifs : la vitrine ouvrira avec de vrais professionnels."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROFESSIONNELS.map((pro) => (
            <li key={pro.id}>
              <CarteProfessionnel pro={pro} />
            </li>
          ))}
        </ul>
        <div className="mt-10 rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
          <p className="text-lg font-bold">Vous êtes professionnel ?</p>
          <p className="mt-1 text-muted-foreground">Préparez votre vitrine pour être parmi les premiers visibles.</p>
          <Button asChild className="mt-4">
            <Link href="/inscription?role=professionnel">Créer mon profil professionnel</Link>
          </Button>
        </div>
      </div>
    </>
  )
}
