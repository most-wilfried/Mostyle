"use client"

import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

/*
 * Avant et après côte à côte (l'un sous l'autre sur mobile), sans curseur à faire glisser.
 * Les deux images gardent leur format : rien n'est rogné.
 */
export function AvantApresFixe({
  avant,
  apres,
  altAvant,
  altApres,
  className,
}: {
  avant: string
  apres: string
  altAvant: string
  altApres: string
  className?: string
}) {
  const { t } = useLangue()
  return (
    <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", className)}>
      {[
        { src: avant, alt: altAvant, libelle: t.avantApres.avant },
        { src: apres, alt: altApres, libelle: t.avantApres.apres },
      ].map((x) => (
        <figure key={x.libelle} className="relative overflow-hidden rounded-xl bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- photos privées, servies avec le cookie de session */}
          <img src={x.src} alt={x.alt} className="block h-auto w-full" />
          <figcaption className="absolute top-2.5 left-2.5 rounded-full bg-card/90 px-2.5 py-1 text-[0.8125rem] font-semibold shadow-soft">{x.libelle}</figcaption>
        </figure>
      ))}
    </div>
  )
}
