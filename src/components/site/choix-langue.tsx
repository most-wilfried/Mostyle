"use client"

import { usePathname } from "next/navigation"
import { LanguagesIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"
import { cheminSansLangue, COOKIE_LANGUE, lien, type Langue } from "@/i18n/config"
import { cn } from "@/lib/utils"

/*
 * Lien vers la même page dans l'autre langue. Le choix est gardé un an dans un cookie.
 * Rechargement complet : la langue change aussi l'attribut lang de la page.
 */
export function ChoixLangue({ className, avecTexte = false }: { className?: string; avecTexte?: boolean }) {
  const { langue, t } = useLangue()
  const chemin = usePathname()
  const autre: Langue = langue === "fr" ? "en" : "fr"
  const cible = lien(autre, cheminSansLangue(chemin))

  return (
    <a
      href={cible}
      hrefLang={autre}
      lang={autre}
      aria-label={t.langue.autreAria}
      onClick={() => {
        document.cookie = `${COOKIE_LANGUE}=${autre}; path=/; max-age=31536000; SameSite=Lax`
      }}
      className={cn(buttonVariants({ variant: "ghost", size: avecTexte ? "default" : "sm" }), avecTexte ? "justify-start" : "px-3", className)}
    >
      <LanguagesIcon aria-hidden="true" />
      {avecTexte ? t.langue.autre : t.langue.autreCourt}
    </a>
  )
}
