import Image from "next/image"

import { cn } from "@/lib/utils"

/*
 * Logo Mostyle. Seul endroit où les fichiers du logo sont référencés :
 * pour changer de logo, il suffit de remplacer les images de public/brand.
 */
type LogoProps = {
  /** "ligne" : emblème + nom côte à côte (en-tête). "complet" : logo d'origine. "embleme" : le M seul. */
  variante?: "ligne" | "complet" | "embleme"
  className?: string
  prioritaire?: boolean
  /** Largeur d'affichage, pour que Next.js choisisse une image de la bonne taille. */
  sizes?: string
}

export function Logo({ variante = "ligne", className, prioritaire = false, sizes }: LogoProps) {
  if (variante === "complet") {
    return (
      <Image src="/brand/logo.png" alt="Mostyle" width={640} height={575} priority={prioritaire} sizes={sizes ?? "240px"} className={cn("h-auto", className)} />
    )
  }
  if (variante === "embleme") {
    return (
      <Image src="/brand/logo-mark.png" alt="Mostyle" width={311} height={256} priority={prioritaire} sizes={sizes ?? "160px"} className={cn("h-auto", className)} />
    )
  }
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image src="/brand/logo-mark.png" alt="" width={311} height={256} priority={prioritaire} sizes="48px" className="h-9 w-auto" />
      <Image src="/brand/logo-texte.png" alt="Mostyle" width={414} height={96} priority={prioritaire} sizes="110px" className="h-5 w-auto sm:h-6" />
    </span>
  )
}
