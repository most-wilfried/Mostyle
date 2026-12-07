import type { Metadata } from "next"
import Link from "next/link"

import { Vetement, type TypeVetement } from "@/components/illustrations/vetement"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Vêtements" }

const EXEMPLES: { type: TypeVetement; nom: string; fond: string }[] = [
  { type: "chemise", nom: "Chemise en wax", fond: "bg-sky" },
  { type: "robe", nom: "Robe évasée", fond: "bg-rose-soft" },
  { type: "tshirt", nom: "T-shirt", fond: "bg-mint/60" },
]

export default function PageVetements() {
  return (
    <>
      <EnTetePage surtitre="Univers" titre="Vêtements" intro="Bientôt, vous pourrez voir une tenue portée sur votre silhouette avant un achat éventuel. Cet espace n'est pas encore ouvert.">
        <Badge variant="bientot" className="mt-4">
          Bientôt
        </Badge>
      </EnTetePage>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="titre-section">Quelques exemples de ce qui viendra</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-3">
          {EXEMPLES.map((e) => (
            <li key={e.nom} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
              <div className={`flex h-56 items-center justify-center p-6 ${e.fond}`}>
                <Vetement type={e.type} className="h-full" />
              </div>
              <p className="p-4 font-bold">{e.nom}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[0.9375rem] text-muted-foreground">Aucun essai de vêtement n&apos;est proposé pour l&apos;instant.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/coiffures">Découvrir les coiffures en attendant</Link>
        </Button>
      </div>
    </>
  )
}
