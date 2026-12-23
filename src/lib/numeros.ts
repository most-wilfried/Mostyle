import "server-only"

import { prisma } from "@/lib/prisma"

/*
 * Pas d'échange de numéros sans accord. Tant qu'aucun rendez-vous n'est confirmé entre
 * deux personnes, un numéro de téléphone écrit dans un message est masqué, ainsi que les
 * liens qui ouvrent une discussion ailleurs (wa.me, t.me…). Une fois le rendez-vous
 * confirmé, les deux personnes peuvent s'échanger leurs numéros si elles le veulent.
 */

export const NUMERO_MASQUE = "[•••]"

// Au moins 8 chiffres d'affilée, séparés au plus par un espace, un point, un tiret ou des parenthèses.
// Un prix (« 10 000 », « 150000 ») ou une heure n'atteint pas 8 chiffres.
const NUMERO = /(?:\+|\b00)?\d(?:[\s.\-()]?\d){7,}/g
const LIENS_DISCUSSION = /\b(?:https?:\/\/)?(?:wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|t\.me|telegram\.me|m\.me)\/\S*/gi

/** Masque les numéros et les liens de discussion externes. Indique si quelque chose a été masqué. */
export function masquerNumeros(texte: string): { texte: string; masque: boolean } {
  let masque = false
  const remplacer = () => {
    masque = true
    return NUMERO_MASQUE
  }
  const propre = texte.replace(LIENS_DISCUSSION, remplacer).replace(NUMERO, remplacer)
  return { texte: propre, masque }
}

/** Les deux personnes de la conversation ont-elles un rendez-vous confirmé (ou passé) ? */
export async function echangeNumerosAutorise(conversationId: string) {
  const rdv = await prisma.rendezVous.findFirst({ where: { conversationId, statut: { in: ["confirme", "termine"] } }, select: { id: true } })
  return !!rdv
}

/** Texte prêt à enregistrer : masqué si l'échange de numéros n'est pas encore autorisé. */
export async function texteProtege(conversationId: string, texte: string) {
  if (!texte || (await echangeNumerosAutorise(conversationId))) return { texte, masque: false }
  return masquerNumeros(texte)
}
