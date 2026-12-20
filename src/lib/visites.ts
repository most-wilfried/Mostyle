import "server-only"

import { createHash } from "node:crypto"

/*
 * Mesure d'audience maison, sans cookie et sans adresse IP enregistrée.
 * L'empreinte du visiteur mélange un secret du serveur, la date du jour, l'adresse IP et le navigateur,
 * puis n'en garde que 16 caractères : elle change chaque jour et ne permet pas de retrouver la personne.
 */

const ROBOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|curl|wget|python|node-fetch/i

export const estRobot = (ua: string) => !ua || ROBOTS.test(ua)

export function appareil(ua: string) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablette"
  if (/mobi|iphone|android/i.test(ua)) return "mobile"
  return "ordinateur"
}

export function empreinteDuJour(ip: string, ua: string) {
  const jour = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Douala" }).format(new Date())
  return createHash("sha256")
    .update(`${process.env.BETTER_AUTH_SECRET ?? "mostyle"}|${jour}|${ip}|${ua}`)
    .digest("hex")
    .slice(0, 16)
}

/** Chemin sans langue ni identifiant : "/en/pro/abc123" → "/pro/[id]". Null pour les pages à ne pas compter. */
export function cheminPropre(brut: string): { chemin: string; langue: "fr" | "en" } | null {
  if (typeof brut !== "string" || !brut.startsWith("/") || brut.length > 300) return null
  let chemin = brut.split(/[?#]/)[0]
  let langue: "fr" | "en" = "fr"
  if (chemin === "/fr" || chemin.startsWith("/fr/")) chemin = chemin.slice(3) || "/"
  else if (chemin === "/en" || chemin.startsWith("/en/")) {
    langue = "en"
    chemin = chemin.slice(3) || "/"
  }
  if (/^\/(admin|api|compte)(\/|$)/.test(chemin)) return null
  chemin = chemin
    .split("/")
    .map((s) => (/^[0-9a-f-]{20,}$|^c[a-z0-9]{20,}$|^\d+$/i.test(s) ? "[id]" : s))
    .join("/")
  if (chemin.length > 1) chemin = chemin.replace(/\/$/, "")
  return { chemin, langue }
}

/** Domaine d'origine, sans « www. », seulement s'il vient d'un autre site. */
export function sourceExterne(referent: string | null, hote: string | null) {
  if (!referent) return null
  try {
    const d = new URL(referent).hostname.replace(/^www\./, "")
    if (!d || (hote && d === hote.split(":")[0].replace(/^www\./, ""))) return null
    return d.slice(0, 100)
  } catch {
    return null
  }
}
