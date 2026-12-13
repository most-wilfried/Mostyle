import Image from "next/image"

import { ScissorsIcon } from "lucide-react"

import type { CoiffureExemple } from "@/data/coiffures"
import { cn } from "@/lib/utils"

/*
 * Visuel d'une coiffure : la photo sous licence si elle existe, sinon un cadre neutre « photo à venir ».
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
  if (!photo)
    return (
      <span role="img" aria-label={alt} className={cn("flex flex-col items-center justify-center gap-2 bg-muted p-4 text-center text-muted-foreground", className)}>
        <ScissorsIcon aria-hidden="true" className="size-8" strokeWidth={1.5} />
        <span aria-hidden="true" className="text-sm font-semibold">
          {coiffure.nom}
        </span>
      </span>
    )
  return (
    <span className={cn("relative block overflow-hidden", className)}>
      <Image src={`/coiffures/${photo.fichier}`} alt={alt} width={photo.largeur} height={photo.hauteur} sizes={sizes} priority={prioritaire} className="h-full w-full object-cover" />
      <span className="absolute right-1.5 bottom-1.5 max-w-[90%] truncate rounded-full bg-foreground/65 px-2 py-0.5 text-[0.8125rem] text-background">
        {photo.auteur} · {photo.source}
      </span>
    </span>
  )
}
