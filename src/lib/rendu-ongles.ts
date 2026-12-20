import "server-only"

import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import sharp from "sharp"

import { modeleOngles } from "@/data/ongles"
import { prisma } from "@/lib/prisma"
import { DOSSIER_ESSAIS, estCompteTest } from "@/lib/essais"
import {
  appeler,
  demanderVision,
  depenseDuMois,
  enDataUri,
  garderEtape,
  lireImage,
  plafondMilliDollars,
  reperer,
  type Contexte,
} from "@/lib/rendu-essai"

/*
 * Rendu d'un essai d'ongles (même garde-fous que la coiffure : comptes de test sans limite, journal des coûts),
 * sur une ou deux photos (une par main, ou les deux mains sur la même photo) :
 * 0. Modèle importé par la personne : il est d'abord décrit (Gemini 3.8 Flash), puis posé comme un modèle du catalogue.
 *    Couleur choisie : la couleur principale du modèle est remplacée, les autres restent.
 * 1. Repérage des ongles (SAM 3). Aucun ongle trouvé : la main n'est pas assez visible, pas de retouche.
 * 2. Pose (Nano Banana, ou Pro avec RENDU_MODELE_ONGLES) : la main et la photo du modèle sont envoyées ensemble ;
 *    le modèle est posé avec sa longueur et sa forme, quelle que soit la longueur des ongles (comme une pose d'extensions).
 *    Un ongle absent du modèle (souvent le pouce) est adapté d'après les autres. L'image rendue est gardée entière.
 * 3. Vérification (Gemini 3.8 Flash), indulgente : refus seulement si les ongles sont inchangés ou si la main est abîmée.
 */

/** Pose des ongles : Nano Banana par défaut, Nano Banana Pro avec RENDU_MODELE_ONGLES (plus cher, plus fidèle). */
const POSES = { "fal-ai/nano-banana/edit": 40, "fal-ai/nano-banana-pro/edit": 150 } as const
type ModelePose = keyof typeof POSES
const MODELE_POSE: ModelePose =
  process.env.RENDU_MODELE_ONGLES && process.env.RENDU_MODELE_ONGLES in POSES ? (process.env.RENDU_MODELE_ONGLES as ModelePose) : "fal-ai/nano-banana/edit"
/** Coûts estimés en millièmes de dollar. */
const COUT = { pose: POSES[MODELE_POSE], reperage: 5, verification: 12 }
/** Pire cas : description d'un modèle importé, puis pour chaque photo repérage, pose et vérification. */
const coutMax = (photos: number) => COUT.verification + photos * (COUT.pose + COUT.reperage + COUT.verification)

type Statut = "pret" | "impossible" | "infidele" | "echec"
/** Résultat de chaque photo (même ordre que les photos envoyées) ; `statut` : le meilleur des deux. */
export type RenduOngles = { statut: Statut; resultat: string | null; photos: { statut: Statut; resultat: string | null }[] }

/** Même règle que la coiffure : clé présente, compte de test, plafond du mois non atteint. */
export async function etatRenduOngles(email: string, photos = 1): Promise<"actif" | "plafond" | "inactif"> {
  if (!process.env.FAL_KEY || !estCompteTest(email)) return "inactif"
  // Comptes de test : aucune limite, à la demande (les coûts restent notés dans appel_rendu).
  // Le plafond du mois (RENDU_PLAFOND_DOLLARS) servira aux vrais comptes, quand ils auront accès au rendu.
  if (process.env.RENDU_PLAFOND_TEST !== "oui") return "actif"
  return (await depenseDuMois()) + coutMax(photos) <= plafondMilliDollars() ? "actif" : "plafond"
}

/** Ce qui est posé : un modèle du catalogue, ou un modèle importé une fois décrit. */
type Pose = { nom: string; consigne: string; allonge: boolean }

const CONSIGNES_DESCRIPTION = `You are an experienced nail technician. The image shows a manicure design the client wants to copy.
Describe ONLY the nails, precisely enough for another technician to reproduce it on all ten fingers: colors, pattern or nail art, finish (glossy, matte, chrome, glitter), shape and length.
Some nails may be hidden, cut off or blurry in the photo, often the thumb: do not leave them out. Infer them from the visible ones, as a technician completing the set would (same base, same colors, same style; an accent nail stays on the same finger, usually the ring finger), choosing what looks the most harmonious, and describe the thumb too.
Say which fingers carry an accent design if the nails are not all alike.
Answer with ONLY a JSON object, no other text: {"design": "two to four sentences in English", "extended": true | false}
- extended: true if the nails are clearly long extensions going well past the fingertips.`

async function decrireModele(c: Contexte, reference: Buffer): Promise<Pose> {
  const d = await demanderVision<{ design: string; extended: boolean }>(c, CONSIGNES_DESCRIPTION, "Describe this nail design.", [await enDataUri(reference)])
  const consigne = String(d.design ?? "").trim().slice(0, 900)
  if (!consigne) throw new Error("Modèle importé illisible")
  return { nom: "the client's reference design", consigne, allonge: d.extended === true }
}


/**
 * Pose du modèle d'après sa photo : la main et le modèle sont envoyés ensemble, l'image rendue est gardée entière
 * (les ongles prennent la lumière de la photo : rien n'a l'air collé par-dessus).
 */
async function poserAvecPhoto(c: Contexte, photo: Buffer, reference: Buffer, m: Pose, largeur: number) {
  const d = await appeler<{ images: { url: string }[] }>(
    c,
    MODELE_POSE,
    {
      prompt:
        "Image 1 is a photo of a client's hand. Image 2 shows the nail design the client wants. " +
        "This is a nail-only edit: change ONLY the fingernails of image 1. Every pixel outside the nails stays exactly as in image 1. " +
        "Do not touch the hand itself: same hand size, same finger width and length, same knuckles, same skin tone, texture, wrinkles and hair, same masculine or feminine look. Never make the hand or the fingers slimmer, longer, smoother or more delicate. " +
        "Every finger, the thumb included, stays exactly where it is in image 1, with the same angle and the same bend: never move, rotate, straighten or reshape a finger, never change the pose of the hand. " +
        "Image 2 is only a reference for the nails: ignore the hand, skin, fingers and pose of image 2. " +
        "Give the client's fingernails exactly the nails of image 2: same length, same shape, same colors, finish and nail art, accent nails on the same fingers. " +
        "Ignore the length of the client's natural nails: even short nails receive the full length and shape of the design, as with professionally applied extensions. " +
        "The new nails must look real and worn by this person: each nail starts right at the cuticle, follows the curve of the fingertip, has natural thickness, side walls, gloss and reflections matching the light of image 1, and casts soft shadows. Never a sticker or a flat shape pasted on top. " +
        "A nail hidden or cut off in image 2 is completed in the same style as the others. " +
        "The thumb is often hidden or blurry in design photos: if so, design the thumbnail yourself so it matches the other nails (same base, colors and style) and looks the most harmonious. " +
        "If a nail of the client's hand (often the thumb) is seen from the side or only partly visible, paint only the part that is visible, as it is seen. " +
        `Design notes: ${m.consigne}. ` +
        "Keep everything else as in image 1: jewelry, watch, sleeves, background, framing and lighting.",
      image_urls: [await enDataUri(photo), await enDataUri(reference)],
      num_images: 1,
      aspect_ratio: "auto",
      output_format: "png",
      sync_mode: true,
      ...(MODELE_POSE === "fal-ai/nano-banana-pro/edit" ? { resolution: "1K" } : {}),
    },
    COUT.pose,
  )
  return sharp(await lireImage(d.images?.[0]?.url)).resize({ width: largeur, withoutEnlargement: false }).removeAlpha().webp({ quality: 88 }).toBuffer()
}

const CONSIGNES_VERIFICATION = `You are checking a virtual manicure try-on before it is shown to the client.
Image 1 is the client's original photo of their hand. Image 2 is the try-on result. Image 3, when present, is a photo of the requested nail design.
Nail length and shape do NOT matter (extensions are expected), and small differences in the design are fine: the client wants to see the design on their hand.
Answer with ONLY a JSON object, no other text: {"nails_done": true | false, "hand_intact": true | false, "reason": "one short sentence"}
- nails_done: true if the nails in image 2 clearly carry a manicure inspired by the requested design; false only if the nails look unchanged.
- hand_intact: true if it is still the same hand as image 1: same skin tone, same finger width (not visibly slimmer or more delicate), every finger and the thumb in the same place, no extra, missing or deformed finger. A slightly different framing is fine; judge the hand only, not the nails.`

type EssaiOngles = Contexte & {
  /** Une ou deux photos (main gauche et main droite, ou les deux mains sur une photo). */
  photos: Buffer[]
  /** Slug du catalogue, ou "perso" avec `referencePerso`. */
  modele: string
  referencePerso?: Buffer | null
  /** Couleur demandée, décrite pour la consigne (anglais) ; null = couleurs du modèle. */
  couleur: string | null
}

/**
 * Calcule le rendu d'un essai d'ongles déjà enregistré. Ne lève pas d'erreur : un échec donne statut "echec".
 * Fichiers : <id>-resultat.webp pour la première photo, <id>-main2-resultat.webp pour la seconde.
 */
export async function rendreOngles(e: EssaiOngles): Promise<RenduOngles> {
  const echec: RenduOngles = { statut: "echec", resultat: null, photos: e.photos.map(() => ({ statut: "echec", resultat: null })) }
  try {
    const catalogue = modeleOngles(e.modele)
    const base: Pose | null =
      e.modele === "perso" && e.referencePerso ? await decrireModele(e, e.referencePerso) : catalogue ? { nom: catalogue.en.nom, consigne: catalogue.consigne, allonge: !!catalogue.allonge } : null
    if (!base) return echec
    const pose: Pose = e.couleur
      ? { ...base, consigne: `${base.consigne}; with ${e.couleur} as the main color instead of the design's original main color, keeping any other colors and details` }
      : base
    // Photo du modèle (catalogue ou importée) : la pose suit la photo, pas seulement la description.
    const reference = e.modele === "perso" ? (e.referencePerso ?? null) : catalogue ? await readFile(path.join(process.cwd(), "public", "ongles", catalogue.photo.fichier)) : null
    const photos = await Promise.all(e.photos.map((p, i) => rendrePhoto(e, p, pose, reference, i === 0 ? `${e.essaiId}-resultat.webp` : `${e.essaiId}-main2-resultat.webp`, i)))
    const ordre: Statut[] = ["pret", "infidele", "impossible", "echec"]
    const meilleur = photos.reduce<Statut>((m, p) => (ordre.indexOf(p.statut) < ordre.indexOf(m) ? p.statut : m), "echec")
    return { statut: meilleur, resultat: photos.find((p) => p.resultat)?.resultat ?? null, photos }
  } catch (err) {
    console.error(`[rendu] essai d'ongles ${e.essaiId} interrompu : ${err instanceof Error ? err.message : err}`)
    return echec
  }
}

async function rendrePhoto(e: EssaiOngles, photo: Buffer, m: Pose, reference: Buffer | null, fichier: string, rang: number): Promise<{ statut: Statut; resultat: string | null }> {
  const etape = (nom: string) => `ongles${rang ? "-main2" : ""}-${nom}`
  try {
    const original = await sharp(photo).rotate().removeAlpha().png().toBuffer()
    const { width: largeur = 0, height: hauteur = 0 } = await sharp(original).metadata()
    const n = largeur * hauteur

    // Jusqu'à 10 ongles (les deux mains sur une même photo) : chaque ongle est une zone.
    const ongles = await reperer(e, original, "fingernail", largeur, hauteur, 12)
    let surface = 0
    for (let i = 0; i < n; i++) if (ongles[i]) surface++
    // Moins d'environ 0,05 % de la photo : pas d'ongle assez visible pour un essai fidèle.
    if (surface < n * 0.0005) return { statut: "impossible", resultat: null }

    if (!reference) return { statut: "echec", resultat: null }
    const final = await poserAvecPhoto(e, original, reference, m, largeur)

    const v = await demanderVision<{ nails_done: boolean; hand_intact: boolean; reason: string }>(
      e,
      CONSIGNES_VERIFICATION,
      `Requested design: ${m.nom} — ${m.consigne}.`,
      [await enDataUri(original), await enDataUri(final), await enDataUri(reference)],
    )
    const ok = v.nails_done !== false && v.hand_intact !== false
    await Promise.all([
      garderEtape(e.essaiId, etape("1-original"), original),
      garderEtape(e.essaiId, `${etape(ok ? "4-final" : "4-refuse")}.webp`, final),
      garderEtape(e.essaiId, `${etape("5-verification")}.json`, Buffer.from(JSON.stringify({ pose: m, ...v }, null, 2))),
    ])
    if (!ok) {
      const raison = String(v.reason ?? "").slice(0, 300)
      console.warn(`[rendu] essai d'ongles ${e.essaiId} (photo ${rang + 1}) : résultat écarté (${raison})`)
      // Raison gardée en base (sans coût) pour comprendre un refus sans accès à la console du serveur.
      await prisma.appelRendu.create({
        data: { userId: e.userId, essaiId: e.essaiId, fournisseur: "mostyle", modele: "verification-ongles", statut: "refuse", erreur: `ongles ${v.nails_done} · main ${v.hand_intact} · ${raison}`, coutMilliDollars: 0 },
      })
      return { statut: "infidele", resultat: null }
    }
    await writeFile(path.join(DOSSIER_ESSAIS, e.userId, fichier), final, { mode: 0o640 })
    return { statut: "pret", resultat: `/medias/essais/${e.userId}/${fichier}` }
  } catch (err) {
    console.error(`[rendu] essai d'ongles ${e.essaiId} (photo ${rang + 1}) interrompu : ${err instanceof Error ? err.message : err}`)
    return { statut: "echec", resultat: null }
  }
}
