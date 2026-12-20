/*
 * Prix des essais payants, en FCFA. PRIX D'EXEMPLE, à valider avant l'ouverture au public.
 * Repères : un essai coiffure de face coûte environ 0,20 $ en calcul, chaque vue en plus environ 0,19 $ ;
 * un essai d'ongles environ 0,06 $.
 * Partagé entre le serveur (vérification) et le navigateur (affichage du montant).
 */
export const PRIX_ESSAI = {
  /** Essai coiffure sur la photo de face, une fois les essais gratuits utilisés. */
  coiffure: 300,
  /** Essai coiffure sur toutes les photos prises : toujours payant. */
  coiffureVues: 1000,
  /** Essai d'ongles, une fois les essais gratuits utilisés. */
  ongles: 200,
} as const

export type DomaineEssai = "coiffure" | "ongles"
