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

/**
 * Recharges de crédits d'essai, ouvertes à tout compte (client ou pro), en FCFA.
 * Chaque essai payant est débité de son prix (src/lib/prix-essais.ts).
 */
export const RECHARGES_ESSAIS = [
  { id: "r1000", montant: 1000 },
  { id: "r2500", montant: 2500 },
  { id: "r5000", montant: 5000 },
] as const

export const rechargeEssais = (id: string) => RECHARGES_ESSAIS.find((r) => r.id === id) ?? null
