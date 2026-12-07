import Link from "next/link"
import { ArrowRightIcon, ClockIcon, SparklesIcon } from "lucide-react"

import { Portrait } from "@/components/illustrations/portrait"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

import { AvantApres } from "./avant-apres"
import { RechercheHero } from "./recherche-hero"

export async function Hero() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const h = t.hero
  return (
    <section aria-labelledby="titre-accueil" className="relative overflow-hidden">
      {/* Fond doux : bleu et rose mélangés */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 size-[28rem] rounded-full bg-sky blur-3xl" />
        <div className="absolute top-10 right-[-8rem] size-[24rem] rounded-full bg-rose-soft blur-3xl" />
        <div className="absolute bottom-[-10rem] left-1/3 size-[22rem] rounded-full bg-mint/70 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pt-8 pb-14 sm:px-6 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-16 lg:pb-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1.5 text-[0.8125rem] font-semibold text-accent-strong shadow-soft">
            <SparklesIcon aria-hidden="true" className="size-4" />
            {h.badge}
          </p>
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
            className="aspect-[6/7] w-full shadow-lift"
            avant={<Portrait teinte="caramel" coiffure="naturel-attache" fond="sky" className="h-full w-full" />}
            apres={<Portrait teinte="caramel" coiffure="box-braids" fond="rose-soft" className="h-full w-full" />}
          />
          <div className="absolute -bottom-5 left-3 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-lift sm:left-[-1.5rem]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-rose-soft text-rose-strong">
              <ClockIcon aria-hidden="true" className="size-5" />
            </span>
            <div className="text-sm leading-tight">
              <p className="font-bold">{h.carteNom}</p>
              <p className="text-muted-foreground">{h.carteDuree}</p>
            </div>
          </div>
          <Badge variant="simulation" className="absolute right-3 -bottom-3 shadow-soft">
            {h.illustration}
          </Badge>
        </div>
      </div>
    </section>
  )
}
