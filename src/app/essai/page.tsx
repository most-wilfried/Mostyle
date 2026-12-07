import type { Metadata } from "next"
import Link from "next/link"
import { CameraIcon, ShieldCheckIcon, SparklesIcon, TrashIcon } from "lucide-react"

import { Portrait } from "@/components/illustrations/portrait"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Essayer avec ma photo" }

const ENGAGEMENTS = [
  { icone: ShieldCheckIcon, texte: "Votre accord sera demandé avant tout envoi de photo." },
  { icone: SparklesIcon, texte: "Chaque résultat portera la mention « Simulation »." },
  { icone: TrashIcon, texte: "La photo sera supprimée rapidement, sauf si vous choisissez de la garder." },
]

export default function PageEssai() {
  return (
    <>
      <EnTetePage surtitre="Essai" titre="Essayer avec ma photo" intro="Cette fonction arrive bientôt. En attendant, la démonstration de la page d'accueil montre comment elle marchera.">
        <Badge variant="bientot" className="mt-4">
          Bientôt disponible
        </Badge>
      </EnTetePage>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 md:grid-cols-2">
        <div>
          <h2 className="titre-section">Comment ça marchera</h2>
          <ol className="mt-5 space-y-3">
            {["Vous prenez ou importez une photo de face, cheveux visibles.", "Vous choisissez une coiffure, ou demandez cinq propositions.", "Vous comparez l'avant et l'après, puis trouvez un professionnel."].map((t, i) => (
              <li key={t} className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold">{i + 1}</span>
                <span className="pt-1">{t}</span>
              </li>
            ))}
          </ol>
          <ul className="mt-7 space-y-2.5 rounded-2xl border border-border bg-card p-5">
            {ENGAGEMENTS.map((e) => (
              <li key={e.texte} className="flex gap-3 text-[0.9375rem]">
                <e.icone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-mint-strong" />
                {e.texte}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/#essai">
                <CameraIcon aria-hidden="true" />
                Voir la démonstration
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/coiffures">Parcourir les coiffures</Link>
            </Button>
          </div>
        </div>
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
          <Portrait teinte="miel" coiffure="naturel-attache" fond="sky" className="aspect-[6/7] w-full rounded-2xl shadow-soft" />
          <Portrait teinte="miel" coiffure="vanilles" fond="rose-soft" className="mt-8 aspect-[6/7] w-full rounded-2xl shadow-lift" />
        </div>
      </div>
    </>
  )
}
