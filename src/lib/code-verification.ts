import "server-only"

import { createHmac, randomInt, timingSafeEqual } from "node:crypto"

import { effacer, estBloque, noterEssai } from "@/lib/limiteur"
import { prisma } from "@/lib/prisma"

/*
 * Codes de vérification à 6 chiffres (prêts, pas encore branchés).
 *
 * Usage prévu : confirmer la création d'un compte, changer un mot de passe oublié,
 * confirmer l'identité d'un professionnel. Le code part par e-mail (puis WhatsApp).
 *
 *   const code = await creerCode(email, "confirmation_compte")   // à envoyer, jamais à afficher ni à journaliser
 *   const r = await verifierCode(email, "confirmation_compte", saisie) // "ok" | "invalide" | "expire" | "bloque"
 *
 * Sécurité :
 * - tiré au hasard par le module crypto (randomInt), jamais Math.random ;
 * - seule une empreinte HMAC (clé BETTER_AUTH_SECRET) est gardée en base, dans la table
 *   « verification » de Better Auth ; le code lui-même n'est jamais stocké ;
 * - valable 10 minutes, utilisable une seule fois, un nouveau code remplace l'ancien ;
 * - 5 essais faux au plus par quart d'heure, puis blocage ; 3 envois au plus par quart d'heure ;
 * - comparaison en temps constant.
 */

export const LONGUEUR_CODE = 6
export const OBJETS_CODE = ["confirmation_compte", "mot_de_passe", "identite"] as const
export type ObjetCode = (typeof OBJETS_CODE)[number]
export type ResultatCode = "ok" | "invalide" | "expire" | "bloque"

const DUREE_MINUTES = 10
const ESSAIS_MAX = 5
const ENVOIS_MAX = 3
const FENETRE_SECONDES = 15 * 60

const cle = (identifiant: string, objet: ObjetCode) => `mostyle-code:${objet}:${identifiant.trim().toLowerCase()}`

function empreinte(identifiant: string, code: string) {
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret) throw new Error("BETTER_AUTH_SECRET manquant : impossible de protéger les codes.")
  return createHmac("sha256", secret).update(`${identifiant}:${code}`).digest("hex")
}

/** Six chiffres tirés au hasard, zéros de tête compris (« 004217 »). */
export const genererCode = () => String(randomInt(0, 10 ** LONGUEUR_CODE)).padStart(LONGUEUR_CODE, "0")

/** Vrai si la saisie a la bonne forme : exactement six chiffres. */
export const formeValide = (saisie: string) => new RegExp(`^\\d{${LONGUEUR_CODE}}$`).test(saisie)

/**
 * Crée un code et le renvoie pour l'envoyer. Remplace le code précédent du même objet.
 * Renvoie null si trop de codes ont déjà été demandés (attendre un quart d'heure).
 */
export async function creerCode(identifiant: string, objet: ObjetCode): Promise<string | null> {
  const id = cle(identifiant, objet)
  if (estBloque(`envoi:${id}`, ENVOIS_MAX, FENETRE_SECONDES)) return null
  noterEssai(`envoi:${id}`)
  const code = genererCode()
  await prisma.$transaction([
    prisma.verification.deleteMany({ where: { identifier: id } }),
    prisma.verification.create({
      data: { id: crypto.randomUUID(), identifier: id, value: empreinte(id, code), expiresAt: new Date(Date.now() + DUREE_MINUTES * 60_000) },
    }),
  ])
  return code
}

/** Vérifie une saisie. En cas de succès, le code est effacé : il ne sert qu'une fois. */
export async function verifierCode(identifiant: string, objet: ObjetCode, saisie: string): Promise<ResultatCode> {
  const id = cle(identifiant, objet)
  if (estBloque(`essai:${id}`, ESSAIS_MAX, FENETRE_SECONDES)) return "bloque"
  const propre = saisie.replace(/\s/g, "")
  if (!formeValide(propre)) {
    noterEssai(`essai:${id}`)
    return "invalide"
  }
  const enregistre = await prisma.verification.findFirst({ where: { identifier: id }, orderBy: { createdAt: "desc" } })
  if (!enregistre) return "expire"
  if (enregistre.expiresAt.getTime() < Date.now()) {
    await prisma.verification.deleteMany({ where: { identifier: id } })
    return "expire"
  }
  const attendu = Buffer.from(enregistre.value, "hex")
  const recu = Buffer.from(empreinte(id, propre), "hex")
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu)) {
    noterEssai(`essai:${id}`)
    return "invalide"
  }
  await prisma.verification.deleteMany({ where: { identifier: id } })
  effacer(`essai:${id}`)
  return "ok"
}
