import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { CarteProfessionnel } from "@/components/professionnels/carte-professionnel"
import { Button } from "@/components/ui/button"
import { PROFESSIONNELS } from "@/data/professionnels"

export function Professionnels() {
  return (
    <section id="professionnels" aria-labelledby="titre-professionnels" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="surtitre">Professionnels</p>
            <h2 id="titre-professionnels" className="titre-section mt-2 max-w-2xl">
              Des mains expertes, près de chez vous
            </h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Coiffure, barbier, manucure, esthétique : chacun montre ses travaux et fixe le prix de sa main-d&apos;œuvre.
            </p>
          </div>
          <Button asChild variant="outline" className="self-start sm:self-auto">
            <Link href="/professionnels">
              Voir les professionnels
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROFESSIONNELS.map((pro) => (
            <li key={pro.id} className="apparition">
              <CarteProfessionnel pro={pro} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[0.8125rem] text-muted-foreground">
          Profils, noms et prix fictifs, présentés à titre d&apos;exemple avant l&apos;ouverture.
        </p>
      </div>
    </section>
  )
}
