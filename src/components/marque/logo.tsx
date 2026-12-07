import Image from "next/image"

import { cn } from "@/lib/utils"
import logoComplet from "@/assets/brand/logo.png"
import logoEmbleme from "@/assets/brand/logo-mark.png"
import logoTexte from "@/assets/brand/logo-texte.png"

/*
 * Logo Mostyle. Seul endroit où les fichiers du logo sont utilisés.
 * Pour changer de logo : `npm run logo -- chemin/du/logo.png` (voir assets/brand/README.md).
 * Les images sont importées : Next.js lit leurs dimensions et change leur adresse
 * quand leur contenu change, donc aucun cache ne garde l'ancien logo.
 */
type LogoProps = {
  /** "ligne" : emblème + nom côte à côte (en-tête). "complet" : logo d'origine. "embleme" : l'emblème seul. */
  variante?: "ligne" | "complet" | "embleme"
  className?: string
  prioritaire?: boolean
  /** Largeur d'affichage, pour que Next.js choisisse une image de la bonne taille. */
  sizes?: string
}

export function Logo({ variante = "ligne", className, prioritaire = false, sizes }: LogoProps) {
  if (variante === "complet") {
    return <Image src={logoComplet} alt="Mostyle" priority={prioritaire} sizes={sizes ?? "240px"} className={cn("h-auto", className)} />
  }
  if (variante === "embleme") {
    return <Image src={logoEmbleme} alt="Mostyle" priority={prioritaire} sizes={sizes ?? "160px"} className={cn("h-auto", className)} />
  }
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image src={logoEmbleme} alt="" priority={prioritaire} sizes="48px" className="h-9 w-auto" />
      <Image src={logoTexte} alt="Mostyle" priority={prioritaire} sizes="110px" className="h-5 w-auto sm:h-6" />
    </span>
  )
}
