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
}

export function Logo({ variante = "ligne", className, prioritaire = false }: LogoProps) {
  if (variante === "complet") {
    return (
      <Image src="/brand/logo.png" alt="Mostyle" width={640} height={575} priority={prioritaire} className={cn("h-auto", className)} />
    )
  }
  if (variante === "embleme") {
    return (
      <Image src="/brand/logo-mark.png" alt="Mostyle" width={311} height={256} priority={prioritaire} className={cn("h-auto", className)} />
    )
  }
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image src="/brand/logo-mark.png" alt="" width={311} height={256} priority={prioritaire} className="h-9 w-auto" />
      <Image src="/brand/logo-texte.png" alt="Mostyle" width={414} height={96} priority={prioritaire} className="h-5 w-auto sm:h-6" />
    </span>
  )
}
