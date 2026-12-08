import "server-only"

/*
 * Limite le nombre de tentatives (connexion, inscription), en mémoire du serveur.
 * Suffisant en local et sur un seul serveur. Sur plusieurs serveurs, passer à une limite
 * stockée en base ou dans Redis.
 */
const essais = new Map<string, number[]>()

function recents(cle: string, fenetreSecondes: number) {
  const maintenant = Date.now()
  const liste = (essais.get(cle) ?? []).filter((t) => maintenant - t < fenetreSecondes * 1000)
  essais.set(cle, liste)
  return liste
}

/** Vrai si la clé a déjà atteint le maximum d'essais dans la fenêtre. */
export const estBloque = (cle: string, max: number, fenetreSecondes: number) => recents(cle, fenetreSecondes).length >= max

/** Enregistre un essai (un échec de connexion, ou une inscription). */
export function noterEssai(cle: string) {
  const liste = essais.get(cle) ?? []
  liste.push(Date.now())
  essais.set(cle, liste)
  if (essais.size > 10000) essais.clear() // garde-fou mémoire
}

/** Efface les échecs après une connexion réussie. */
export const effacer = (cle: string) => void essais.delete(cle)
