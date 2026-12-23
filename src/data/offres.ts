/*
 * Offres de mise en avant des professionnel(le)s. Prix d'exemple, à fixer avant l'ouverture.
 * Le profil passe devant dans la recherche, avec la mention « Mis en avant ».
 */
export const OFFRES_MISE_EN_AVANT = [
  { id: "7j", jours: 7, prix: 1000 },
  { id: "30j", jours: 30, prix: 3000 },
] as const

export type OffreMiseEnAvant = (typeof OFFRES_MISE_EN_AVANT)[number]
export const offreMiseEnAvant = (id: string) => OFFRES_MISE_EN_AVANT.find((o) => o.id === id) ?? null
