import "server-only"

import { writeFile } from "node:fs/promises"
import path from "node:path"

import { fal } from "@fal-ai/client"
import sharp from "sharp"

import { COIFFURES } from "@/data/coiffures"
import { DOSSIER_ESSAIS } from "@/lib/essais"
import { prisma } from "@/lib/prisma"

/*
 * Rendu d'un essai : la coiffure du catalogue posée sur la photo de la personne.
 * Service : fal.ai, modèle FLUX.2 Edit (0,012 $ par mégapixel, entrée et sortie comptées).
 *
 * Garde-fous, car chaque appel est payant :
 * - FAL_KEY absente : pas d'appel, l'essai reste une simulation ;
 * - seuls les comptes listés dans RENDU_COMPTES_TEST (e-mails séparés par des virgules)
 *   ont le vrai rendu, tant que la phase de test dure ;
 * - plafond mensuel RENDU_PLAFOND_DOLLARS (1 $ par défaut), bloquant ;
 * - un seul appel par essai, jamais renvoyé automatiquement (un renvoi est un nouvel appel payé) ;
 * - les images partent dans la requête elle-même, sans stockage chez fal.ai,
 *   et le résultat y expire au bout d'une heure : il est copié chez nous tout de suite.
 */

export const MODELE_RENDU = "fal-ai/flux-2/edit"
/** Coût estimé d'un appel, en millièmes de dollar : 1 image d'entrée + 1 de sortie (1 Mpx chacune), arrondi au-dessus. */
const COUT_ESTIME = 30

type Sortie = { images: { url: string }[] }

function comptesTest() {
  return (process.env.RENDU_COMPTES_TEST ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

function plafondMilliDollars() {
  const n = Number(process.env.RENDU_PLAFOND_DOLLARS ?? "1")
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 1000) : 1000
}

/** Dépense estimée depuis le début du mois, en millièmes de dollar. */
export async function depenseDuMois() {
  const debut = new Date()
  debut.setUTCDate(1)
  debut.setUTCHours(0, 0, 0, 0)
  const r = await prisma.appelRendu.aggregate({ where: { creeLe: { gte: debut } }, _sum: { coutMilliDollars: true } })
  return r._sum.coutMilliDollars ?? 0
}

/** Vrai si cet essai peut recevoir un vrai rendu (clé présente, compte de test, plafond non atteint). */
export async function renduPossible(email: string) {
  if (!process.env.FAL_KEY) return false
  if (!comptesTest().includes(email.toLowerCase())) return false
  return (await depenseDuMois()) + COUT_ESTIME <= plafondMilliDollars()
}

/*
 * Seule la photo de la personne est envoyée, avec la coiffure décrite en texte.
 * Envoyer aussi la photo du modèle faisait parfois revenir la personne du modèle
 * à la place de la cliente ou du client : son visage ne doit jamais être remplacé.
 */
function consigne(nom: string, description: string) {
  return (
    `Change only the hairstyle of the person in this photo to: ${nom} (${description}). ` +
    "This must remain the exact same person: same face, identity, facial features, beard, skin tone, expression, clothing, background, framing and lighting. " +
    "Realistic photo, natural hairline, the new hairstyle fits this person's head."
  )
}

/** Taille de sortie proche de 1 Mpx, au même format que la photo (le curseur avant/après reste aligné). */
function tailleSortie(largeur: number, hauteur: number) {
  const ratio = Math.sqrt((1024 * 1024) / (largeur * hauteur))
  const arrondi = (n: number) => Math.min(2048, Math.max(512, Math.round((n * ratio) / 16) * 16))
  return { width: arrondi(largeur), height: arrondi(hauteur) }
}

async function enDataUri(contenu: Buffer) {
  const jpeg = await sharp(contenu).jpeg({ quality: 85 }).toBuffer()
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`
}

/**
 * Calcule le rendu d'un essai déjà enregistré et le range à côté de la photo.
 * Renvoie le chemin public du résultat, ou null si le rendu a échoué (l'essai reste une simulation).
 */
export async function rendreEssai(e: { userId: string; essaiId: string; photo: Buffer; coiffure: string }): Promise<string | null> {
  const coiffure = COIFFURES.find((c) => c.slug === e.coiffure)
  if (!coiffure) return null
  const { width = 768, height = 1024 } = await sharp(e.photo).metadata()

  let requete: string | null = null
  const debut = Date.now()
  try {
    const r = await fal.subscribe(MODELE_RENDU, {
      input: {
        prompt: consigne(coiffure.en.nom, coiffure.en.resume),
        image_urls: [await enDataUri(e.photo)],
        image_size: tailleSortie(width, height),
        num_images: 1,
        output_format: "jpeg",
        enable_safety_checker: true,
      },
      storageSettings: { expiresIn: 3600 },
      timeout: 120_000,
      onEnqueue: (id) => void (requete = id),
    })
    requete = r.requestId
    const url = (r.data as Sortie).images?.[0]?.url
    const hote = url ? new URL(url).hostname : ""
    if (!url || !/(^|\.)fal\.(media|ai|run)$/.test(hote)) throw new Error(`Réponse sans image du service (${hote || "aucune adresse"})`)
    const brut = Buffer.from(await (await fetch(url)).arrayBuffer())
    const webp = await sharp(brut).resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
    await writeFile(path.join(DOSSIER_ESSAIS, e.userId, `${e.essaiId}-resultat.webp`), webp, { mode: 0o640 })
    await prisma.appelRendu.create({
      data: { userId: e.userId, essaiId: e.essaiId, fournisseur: "fal", modele: MODELE_RENDU, requete, statut: "ok", coutMilliDollars: COUT_ESTIME, dureeMs: Date.now() - debut },
    })
    return `/medias/essais/${e.userId}/${e.essaiId}-resultat.webp`
  } catch (err) {
    // L'appel peut avoir été facturé même en cas d'échec : on le compte dans le plafond.
    const message = err instanceof Error ? err.message.slice(0, 300) : "Erreur inconnue"
    console.error(`[rendu] échec ${MODELE_RENDU} (requête ${requete ?? "inconnue"}) : ${message}`)
    await prisma.appelRendu.create({
      data: { userId: e.userId, essaiId: e.essaiId, fournisseur: "fal", modele: MODELE_RENDU, requete, statut: "echec", erreur: message, coutMilliDollars: COUT_ESTIME, dureeMs: Date.now() - debut },
    })
    return null
  }
}
