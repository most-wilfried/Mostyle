import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { CarteProfessionnel } from "@/components/professionnels/carte-professionnel"
import { Button } from "@/components/ui/button"
import { professionnelsEn } from "@/data/professionnels"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

/** Six profils variés pour l'accueil : coiffure, barbier, ongles, maquillage, sourcils, pédicure. */
const A_LA_UNE = ["studio-awa", "kevin-barber", "nails-by-grace", "glow-by-mireille", "sourcils-and-co", "pieds-de-reine"]

export async function Professionnels() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  return (
    <section id="professionnels" aria-labelledby="titre-professionnels" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="surtitre">{t.pros.surtitre}</p>
            <h2 id="titre-professionnels" className="titre-section mt-2 max-w-2xl">
              {t.pros.titre}
            </h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              {t.pros.texte}
            </p>
          </div>
          <Button asChild variant="outline" className="self-start sm:self-auto">
            <Link href={lien(langue, "/professionnels")}>
              {t.pros.voir}
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {professionnelsEn(langue).filter((pro) => A_LA_UNE.includes(pro.id)).map((pro) => (
            <li key={pro.id} className="apparition">
              <CarteProfessionnel pro={pro} langue={langue} t={t} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[0.8125rem] text-muted-foreground">
          {t.pros.avertissement}
        </p>
      </div>
    </section>
  )
}
