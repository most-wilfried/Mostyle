/*
 * Règles d'accès aux actions du site.
 *
 * Pour l'instant, rien n'est bloqué : tout ce qui est visible reste accessible
 * sans compte. Ce fichier servira plus tard à l'affichage (ex. « Connectez-vous
 * pour enregistrer »). Les vraies vérifications se feront aussi côté serveur.
 */

export type Action =
  | "parcourir"
  | "rechercher"
  | "utiliser-demonstration"
  | "essayer-avec-sa-photo"
  | "enregistrer"
  | "demander-prestation"
  | "ecrire-chat"

export type RegleAcces = "libre" | "compte-requis-plus-tard"

export const REGLES_ACCES: Record<Action, RegleAcces> = {
  parcourir: "libre",
  rechercher: "libre",
  "utiliser-demonstration": "libre",
  "essayer-avec-sa-photo": "compte-requis-plus-tard",
  enregistrer: "compte-requis-plus-tard",
  "demander-prestation": "compte-requis-plus-tard",
  "ecrire-chat": "compte-requis-plus-tard",
}

/** Aucun blocage n'est actif pour le moment. */
export const BLOCAGES_ACTIFS = false

export function compteRequis(action: Action) {
  return BLOCAGES_ACTIFS && REGLES_ACCES[action] === "compte-requis-plus-tard"
}
