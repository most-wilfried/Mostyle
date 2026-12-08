"use client"

import { ClockIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { formaterDuree, type CoiffureExemple } from "@/data/coiffures"
import { LienLocal, useLangue } from "@/i18n/client"
import { fcfa } from "@/lib/site"
import { cn } from "@/lib/utils"

import { BoutonJaime } from "./jaimes"
import { VisuelCoiffure } from "./visuel-coiffure"

export function CarteCoiffure({ coiffure, className }: { coiffure: CoiffureExemple; className?: string }) {
  const { langue, t } = useLangue()
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift focus-within:shadow-lift",
        className
      )}
    >
      <div className="relative aspect-[6/5] overflow-hidden">
        <VisuelCoiffure
          coiffure={coiffure}
          alt={coiffure.photo ? coiffure.nom : `${t.coiffures.illustration} ${coiffure.nom}`}
          sizes="(min-width: 1280px) 280px, (min-width: 640px) 45vw, 78vw"
          className="h-full w-full transition-transform duration-500 ease-(--ease-douce) group-hover:scale-[1.04]"
        />
        <Badge variant="outline" className="absolute top-3 left-3 border-transparent bg-card/95 shadow-soft">
          {coiffure.univers === "homme" ? t.coiffures.homme : t.coiffures.femme}
        </Badge>
        <BoutonJaime slug={coiffure.slug} nom={coiffure.nom} className="absolute top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg leading-snug font-bold">
          <LienLocal href={`/coiffures/${coiffure.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {coiffure.nom}
          </LienLocal>
        </h3>
        <p className="line-clamp-2 text-[0.9375rem] text-muted-foreground">{coiffure.resume}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <ClockIcon aria-hidden="true" className="size-4" />
            {formaterDuree(coiffure.duree)}
          </p>
          <p className="text-right text-sm leading-tight">
            <span className="block text-[0.8125rem] text-muted-foreground">{t.coiffures.mainOeuvreDes}</span>
            <span className="font-bold">{fcfa(coiffure.prixMin, langue)}</span>
          </p>
        </div>
      </div>
    </article>
  )
}
