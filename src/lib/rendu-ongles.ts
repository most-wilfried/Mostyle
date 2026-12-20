import "server-only"

import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import sharp from "sharp"

import { modeleOngles } from "@/data/ongles"
import { prisma } from "@/lib/prisma"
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
 * Rendu d'un essai d'ongles (même garde-fous que la coiffure : comptes de test, plafond du mois, journal),
 * sur une ou deux photos (une par main, ou les deux mains sur la même photo) :
 * 0. Modèle importé par la personne : il est d'abord décrit (Gemini 3.8 Flash), puis posé comme un modèle du catalogue.
 *    Couleur choisie : la couleur principale du modèle est remplacée, les autres restent.
 * 1. Repérage des ongles (SAM 3). Aucun ongle trouvé : la main n'est pas assez visible, pas de retouche.
 * 2. Pose guidée par la photo du modèle (Nano Banana) : la main et la photo du modèle sont envoyées
 *    ensemble, les ongles sont repeints d'après la photo. Si l'image rendue est décalée (recadrage),
 *    retouche avec masque (FLUX Pro Fill) d'après la description seule : la main ne peut pas bouger.
 * 3. Assemblage : la photo d'origine pixel pour pixel, sauf sur les ongles (bords adoucis).
 * 4. Vérification (Gemini 3.8 Flash) : le modèle se reconnaît-il, la main est-elle intacte ?
 *    Sinon, aucune image n'est montrée.
 */

const MODELE_RETOUCHE = "fal-ai/flux-pro/v1/fill"
const MODELE_REFERENCE = "fal-ai/nano-banana/edit"
/** Coûts estimés en millièmes de dollar (0,05 $ par mégapixel pour la retouche, envoyée à environ 1 Mpx). */
const COUT = { retouche: 55, reference: 40, reperage: 5, verification: 12 }
/** Pire cas : description d'un modèle importé, puis pour chaque photo repérage, pose guidée, retouche de secours et vérification. */
const coutMax = (photos: number) => COUT.verification + photos * (COUT.reference + COUT.retouche + COUT.reperage + COUT.verification)
/** Ressemblance minimale des contours (corrélation, de 0 à 1) hors des ongles, après recalage : en dessous, la main a bougé. Mesuré : 0,93 à 1 pour une image recalée, 0,53 pour une main tournée. */
const RESSEMBLANCE_MIN = 0.8

type Statut = "pret" | "impossible" | "infidele" | "echec"
/** Résultat de chaque photo (même ordre que les photos envoyées) ; `statut` : le meilleur des deux. */
export type RenduOngles = { statut: Statut; resultat: string | null; photos: { statut: Statut; resultat: string | null }[] }

/** Même règle que la coiffure : clé présente, compte de test, plafond du mois non atteint. */
export async function etatRenduOngles(email: string, photos = 1): Promise<"actif" | "plafond" | "inactif"> {
  if (!process.env.FAL_KEY || !estCompteTest(email)) return "inactif"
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

/** Taille d'envoi proche de 1 Mpx, au même format que la photo (le prix dépend des pixels). */
function tailleEnvoi(largeur: number, hauteur: number) {
  const ratio = Math.min(1, Math.sqrt((1024 * 1024) / (largeur * hauteur)))
  const arrondi = (n: number) => Math.max(256, Math.round((n * ratio) / 16) * 16)
  return { width: arrondi(largeur), height: arrondi(hauteur) }
}

/** Le service ne repeint que la zone blanche du masque : le reste de la photo est conservé. */
async function repeindre(c: Contexte, photo: Buffer, zone: Buffer, m: Pose, largeur: number, hauteur: number) {
  const t = tailleEnvoi(largeur, hauteur)
  const image = await sharp(photo).resize(t.width, t.height, { fit: "fill" }).png().toBuffer()
  const masque = await sharp(zone, brut(largeur, hauteur)).resize(t.width, t.height, { fit: "fill", kernel: "nearest" }).png().toBuffer()
  const d = await appeler<{ images: { url: string }[] }>(
    c,
    MODELE_RETOUCHE,
    {
      prompt:
        `Close-up photo of the same hand with manicured fingernails: ${m.consigne}. ` +
        "Every visible fingernail receives the design, including any nail not shown in the reference: it is completed in the same style as the others. " +
        "If a nail of the client's hand (often the thumb) is seen from the side or only partly visible, paint only the visible part, as it is seen: never rotate, move or reshape a finger, never change the pose of the hand. The result must look natural. " +
        (m.allonge
          ? "The design uses nail extensions: each nail starts at the real cuticle and may extend past the fingertip in the design's shape, whatever the length of the natural nail. "
          : "Each fingernail follows the shape and position of the real nail, with a natural cuticle line. ") +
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

const COTE_ALIGNEMENT = 200

/**
 * Recale l'image rendue sur la photo : le service peut la décaler ou la zoomer un peu.
 * On cherche, sur des images réduites, le zoom et le décalage qui rendent les formes les plus ressemblantes
 * hors des ongles (corrélation : la luminosité et la teinte ne comptent pas), puis on les applique en pleine taille.
 */
export async function aligner(photo: Buffer, rendu: Buffer, zone: Buffer, largeur: number, hauteur: number) {
  const C = COTE_ALIGNEMENT
  // Contours (force du gradient) d'une image réduite et adoucie : le fond uni ne pèse plus, la main et ses bords si.
  const petit = async (img: Buffer) => {
    const g = await sharp(img).resize(C, C, { fit: "fill" }).greyscale().blur(1.2).raw().toBuffer()
    const t = new Float64Array(C * C)
    for (let y = 1; y < C - 1; y++)
      for (let x = 1; x < C - 1; x++) t[y * C + x] = Math.hypot(g[y * C + x + 1] - g[y * C + x - 1], g[(y + 1) * C + x] - g[(y - 1) * C + x])
    return t
  }
  const [a, b, z] = await Promise.all([petit(photo), petit(rendu), sharp(zone, brut(largeur, hauteur)).resize(C, C, { fit: "fill" }).extractChannel(0).raw().toBuffer()])
  // Points comparés : hors des ongles, une ligne sur deux (assez pour juger, deux fois plus rapide).
  const points: number[] = []
  for (let y = 0; y < C; y += 2) for (let x = 0; x < C; x++) if (!z[y * C + x]) points.push(y * C + x)
  const ma = points.reduce((m, i) => m + a[i], 0) / points.length
  const centre = (C - 1) / 2
  function ressemblance(zoom: number, dx: number, dy: number) {
    let sb = 0
    const v = new Float64Array(points.length)
    for (let k = 0; k < points.length; k++) {
      const i = points[k]
      const sx = Math.round((i % C - centre) * zoom + centre + dx)
      const sy = Math.round((Math.floor(i / C) - centre) * zoom + centre + dy)
      v[k] = sx >= 0 && sx < C && sy >= 0 && sy < C ? b[sy * C + sx] : ma
      sb += v[k]
    }
    const mb = sb / points.length
    let ab = 0
    let aa = 0
    let bb = 0
    for (let k = 0; k < points.length; k++) {
      const x = a[points[k]] - ma
      const y = v[k] - mb
      ab += x * y
      aa += x * x
      bb += y * y
    }
    return aa && bb ? ab / Math.sqrt(aa * bb) : 0
  }
  let meilleur = { zoom: 1, dx: 0, dy: 0, r: ressemblance(1, 0, 0) }
  for (const zoom of [0.94, 0.96, 0.98, 1, 1.02, 1.04, 1.06])
    for (let dx = -8; dx <= 8; dx++)
      for (let dy = -8; dy <= 8; dy++) {
        const r = ressemblance(zoom, dx, dy)
        if (r > meilleur.r) meilleur = { zoom, dx, dy, r }
      }
  // Affinage au demi-pixel autour du meilleur réglage.
  for (const zoom of [meilleur.zoom - 0.01, meilleur.zoom, meilleur.zoom + 0.01])
    for (let dx = meilleur.dx - 1; dx <= meilleur.dx + 1; dx += 0.5)
      for (let dy = meilleur.dy - 1; dy <= meilleur.dy + 1; dy += 0.5) {
        const r = ressemblance(zoom, dx, dy)
        if (r > meilleur.r) meilleur = { zoom, dx, dy, r }
      }
  if (meilleur.zoom === 1 && meilleur.dx === 0 && meilleur.dy === 0) return { image: rendu, ressemblance: meilleur.r }
  // Application en pleine taille (plus proche voisin) : chaque pixel de sortie lit l'image rendue recalée.
  const src = await sharp(rendu).removeAlpha().raw().toBuffer()
  const sortie = Buffer.alloc(largeur * hauteur * 3)
  const kx = largeur / C
  const ky = hauteur / C
  const cx = (largeur - 1) / 2
  const cy = (hauteur - 1) / 2
  for (let y = 0; y < hauteur; y++)
    for (let x = 0; x < largeur; x++) {
      const sx = Math.min(largeur - 1, Math.max(0, Math.round((x - cx) * meilleur.zoom + cx + meilleur.dx * kx)))
      const sy = Math.min(hauteur - 1, Math.max(0, Math.round((y - cy) * meilleur.zoom + cy + meilleur.dy * ky)))
      src.copy(sortie, (y * largeur + x) * 3, (sy * largeur + sx) * 3, (sy * largeur + sx) * 3 + 3)
    }
  const image = await sharp(sortie, { raw: { width: largeur, height: hauteur, channels: 3 } }).png().toBuffer()
  return { image, ressemblance: meilleur.r }
}

/**
 * Pose guidée par la photo du modèle : renvoie l'image rendue à la taille de la photo,
 * ou null si elle est décalée par rapport à la photo (comparaison hors des ongles).
 */
async function poserAvecPhoto(c: Contexte, photo: Buffer, reference: Buffer, zone: Buffer, m: Pose, largeur: number, hauteur: number) {
  const d = await appeler<{ images: { url: string }[] }>(
    c,
    MODELE_REFERENCE,
    {
      prompt:
        "Image 1 is a photo of a client's hand. Image 2 shows the nail design the client wants. " +
        "Repaint ONLY the fingernails of image 1 with the nail design of image 2: same colors, finish, nail art, and accent nails on the same fingers. " +
        "A nail hidden or cut off in image 2 is completed in the same style as the others. " +
        "The thumb is often hidden or blurry in design photos: if so, design the thumbnail yourself so it matches the other nails (same base, colors and style) and looks the most harmonious. " +
        "If a nail of the client's hand (often the thumb) is seen from the side or only partly visible, paint only the visible part, as it is seen: never rotate, move or reshape a finger, never change the pose of the hand. The result must look natural. " +
        (m.allonge ? "The design uses nail extensions: nails may extend past the fingertips in the design's shape, whatever the natural nail length. " : "") +
        `Design notes: ${m.consigne}. ` +
        "Keep everything else exactly as in image 1: same hand, skin, fingers and their position, jewelry, watch, background, framing and lighting. Return the whole photo with the same framing.",
      image_urls: [await enDataUri(photo), await enDataUri(reference)],
      num_images: 1,
      aspect_ratio: "auto",
      output_format: "png",
      sync_mode: true,
    },
    COUT.reference,
  )
  const rendu = await sharp(await lireImage(d.images?.[0]?.url)).resize(largeur, hauteur, { fit: "fill" }).removeAlpha().png().toBuffer()
  const { image, ressemblance } = await aligner(photo, rendu, zone, largeur, hauteur)
  await garderEtape(c.essaiId, `ongles-3a-guidee-${ressemblance.toFixed(3)}`, image)
  return { rendu: ressemblance >= RESSEMBLANCE_MIN ? image : null, ecart: ressemblance }
}

const CONSIGNES_VERIFICATION = `You are an experienced nail technician checking a virtual manicure try-on before it is shown to the client.
Image 1 is the client's original photo of their hand. Image 2 is the try-on result.
Important: nail length and nail shape do NOT matter. Clients wear extensions (press-on or gel tips) that are glued and filed, so short natural nails can receive long or pointed designs, and long designs can appear shorter. Never reject a result because of nail length, shape, or a nail tip going past the fingertip.
Answer with ONLY a JSON object, no other text: {"style_visible": true | false, "hand_intact": true | false, "reason": "one short sentence"}
- style_visible: true if the nails in image 2 show the requested design (its colors and main details) on the visible nails. Small differences in the details are fine; answer false only if the design is clearly missing or is a different design.
- hand_intact: true if the hand stays the same person's hand: same skin, same fingers in the same position and angle (no finger rotated or moved), no extra, missing or badly deformed finger. Changes right around the nails and fingertips (where extensions are added) are fine.
- A thumb seen from the side may show only part of its nail: that is fine. A thumbnail designed to match the others, when the design photo does not show it, is fine.`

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
    const cote = Math.min(largeur, hauteur)

    // Jusqu'à 10 ongles (les deux mains sur une même photo) : chaque ongle est une zone.
    const ongles = await reperer(e, original, "fingernail", largeur, hauteur, 12)
    let surface = 0
    for (let i = 0; i < n; i++) if (ongles[i]) surface++
    // Moins d'environ 0,05 % de la photo : pas d'ongle assez visible pour un essai fidèle.
    if (surface < n * 0.0005) return { statut: "impossible", resultat: null }

    // Zone repeinte : les ongles, un peu élargis (bord de l'ongle), bien plus pour une pose d'ongles allongés.
    const zone = await dilater(ongles, m.allonge ? cote / 45 : cote / 220, largeur, hauteur)
    // Pose guidée par la photo du modèle ; si l'image rendue est décalée, retouche avec masque d'après la description.
    const guidee = reference ? await poserAvecPhoto(e, original, reference, zone, m, largeur, hauteur) : null
    if (guidee && !guidee.rendu) console.warn(`[rendu] essai d'ongles ${e.essaiId} : pose guidée décalée (ressemblance ${guidee.ecart.toFixed(3)}), retouche avec masque`)
    const retouche = guidee?.rendu ?? (await repeindre(e, original, zone, m, largeur, hauteur))

    const alpha = await sharp(zone, brut(largeur, hauteur)).blur(Math.max(0.6, cote / 900)).extractChannel(0).raw().toBuffer()
    const sansAlpha = await sharp(retouche).removeAlpha().png().toBuffer()
    // En deux temps : sharp retire la transparence en fin de chaîne, ce qui effacerait le masque ajouté.
    const dessus = await sharp(sansAlpha).joinChannel(alpha, brut(largeur, hauteur)).png().toBuffer()
    const final = await sharp(original).composite([{ input: dessus }]).webp({ quality: 88 }).toBuffer()

    const v = await demanderVision<{ style_visible: boolean; hand_intact: boolean; reason: string }>(
      e,
      CONSIGNES_VERIFICATION,
      `Requested design: ${m.nom} — ${m.consigne}.`,
      [await enDataUri(original), await enDataUri(final)],
    )
    const ok = v.style_visible === true && v.hand_intact === true
    const dims = { largeur, hauteur }
    await Promise.all([
      garderEtape(e.essaiId, etape("1-original"), original),
      garderEtape(e.essaiId, etape("2-masque"), zone, dims),
      garderEtape(e.essaiId, etape("3-retouche"), retouche),
      garderEtape(e.essaiId, `${etape(ok ? "4-final" : "4-refuse")}.webp`, final),
      garderEtape(e.essaiId, `${etape("5-verification")}.json`, Buffer.from(JSON.stringify({ pose: m, ...v }, null, 2))),
    ])
    if (!ok) {
      const raison = String(v.reason ?? "").slice(0, 300)
      console.warn(`[rendu] essai d'ongles ${e.essaiId} (photo ${rang + 1}) : résultat écarté (${raison})`)
      // Raison gardée en base (sans coût) pour comprendre un refus sans accès à la console du serveur.
      await prisma.appelRendu.create({
        data: { userId: e.userId, essaiId: e.essaiId, fournisseur: "mostyle", modele: "verification-ongles", statut: "refuse", erreur: `style ${v.style_visible} · main ${v.hand_intact} · ${raison}`, coutMilliDollars: 0 },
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
