import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { PhotoDemo } from "@/components/photos/photo-demo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { HERO_DEMO, fichePhoto } from "@/data/photos-demo"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

import { AvantApres } from "./avant-apres"
import { RechercheHero } from "./recherche-hero"

export async function Hero() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const h = t.hero
  const avant = fichePhoto(HERO_DEMO.avant)
  const apres = fichePhoto(HERO_DEMO.apres)
  return (
    <section aria-labelledby="titre-accueil" className="border-b border-border bg-sky/40">

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pt-8 pb-14 sm:px-6 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-16 lg:pb-20">
        <div>
          <p className="text-[0.9375rem] font-semibold text-accent-strong">{h.badge}</p>
          <h1 id="titre-accueil" className="titre-hero mt-4 max-w-[15ch] text-balance">
            {h.titre}
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">{h.texte}</p>

          <div className="mt-6 max-w-lg">
            <RechercheHero />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href={lien(langue, "/#essai")}>
                {h.essayer}
                <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="text-accent-strong">
              <Link href={lien(langue, "/#professionnels")}>{h.voirPros}</Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <AvantApres
            libelle={h.comparer}
            initial={48}
            className="aspect-[6/7] w-full"
            avant={<PhotoDemo fichier={HERO_DEMO.avant} alt={h.comparer} sizes="(min-width: 1024px) 34rem, 90vw" prioritaire credit={false} className="h-full w-full" />}
            apres={<PhotoDemo fichier={HERO_DEMO.apres} alt={h.carteNom} sizes="(min-width: 1024px) 34rem, 90vw" prioritaire credit={false} className="h-full w-full" />}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">{h.carteNom}</span> · {h.carteDuree}
              <span className="block text-[0.8125rem]">
                {avant.auteur} · {apres.auteur} · {apres.source}
              </span>
            </p>
            <Badge variant="simulation">{h.illustration}</Badge>
          </div>
        </div>
      </div>
    </section>
  )
}
