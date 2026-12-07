/* Langues du site. Le français est la langue par défaut, sans préfixe dans l'adresse. */

export const LANGUES = ["fr", "en"] as const
export type Langue = (typeof LANGUES)[number]
export const LANGUE_PAR_DEFAUT: Langue = "fr"
export const COOKIE_LANGUE = "mostyle-langue"

export const NOMS_LANGUES: Record<Langue, { court: string; complet: string }> = {
  fr: { court: "FR", complet: "Français" },
  en: { court: "EN", complet: "English" },
}

export function estLangue(valeur: string | undefined | null): valeur is Langue {
  return !!valeur && (LANGUES as readonly string[]).includes(valeur)
}

/**
 * Adresse dans une langue : `/coiffures` en français, `/en/coiffures` en anglais.
 * Les ancres et paramètres sont conservés : `/#essai` → `/en#essai`.
 */
export function lien(langue: Langue, href: string) {
  if (langue === LANGUE_PAR_DEFAUT || !href.startsWith("/")) return href
  if (href === "/") return "/en"
  if (href.startsWith("/#") || href.startsWith("/?")) return `/en${href.slice(1)}`
  return `/en${href}`
}

/** Retire le préfixe de langue d'un chemin : `/en/coiffures` → `/coiffures`. */
export function cheminSansLangue(chemin: string) {
  for (const l of LANGUES) {
    if (chemin === `/${l}`) return "/"
    if (chemin.startsWith(`/${l}/`)) return chemin.slice(l.length + 1)
  }
  return chemin
}
