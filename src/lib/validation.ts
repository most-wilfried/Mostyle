/* Vérifications communes au navigateur (aide immédiate) et au serveur (décision finale). */

/** Numéro camerounais : 9 chiffres commençant par 6 (mobile) ou 2 (fixe), avec ou sans +237. */
export function normaliserTelephone(brut: string) {
  const chiffres = brut.replace(/[\s.\-()]/g, "").replace(/^(\+|00)?237/, "")
  return /^[26]\d{8}$/.test(chiffres) ? `+237${chiffres}` : null
}

export const emailValide = (email: string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export const GENRES = ["homme", "femme"] as const
export type Genre = (typeof GENRES)[number]
export const CLIENTELES = ["hommes", "femmes", "tous"] as const
export type Clientele = (typeof CLIENTELES)[number]
