"use client"

import { useEffect } from "react"
import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

import { CLE_THEME } from "./script-theme"

function appliquer(sombre: boolean) {
  document.documentElement.classList.toggle("dark", sombre)
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])')
  if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue("--background").trim()
}

/*
 * Bascule clair / sombre. L'icône et le libellé suivent la classe .dark en CSS :
 * aucun écart entre le serveur et le navigateur.
 */
export function BoutonTheme({ className, avecTexte = false }: { className?: string; avecTexte?: boolean }) {
  const { t } = useLangue()

  // Sans choix enregistré, on suit les changements de réglage de l'appareil.
  useEffect(() => {
    const requete = window.matchMedia("(prefers-color-scheme: dark)")
    const suivre = () => {
      if (!localStorage.getItem(CLE_THEME)) appliquer(requete.matches)
    }
    requete.addEventListener("change", suivre)
    return () => requete.removeEventListener("change", suivre)
  }, [])

  function basculer() {
    const sombre = !document.documentElement.classList.contains("dark")
    appliquer(sombre)
    try {
      localStorage.setItem(CLE_THEME, sombre ? "sombre" : "clair")
    } catch {}
  }

  return (
    <Button type="button" variant="ghost" size={avecTexte ? "default" : "icon"} onClick={basculer} className={cn(avecTexte && "justify-start", className)}>
      <MoonIcon aria-hidden="true" className="dark:hidden" />
      <SunIcon aria-hidden="true" className="hidden dark:block" />
      {avecTexte ? (
        <>
          <span className="dark:hidden">{t.theme.passerSombre}</span>
          <span className="hidden dark:inline">{t.theme.passerClair}</span>
        </>
      ) : (
        <>
          <span className="sr-only dark:hidden">{t.theme.passerSombre}</span>
          <span className="sr-only hidden dark:inline">{t.theme.passerClair}</span>
        </>
      )}
    </Button>
  )
}
