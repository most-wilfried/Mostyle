"use client"

import { useEffect } from "react"

import { CLE_THEME } from "./script-theme"

/* Thème voulu : le choix enregistré, sinon le réglage de l'appareil. */
function sombreVoulu() {
  try {
    const choix = localStorage.getItem(CLE_THEME)
    return choix === "sombre" || (choix !== "clair" && matchMedia("(prefers-color-scheme: dark)").matches)
  } catch {
    return false
  }
}

/*
 * Garde le bon thème après une navigation.
 * Quand React redessine la balise <html> (après une page 404, par exemple), la classe « dark »
 * posée par le script du début disparaît : on la remet aussitôt.
 */
export function GardienTheme() {
  useEffect(() => {
    const html = document.documentElement
    const verifier = () => {
      const sombre = sombreVoulu()
      if (html.classList.contains("dark") !== sombre) html.classList.toggle("dark", sombre)
    }
    verifier()
    const observateur = new MutationObserver(verifier)
    observateur.observe(html, { attributes: true, attributeFilter: ["class"] })
    return () => observateur.disconnect()
  }, [])
  return null
}
