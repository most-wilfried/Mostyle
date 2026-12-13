import Image from "next/image"

import { Portrait } from "@/components/illustrations/portrait"
import type { CoiffureExemple } from "@/data/coiffures"
import { cn } from "@/lib/utils"

/*
 * Visuel d'une coiffure : la photo sous licence si elle existe, sinon l'illustration.
 * Le crédit de la photo (auteur, source) reste toujours lisible.
 */
export function VisuelCoiffure({
  coiffure,
  alt,
  sizes,
  className,
  prioritaire = false,
}: {
  coiffure: CoiffureExemple
  alt: string
  sizes: string
  className?: string
  prioritaire?: boolean
}) {
  const { photo } = coiffure
  if (!photo) return <Portrait {...coiffure.illustration} titre={alt} className={className} />
  return (
    <span className={cn("relative block overflow-hidden", className)}>
      <Image src={`/coiffures/${photo.fichier}`} alt={alt} width={photo.largeur} height={photo.hauteur} sizes={sizes} priority={prioritaire} className="h-full w-full object-cover" />
      <span className="absolute right-1.5 bottom-1.5 max-w-[90%] truncate rounded-full bg-foreground/65 px-2 py-0.5 text-[0.8125rem] text-background">
        {photo.auteur} · {photo.source}
      </span>
    </span>
  )
}
