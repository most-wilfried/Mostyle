/** Motifs de signalement d'un commentaire. */
export const MOTIFS = ["insultant", "faux", "personnel", "autre"] as const
export type Motif = (typeof MOTIFS)[number]
