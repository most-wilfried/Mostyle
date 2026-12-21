import type { MetadataRoute } from "next"

import { fr } from "@/i18n/dictionnaires/fr"

/*
 * Manifeste de l'application installée (en français, langue principale du site).
 * Couleurs : fond de page du thème clair (le mode sombre suit la balise theme-color de la page).
 */
export default function manifest(): MetadataRoute.Manifest {
  const r = fr.installation.raccourcis
  const icone = [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }]
  return {
    id: "/",
    name: "Mostyle",
    short_name: "Mostyle",
    description: fr.installation.description,
    lang: "fr",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fafcfe",
    theme_color: "#fafcfe",
    categories: ["beauty", "lifestyle", "shopping"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: r.essai, url: "/essai", icons: icone },
      { name: r.ongles, url: "/ongles", icons: icone },
      { name: r.pros, url: "/professionnels", icons: icone },
      { name: r.messages, url: "/messages", icons: icone },
    ],
    screenshots: [
      { src: "/captures/mobile.png", sizes: "390x844", type: "image/png", form_factor: "narrow", label: fr.installation.description },
      { src: "/captures/large.png", sizes: "1280x800", type: "image/png", form_factor: "wide", label: fr.installation.description },
    ],
  }
}
