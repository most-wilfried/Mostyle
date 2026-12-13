import Image from "next/image"

import { fichePhoto } from "@/data/photos-demo"
import { cn } from "@/lib/utils"

/*
 * Photo de démonstration, recadrée pour remplir son cadre.
 * Le crédit (auteur, source) reste lisible, sauf sur les petites vignettes.
 */
export function PhotoDemo({
  fichier,
  alt,
  sizes,
  className,
  credit = true,
  prioritaire = false,
}: {
  fichier: string
  alt: string
  sizes: string
  className?: string
  credit?: boolean
  prioritaire?: boolean
}) {
  const photo = fichePhoto(fichier)
  return (
    <span className={cn("relative block overflow-hidden bg-muted", className)}>
      <Image src={`/coiffures/${photo.fichier}`} alt={alt} fill sizes={sizes} priority={prioritaire} className="object-cover object-top" />
      {credit && (
        <span className="absolute right-1.5 bottom-1.5 max-w-[90%] truncate rounded-full bg-foreground/65 px-2 py-0.5 text-[0.8125rem] text-background">
          {photo.auteur} · {photo.source}
        </span>
      )}
    </span>
  )
}
