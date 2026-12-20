import "server-only"

import { writeFile } from "node:fs/promises"
import path from "node:path"

import sharp from "sharp"

import { modeleOngles, type ModeleOngles } from "@/data/ongles"
import { DOSSIER_ESSAIS, estCompteTest } from "@/lib/essais"
import {
  appeler,
  brut,
  demanderVision,
  depenseDuMois,
  dilater,
  enDataUri,
  garderEtape,
  lireImage,
  plafondMilliDollars,
  reperer,
  type Contexte,
} from "@/lib/rendu-essai"

/*
 * Rendu d'un essai d'ongles (même garde-fous que la coiffure : comptes de test, plafond du mois, journal) :
 * 1. Repérage des ongles (SAM 3). Aucun ongle trouvé : la main n'est pas assez visible, pas de retouche.
 * 2. Retouche avec masque (FLUX Pro Fill) : le service ne repeint QUE les ongles (un peu plus long
 *    pour une pose d'ongles). La main ne peut ni bouger ni être recadrée.
 * 3. Assemblage : la photo d'origine pixel pour pixel, sauf sur les ongles (bords adoucis).
 * 4. Vérification (Gemini 3.8 Flash) : le modèle se reconnaît-il, la main est-elle intacte ?
 *    Sinon, aucune image n'est montrée.
 */

const MODELE_RETOUCHE = "fal-ai/flux-pro/v1/fill"
/** Coûts estimés en millièmes de dollar (0,05 $ par mégapixel pour la retouche, envoyée à environ 1 Mpx). */
const COUT = { retouche: 55, reperage: 5, verification: 12 }
const COUT_MAX = COUT.retouche + COUT.reperage + COUT.verification

export type RenduOngles = { statut: "pret" | "impossible" | "infidele" | "echec"; resultat: string | null }

/** Même règle que la coiffure : clé présente, compte de test, plafond du mois non atteint. */
export async function etatRenduOngles(email: string): Promise<"actif" | "plafond" | "inactif"> {
  if (!process.env.FAL_KEY || !estCompteTest(email)) return "inactif"
  return (await depenseDuMois()) + COUT_MAX <= plafondMilliDollars() ? "actif" : "plafond"
}

/** Taille d'envoi proche de 1 Mpx, au même format que la photo (le prix dépend des pixels). */
function tailleEnvoi(largeur: number, hauteur: number) {
  const ratio = Math.min(1, Math.sqrt((1024 * 1024) / (largeur * hauteur)))
  const arrondi = (n: number) => Math.max(256, Math.round((n * ratio) / 16) * 16)
  return { width: arrondi(largeur), height: arrondi(hauteur) }
}

/** Le service ne repeint que la zone blanche du masque : le reste de la photo est conservé. */
async function repeindre(c: Contexte, photo: Buffer, zone: Buffer, m: ModeleOngles, largeur: number, hauteur: number) {
  const t = tailleEnvoi(largeur, hauteur)
  const image = await sharp(photo).resize(t.width, t.height, { fit: "fill" }).png().toBuffer()
  const masque = await sharp(zone, brut(largeur, hauteur)).resize(t.width, t.height, { fit: "fill", kernel: "nearest" }).png().toBuffer()
  const d = await appeler<{ images: { url: string }[] }>(
    c,
    MODELE_RETOUCHE,
    {
      prompt:
        `Close-up photo of the same hand with manicured fingernails: ${m.consigne}. ` +
        "Each fingernail follows the exact shape and position of the real nail, with a natural cuticle line. " +
        "Photorealistic, lighting and reflections matching the rest of the photo. The fingers and skin stay unchanged.",
      image_url: await enDataUri(image),
      mask_url: `data:image/png;base64,${masque.toString("base64")}`,
      num_images: 1,
      output_format: "jpeg",
      safety_tolerance: "2",
      enhance_prompt: false,
      sync_mode: true,
    },
    COUT.retouche,
  )
  return sharp(await lireImage(d.images?.[0]?.url)).resize(largeur, hauteur, { fit: "fill" }).removeAlpha().png().toBuffer()
}

const CONSIGNES_VERIFICATION = `You are an experienced nail technician checking a virtual manicure try-on before it is shown to the client.
Image 1 is the client's original photo of their hand. Image 2 is the try-on result.
Answer with ONLY a JSON object, no other text: {"style_visible": true | false, "hand_intact": true | false, "reason": "one short sentence"}
- style_visible: true only if the nails in image 2 clearly show the requested design, neatly applied on every visible nail.
- hand_intact: true if the hand, fingers, skin, jewelry and background in image 2 are the same as in image 1, with no extra, missing or deformed finger.`

/** Calcule le rendu d'un essai d'ongles déjà enregistré. Ne lève pas d'erreur : un échec donne statut "echec". */
export async function rendreOngles(e: Contexte & { photo: Buffer; modele: string }): Promise<RenduOngles> {
  const m = modeleOngles(e.modele)
  if (!m) return { statut: "echec", resultat: null }
  try {
    const original = await sharp(e.photo).rotate().removeAlpha().png().toBuffer()
    const { width: largeur = 0, height: hauteur = 0 } = await sharp(original).metadata()
    const n = largeur * hauteur
    const cote = Math.min(largeur, hauteur)

    const ongles = await reperer(e, original, "fingernail", largeur, hauteur)
    let surface = 0
    for (let i = 0; i < n; i++) if (ongles[i]) surface++
    // Moins d'environ 0,05 % de la photo : pas d'ongle assez visible pour un essai fidèle.
    if (surface < n * 0.0005) return { statut: "impossible", resultat: null }

    // Zone repeinte : les ongles, un peu élargis (bord de l'ongle), bien plus pour une pose d'ongles allongés.
    const zone = await dilater(ongles, m.allonge ? cote / 45 : cote / 220, largeur, hauteur)
    const retouche = await repeindre(e, original, zone, m, largeur, hauteur)

    const alpha = await sharp(zone, brut(largeur, hauteur)).blur(Math.max(0.6, cote / 900)).extractChannel(0).raw().toBuffer()
    const sansAlpha = await sharp(retouche).removeAlpha().png().toBuffer()
    // En deux temps : sharp retire la transparence en fin de chaîne, ce qui effacerait le masque ajouté.
    const dessus = await sharp(sansAlpha).joinChannel(alpha, brut(largeur, hauteur)).png().toBuffer()
    const final = await sharp(original).composite([{ input: dessus }]).webp({ quality: 88 }).toBuffer()

    const v = await demanderVision<{ style_visible: boolean; hand_intact: boolean; reason: string }>(
      e,
      CONSIGNES_VERIFICATION,
      `Requested design: ${m.en.nom} — ${m.consigne}.`,
      [await enDataUri(original), await enDataUri(final)],
    )
    const ok = v.style_visible === true && v.hand_intact === true
    const dims = { largeur, hauteur }
    await Promise.all([
      garderEtape(e.essaiId, "ongles-1-original", original),
      garderEtape(e.essaiId, "ongles-2-masque", zone, dims),
      garderEtape(e.essaiId, "ongles-3-retouche", retouche),
      garderEtape(e.essaiId, `ongles-${ok ? "4-final" : "4-refuse"}.webp`, final),
      garderEtape(e.essaiId, "ongles-5-verification.json", Buffer.from(JSON.stringify(v, null, 2))),
    ])
    if (!ok) {
      console.warn(`[rendu] essai d'ongles ${e.essaiId} : résultat écarté (${String(v.reason ?? "").slice(0, 200)})`)
      return { statut: "infidele", resultat: null }
    }
    await writeFile(path.join(DOSSIER_ESSAIS, e.userId, `${e.essaiId}-resultat.webp`), final, { mode: 0o640 })
    return { statut: "pret", resultat: `/medias/essais/${e.userId}/${e.essaiId}-resultat.webp` }
  } catch (err) {
    console.error(`[rendu] essai d'ongles ${e.essaiId} interrompu : ${err instanceof Error ? err.message : err}`)
    return { statut: "echec", resultat: null }
  }
}
