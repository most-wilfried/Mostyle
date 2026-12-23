import "server-only"

import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { fal } from "@fal-ai/client"
import sharp from "sharp"

import { COIFFURES, type CoiffureExemple } from "@/data/coiffures"
import { DOSSIER_ESSAIS, estCompteTest } from "@/lib/essais"
import { prisma } from "@/lib/prisma"

/*
 * Rendu d'un essai (tous les services passent par fal.ai, clé FAL_KEY) :
 * 1. Analyse (Gemini 3.8 Flash, avec réflexion) : la coiffure visée, les cheveux et la barbe de la personne,
 *    et ce qui est réalisable. Rien de réalisable : pas d'image, une explication et des suggestions.
 *    En même temps, repérage (SAM 3) des cheveux, du visage et, pour une coiffure à barbe, de la barbe.
 * 2. Retouche (Nano Banana Pro ; Nano Banana avec RENDU_MODELE_RETOUCHE, moins cher mais moins fidèle) : la photo de la personne ET la photo de la coiffure visée, avec la consigne
 *    limitée au réalisable. Le service voit la vraie coiffure au lieu d'une simple description.
 * 3. Repérage des cheveux sur la retouche.
 * 4. Assemblage : l'image finale reste la photo d'origine, pixel pour pixel, sauf dans les cheveux
 *    (avant ou après), le bord du front (raccord progressif) et, si la personne le veut, la barbe.
 *    Yeux, nez, bouche, vêtements et fond ne bougent jamais.
 * 5. Vérification (Gemini 3.8 Flash) : la coiffure visée se reconnaît-elle vraiment sur le résultat ?
 *    Sinon, aucune image n'est montrée (statut "infidele") : un résultat raté donnerait une fausse idée.
 * 6. Autres vues, si la personne les demande (profils, dessus, arrière) : chaque vue reçoit la même
 *    coiffure, à partir du résultat de face, puis passe par le même repérage, assemblage et vérification.
 *    Une vue ratée n'est pas montrée ; les autres restent.
 *
 * Choix de la personne : garder sa barbe ou la tailler comme le modèle, garder son contour
 * (ligne du front, tempes) ou le refaire comme le modèle.
 *
 * Garde-fous, car chaque appel est payant :
 * - FAL_KEY absente : pas d'appel, l'essai reste une simulation ;
 * - seuls les comptes de RENDU_COMPTES_TEST (e-mails séparés par des virgules) ont le vrai rendu ;
 * - plafond mensuel RENDU_PLAFOND_DOLLARS (1 $ par défaut) : pas pour les comptes de test (sauf RENDU_PLAFOND_TEST=oui) ;
 * - aucun renvoi automatique (un renvoi est un nouvel appel payé) ; chaque appel est noté (appel_rendu) ;
 * - images envoyées dans la requête et reçues dans la réponse (sync_mode) : rien n'est stocké chez fal.ai.
 */

const MODELE_ANALYSE = "google/gemini-3.8-flash"
/** Modèles de retouche possibles et leur prix par image (millièmes de dollar). Choix : RENDU_MODELE_RETOUCHE. */
const RETOUCHES = { "fal-ai/nano-banana/edit": 40, "fal-ai/nano-banana-pro/edit": 150 } as const
type ModeleRetouche = keyof typeof RETOUCHES
const MODELE_RETOUCHE: ModeleRetouche =
  process.env.RENDU_MODELE_RETOUCHE && process.env.RENDU_MODELE_RETOUCHE in RETOUCHES ? (process.env.RENDU_MODELE_RETOUCHE as ModeleRetouche) : "fal-ai/nano-banana-pro/edit"
const MODELE_REPERAGE = "fal-ai/sam-3/image"

/** Coûts estimés en millièmes de dollar (retouche selon le modèle, 0,005 $ par repérage). */
const COUT = { analyse: 12, retouche: RETOUCHES[MODELE_RETOUCHE], reperage: 5 }
/** Pire cas pour la face : analyse + retouche + 4 repérages (cheveux avant et après, visage, barbe) + vérification. */
const COUT_MAX_FACE = 2 * COUT.analyse + COUT.retouche + 4 * COUT.reperage
/** Pire cas pour chaque autre vue : retouche + 4 repérages + vérification. */
const COUT_MAX_VUE = COUT.analyse + COUT.retouche + 4 * COUT.reperage
const coutMax = (autresVues: number) => COUT_MAX_FACE + autresVues * COUT_MAX_VUE

/**
 * Photo de référence pour les coiffures du catalogue qui n'ont pas encore la leur :
 * une photo d'exemple du site montrant la coiffure. À remplacer par une vraie photo du catalogue.
 */
const REFERENCES_SUPPLEMENTAIRES: Record<string, string> = { waves: "demo/homme-waves.jpg" }

/** Chemin de la photo qui montre la coiffure visée, ou null si aucune n'existe. */
function photoReference(coiffure: Cible) {
  if (coiffure.photo) return path.join(process.cwd(), "public", "coiffures", coiffure.photo.fichier)
  const autre = REFERENCES_SUPPLEMENTAIRES[coiffure.slug]
  return autre ? path.join(process.cwd(), "public", autre) : null
}

export type Faisabilite = "complet" | "adapte" | "impossible"
/** Choix de la personne avant l'essai. */
export type OptionsEssai = {
  barbe: "garder" | "modele"
  contour: "garder" | "modele"
  /** Couleur demandée, décrite pour la consigne (anglais) ; null = couleurs du modèle. */
  couleur: string | null
}
/** La coiffure visée : du catalogue, ou importée par la personne (slug "perso"). */
type Cible = Pick<CoiffureExemple, "slug" | "en"> & { photo?: CoiffureExemple["photo"] }
const CIBLE_PERSO: Cible = {
  slug: "perso",
  en: { nom: "Hairstyle from the client's reference photo", resume: "the exact hairstyle shown in the reference photo", entretien: "" },
}
export type VueRendue = "gauche" | "droite" | "dessus" | "arriere"
export type Rendu = {
  statut: "pret" | "impossible" | "infidele" | "echec"
  resultat: string | null
  faisabilite: Faisabilite | null
  messageFr: string | null
  messageEn: string | null
  suggestions: string[]
  /** Autres vues rendues avec la même coiffure (seulement celles qui ont réussi la vérification). */
  vues: { vue: VueRendue; resultat: string }[]
}

export type Contexte = { userId: string; essaiId: string }

export function plafondMilliDollars() {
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

/**
 * "actif" : cet essai peut recevoir un vrai rendu (clé présente, et compte de test ou essai payé avec des crédits).
 * "plafond" : il y aurait droit, mais le plafond du mois est atteint. "inactif" : simulation prévue.
 * Comptes de test : sans limite, sauf si RENDU_PLAFOND_TEST=oui. Essais payés : plafond du mois (RENDU_PLAFOND_DOLLARS).
 * Les essais gratuits des vrais comptes restent simulés pour l'instant.
 */
export async function etatRendu(email: string, autresVues = 0, paye = false): Promise<"actif" | "plafond" | "inactif"> {
  if (!process.env.FAL_KEY) return "inactif"
  const test = estCompteTest(email)
  if (!test && !paye) return "inactif"
  if (test && process.env.RENDU_PLAFOND_TEST !== "oui") return "actif"
  return (await depenseDuMois()) + coutMax(autresVues) <= plafondMilliDollars() ? "actif" : "plafond"
}

/** Un appel à fal.ai, noté dans le journal (même en cas d'échec : il peut avoir été facturé). */
export async function appeler<T>(c: Contexte, modele: string, input: Record<string, unknown>, cout: number | ((d: T) => number)): Promise<T> {
  let requete: string | null = null
  const debut = Date.now()
  const noter = (statut: string, milli: number, erreur?: string) =>
    prisma.appelRendu.create({
      data: { userId: c.userId, essaiId: c.essaiId, fournisseur: "fal", modele, requete, statut, erreur, coutMilliDollars: milli, dureeMs: Date.now() - debut },
    })
  try {
    const r = await fal.subscribe(modele, {
      input,
      storageSettings: { expiresIn: 3600 },
      timeout: 120_000,
      onEnqueue: (id) => void (requete = id),
    })
    requete = r.requestId
    const d = r.data as T
    await noter("ok", typeof cout === "number" ? cout : cout(d))
    return d
  } catch (err) {
    const message = err instanceof Error ? err.message.slice(0, 300) : "Erreur inconnue"
    console.error(`[rendu] échec ${modele} (requête ${requete ?? "inconnue"}) : ${message}`)
    await noter("echec", typeof cout === "number" ? cout : COUT.analyse, message)
    throw err
  }
}

export async function enDataUri(contenu: Buffer) {
  const jpeg = await sharp(contenu).jpeg({ quality: 88 }).toBuffer()
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`
}

/** Lit une image renvoyée par fal.ai : data URI (sync_mode) ou adresse de fal.ai. */
export async function lireImage(url: string | undefined) {
  if (!url) throw new Error("Réponse sans image")
  if (url.startsWith("data:")) return Buffer.from(url.slice(url.indexOf(",") + 1), "base64")
  const hote = new URL(url).hostname
  if (!/(^|\.)fal\.(media|ai|run)$/.test(hote)) throw new Error(`Image hors de fal.ai (${hote})`)
  return Buffer.from(await (await fetch(url)).arrayBuffer())
}

// ---------------------------------------------------------------- 1. Analyse

const CONSIGNES_ANALYSE = `You are an experienced barber and hairstylist preparing a realistic virtual try-on.
Image 1 is the client's photo. Image 2, when present, shows the target hairstyle on ANOTHER person: use it only to understand the hair and beard style. Never describe or reuse that person's face, skin, clothing, accessories or background.

Realism rules (only what a real barber or hairstylist could do today, in one visit):
- Hair can be cut shorter, shaved, faded, lined up, shaped, brushed into waves, twisted, coiled, braided or dyed, only if the client's current hair is long enough for that technique.
- Natural hair can never become longer or denser than it is now. The only exception is styles made with added extensions (box braids, knotless braids, crochet, weave, wig, faux locs), which need at least about 3 cm of natural hair.
- 360 waves need short coily or curly hair of at least about 1 cm, close to the scalp.
- A beard can be trimmed, shortened, outlined, shaped or shaved, but never made longer, thicker or fuller than the client's current beard. Patchy or light beards stay as dense as they are now.
- Follow the client's choices given in the request for the beard and for the hairline. When the client keeps the beard, edit_beard is false and the beard is never mentioned as changed. When the client keeps the hairline, the edit never moves the hairline or adds a line-up.
- Look carefully at image 1 before judging length: estimate the hair length in centimetres on top and on the sides.
- Hair color follows the client's choice given in the request. Always state the final hair color in edit_instruction.

Answer with ONLY a JSON object, no other text:
{
  "client_hair": "current length, texture and density of the client's hair",
  "client_beard": "none, stubble, light, medium or full, with a short description",
  "feasibility": "full" | "adapted" | "impossible",
  "edit_instruction": "",
  "edit_beard": false,
  "message_fr": "",
  "message_en": "",
  "suggestions": []
}
- feasibility: "full" if the style can be reproduced as shown, "adapted" if only part of it is achievable (for example the haircut but not the beard density), "impossible" if nothing meaningful is achievable.
- edit_instruction (English, empty if impossible): a precise description of the FINAL hair (and beard, only if edit_beard is true) achievable for this client: length on top and on the sides, texture, shape, parting, hairline, edges, beard shape and length. Describe only the hair and beard.
- edit_beard: true only if the achievable result changes the beard (trim, shape, outline, shave).
- message_fr and message_en: empty when feasibility is "full". Otherwise one or two short, kind sentences addressed to the client ("vous" in French), saying what could not be reproduced and why, and what the image shows instead (or, if impossible, what would be needed). Never write in the first person ("I", "je"): describe the image ("L'image montre…", "The image shows…"). Do not mention any technology, software or artificial intelligence.
- suggestions: when feasibility is "adapted" or "impossible", up to 3 slugs from the catalogue below that are achievable with the client's current hair. Otherwise [].`

type Analyse = {
  feasibility: "full" | "adapted" | "impossible"
  edit_instruction: string
  edit_beard: boolean
  message_fr: string
  message_en: string
  suggestions: string[]
}

/** Question posée au modèle de vision ; la réponse attendue est un objet JSON. */
export async function demanderVision<T>(c: Contexte, consignes: string, prompt: string, images: string[]): Promise<Partial<T>> {
  const d = await appeler<{ output: string; usage?: { cost?: number } }>(
    c,
    "openrouter/router/vision",
    { model: MODELE_ANALYSE, system_prompt: consignes, prompt, image_urls: images, reasoning: true, max_tokens: 3000 },
    (r) => Math.max(1, Math.ceil((r.usage?.cost ?? COUT.analyse / 1000) * 1000)),
  )
  return JSON.parse(d.output.slice(d.output.indexOf("{"), d.output.lastIndexOf("}") + 1)) as Partial<T>
}

const CHOIX_BARBE = {
  garder: "Client's choice: keep the beard and moustache exactly as they are now.",
  modele: "Client's choice: trim and shape the beard like the target style when achievable (trim, shape, outline or shave only).",
}
/** Couleur choisie : la couleur principale (la plus visible) du modèle devient celle-ci ; les autres restent. */
function choixCouleur(couleur: string | null) {
  return couleur
    ? `Client's choice of hair color: ${couleur}. The main, most visible color of the target style becomes this color; any secondary colors of the style (highlights, tips, streaks) stay as in the style. Dyeing is always achievable.`
    : "Client's choice of hair color: keep the colors of the target style (or the client's natural color if the style shows natural hair)."
}

const CHOIX_CONTOUR = {
  garder: "Client's choice: keep the natural hairline, temples and edges where they are now (no new line-up).",
  modele: "Client's choice: shape the hairline, temples and edges like the target style (line-up) when achievable.",
}

async function analyser(c: Contexte, photo: Buffer, coiffure: Cible, reference: Buffer | null, options: OptionsEssai): Promise<Analyse> {
  const images = [await enDataUri(photo)]
  if (reference) images.push(await enDataUri(reference))
  const catalogue = COIFFURES.map((x) => `${x.slug}: ${x.en.nom} (${x.univers === "homme" ? "men" : "women"}) — ${x.en.resume}`).join("\n")
  const a = await demanderVision<Analyse>(
    c,
    CONSIGNES_ANALYSE,
    `Target style: ${coiffure.en.nom} — ${coiffure.en.resume}${images.length > 1 ? " (shown in image 2)" : ""}. ` +
      `${CHOIX_BARBE[options.barbe]} ${CHOIX_CONTOUR[options.contour]} ${choixCouleur(options.couleur)}\n\nCatalogue:\n${catalogue}`,
    images,
  )
  const feasibility = a.feasibility === "full" || a.feasibility === "adapted" || a.feasibility === "impossible" ? a.feasibility : null
  if (!feasibility) throw new Error("Analyse illisible")
  if (feasibility !== "impossible" && !a.edit_instruction?.trim()) throw new Error("Analyse sans consigne")
  return {
    feasibility,
    edit_instruction: (a.edit_instruction ?? "").trim().slice(0, 1200),
    // La barbe ne change que si la personne l'a demandé.
    edit_beard: a.edit_beard === true && options.barbe === "modele",
    message_fr: (a.message_fr ?? "").trim().slice(0, 500),
    message_en: (a.message_en ?? "").trim().slice(0, 500),
    suggestions: (a.suggestions ?? []).filter((s) => s !== coiffure.slug && COIFFURES.some((x) => x.slug === s)).slice(0, 3),
  }
}

// ---------------------------------------------------------------- 2. Repérage

/** Masque brut (1 canal, largeur × hauteur, 0 ou 255) de ce que décrit `cible`, vide si rien n'est trouvé. */
/** `maxMasques` : nombre de zones gardées (4 suffit pour les cheveux ; jusqu'à 10 ongles sur une photo des deux mains). */
export async function reperer(c: Contexte, image: Buffer, cible: string, largeur: number, hauteur: number, maxMasques = 4) {
  const d = await appeler<{ masks?: { url: string }[] }>(
    c,
    MODELE_REPERAGE,
    { image_url: await enDataUri(image), prompt: cible, apply_mask: false, return_multiple_masks: true, max_masks: maxMasques, output_format: "png", sync_mode: true },
    COUT.reperage,
  )
  const sortie = Buffer.alloc(largeur * hauteur)
  for (const m of d.masks ?? []) {
    const calque = await sharp(await lireImage(m.url)).resize(largeur, hauteur, { fit: "fill" }).greyscale().extractChannel(0).raw().toBuffer()
    for (let i = 0; i < sortie.length; i++) if (calque[i] >= 128) sortie[i] = 255
  }
  return sortie
}

// ---------------------------------------------------------------- 3. Retouche

export const brut = (largeur: number, hauteur: number) => ({ raw: { width: largeur, height: hauteur, channels: 1 as const } })

/** Agrandit un masque d'environ `rayon` pixels dans toutes les directions. */
export async function dilater(m: Buffer, rayon: number, largeur: number, hauteur: number) {
  if (rayon < 1) return m
  // Flou puis seuil bas, en deux temps (sharp appliquerait le seuil avant le flou dans une même chaîne).
  const flou = await sharp(m, brut(largeur, hauteur)).blur(Math.max(0.3, rayon / 1.9)).extractChannel(0).raw().toBuffer()
  for (let i = 0; i < flou.length; i++) flou[i] = flou[i] >= 8 ? 255 : 0
  return flou
}

const GARDER_LE_RESTE =
  "Change nothing else: same person and identity, same face, eyes, eyebrows, nose, lips, skin tone, expression, ears, jewelry, clothing, background, framing, head pose, camera angle and lighting. " +
  "Photorealistic result with natural hair texture, realistic strands and a natural hairline."

function consigneBarbeContour(barbe: boolean, contour: OptionsEssai["contour"], couleur: string | null) {
  return (
    (couleur
      ? `Hair color: ${couleur}. If the target style has several colors, only its main, most visible color becomes ${couleur}; keep its secondary colors. `
      : "") +
    (barbe ? "Trim and shape the beard as described, never making it longer or denser. " : "Keep the beard and moustache exactly as they are. ") +
    (contour === "garder" ? "Keep the client's own hairline, temples and edges exactly where they are: do not add a line-up. " : "Shape the hairline, temples and edges like the target style. ")
  )
}

/** Consigne pour la face. Image 1 : la personne. Image 2 (si elle existe) : la coiffure visée sur une autre personne. */
function consigneFace(consigne: string, reference: boolean, barbe: boolean, contour: OptionsEssai["contour"], couleur: string | null) {
  return (
    "Hairstyle replacement. " +
    (reference
      ? "Image 1 is the client. Image 2 shows the target hairstyle on a different person. Completely replace the current hairstyle of the person in image 1 with the hairstyle shown in image 2. "
      : "Completely replace the current hairstyle of the person in this photo with a new one. ") +
    `Target result: ${consigne} ` +
    "The new hairstyle must be obvious at first glance: reproduce its pattern, texture, parting, edges and shape clearly, fitted to the client's own head shape, hairline and head angle. " +
    "Do not keep the texture of the old hairstyle and do not make a subtle or partial change. " +
    consigneBarbeContour(barbe, contour, couleur) +
    (reference ? "Never copy the face, skin, makeup, jewelry or clothing of image 2. " : "") +
    GARDER_LE_RESTE
  )
}

const ANGLES: Record<VueRendue, string> = {
  gauche: "from the client's left side (left profile)",
  droite: "from the client's right side (right profile)",
  dessus: "from above (top of the head)",
  arriere: "from behind (back of the head)",
}

/** Consigne pour une autre vue. Image 1 : la vue. Image 2 : la face déjà coiffée. Image 3 : la coiffure visée. */
function consigneVue(vue: VueRendue, consigne: string, reference: boolean, barbe: boolean, contour: OptionsEssai["contour"], couleur: string | null) {
  return (
    `Hairstyle replacement, consistent across views. Image 1 shows the client ${ANGLES[vue]}. ` +
    "Image 2 shows the same client from the front, already wearing the new hairstyle. " +
    (reference ? "Image 3 shows the target hairstyle on a different person. " : "") +
    "Completely replace the current hairstyle in image 1 with exactly the same new hairstyle as in image 2, as it would look from this angle: same length, pattern, texture, parting, edges and color. " +
    `Target result: ${consigne} ` +
    "Do not keep the texture of the old hairstyle and do not make a subtle or partial change. " +
    consigneBarbeContour(barbe, contour, couleur) +
    "Never copy the framing, pose, background or clothing of image 2" +
    (reference ? " or image 3" : "") +
    ". " +
    GARDER_LE_RESTE
  )
}

/** Retouche ; la sortie est remise à la taille exacte de la photo pour l'assemblage. */
async function retoucher(c: Contexte, images: Buffer[], prompt: string, largeur: number, hauteur: number) {
  const d = await appeler<{ images: { url: string }[] }>(
    c,
    MODELE_RETOUCHE,
    {
      prompt,
      image_urls: await Promise.all(images.map(enDataUri)),
      num_images: 1,
      output_format: "jpeg",
      aspect_ratio: "auto",
      sync_mode: true,
      ...(MODELE_RETOUCHE === "fal-ai/nano-banana-pro/edit" ? { resolution: "1K" } : {}),
    },
    COUT.retouche,
  )
  return sharp(await lireImage(d.images?.[0]?.url)).resize(largeur, hauteur, { fit: "fill" }).removeAlpha().png().toBuffer()
}

// ---------------------------------------------------------------- 4. Assemblage

/** Rétrécit un masque d'environ `rayon` pixels. */
async function eroder(m: Buffer, rayon: number, largeur: number, hauteur: number) {
  const inverse = Buffer.alloc(m.length)
  for (let i = 0; i < m.length; i++) inverse[i] = m[i] ? 0 : 255
  const d = await dilater(inverse, rayon, largeur, hauteur)
  for (let i = 0; i < d.length; i++) d[i] = d[i] ? 0 : 255
  return d
}

type Zone = {
  /** Où la retouche est reprise (0 ou 255). */
  zone: Buffer
  /** Haut du visage (front, tempes), au-dessus de la ligne des yeux : raccord large et doux. */
  front: Buffer
  /** Visage sous la ligne des yeux (yeux, nez, bouche, barbe gardée) : toujours la photo d'origine. */
  strict: Buffer
  /** Largeur du raccord sur le front, en pixels. */
  bande: number
  /** Ligne des yeux (pixels depuis le haut), ou 0 sans visage. */
  limite: number
}

/**
 * Zone reprise de la retouche : les cheveux d'avant et d'après (légèrement élargis pour les mèches fines),
 * plus le bord du front, où la nouvelle ligne des cheveux se raccorde à la peau ; jamais les yeux, le nez,
 * la bouche ni le bas du visage d'origine. Plus la barbe d'origine si la personne veut la tailler
 * (elle peut réduire, pas grandir).
 */
async function zoneReprise(m: { avant: Buffer; apres: Buffer; visage: Buffer; barbe: Buffer | null }, largeur: number, hauteur: number): Promise<Zone> {
  const cote = Math.min(largeur, hauteur)
  const marge = cote / 150
  const bande = cote / 25
  const [avant, apres, coeur] = await Promise.all([
    dilater(m.avant, marge, largeur, hauteur),
    dilater(m.apres, marge, largeur, hauteur),
    eroder(m.visage, bande, largeur, hauteur),
  ])
  // Ligne des yeux : environ 30 % de la hauteur du visage sous son sommet.
  let haut = hauteur
  let bas = -1
  for (let i = 0; i < m.visage.length; i++) {
    if (!m.visage[i]) continue
    const y = Math.floor(i / largeur)
    if (y < haut) haut = y
    if (y > bas) bas = y
  }
  const limite = bas < 0 ? 0 : haut + 0.3 * (bas - haut)
  const n = largeur * hauteur
  const zone = Buffer.alloc(n)
  const front = Buffer.alloc(n)
  const strict = Buffer.alloc(n)
  for (let i = 0; i < n; i++) {
    if (!m.visage[i]) zone[i] = Math.max(avant[i], apres[i])
    else if (Math.floor(i / largeur) < limite) {
      front[i] = 1
      zone[i] = coeur[i] ? 0 : 255
    } else strict[i] = 1
  }
  if (m.barbe)
    for (let i = 0; i < n; i++)
      if (m.barbe[i]) {
        zone[i] = 255
        strict[i] = 0
      }
  return { zone, front, strict, bande, limite }
}

/**
 * Écart moyen (0 à 255) entre la photo et la retouche là où rien ne doit changer.
 * Un écart fort signale une retouche décalée : il est noté pour le suivi de la qualité.
 */
async function ecartHorsZone(original: Buffer, retouche: Buffer, zone: Buffer, largeur: number, hauteur: number) {
  const [o, r] = await Promise.all([sharp(original).greyscale().raw().toBuffer(), sharp(retouche).greyscale().raw().toBuffer()])
  let somme = 0
  let n = 0
  for (let i = 0; i < largeur * hauteur; i++) {
    if (zone[i]) continue
    somme += Math.abs(o[i] - r[i])
    n++
  }
  return n ? somme / n : 0
}

/**
 * Ajuste les couleurs de la retouche sur la photo, mesurées là où rien ne doit changer
 * (le service décale parfois légèrement la lumière) : évite une marque au raccord.
 */
export async function accorderCouleurs(original: Buffer, retouche: Buffer, alpha: Buffer, largeur: number, hauteur: number) {
  const o = await sharp(original).removeAlpha().raw().toBuffer()
  const r = await sharp(retouche).removeAlpha().raw().toBuffer()
  const so = [0, 0, 0]
  const sr = [0, 0, 0]
  for (let i = 0; i < largeur * hauteur; i++) {
    if (alpha[i] > 8) continue
    for (let k = 0; k < 3; k++) {
      so[k] += o[i * 3 + k]
      sr[k] += r[i * 3 + k]
    }
  }
  const gain = so.map((v, k) => Math.min(1.15, Math.max(0.87, v / Math.max(1, sr[k]))))
  return sharp(retouche).removeAlpha().linear(gain, [0, 0, 0]).png().toBuffer()
}

/**
 * Photo d'origine, pixel pour pixel, partout sauf dans la zone reprise. Bords des cheveux adoucis finement
 * (pas de reste des anciens cheveux) ; sur le front, un raccord large et progressif, sans trait visible,
 * qui s'éteint avant la ligne des yeux.
 */
async function assembler(original: Buffer, retouche: Buffer, z: Zone, largeur: number, hauteur: number) {
  const fin = Math.max(1, Math.min(largeur, hauteur) / 500)
  const [aFin, aLarge] = await Promise.all([
    sharp(z.zone, brut(largeur, hauteur)).blur(fin).extractChannel(0).raw().toBuffer(),
    sharp(z.zone, brut(largeur, hauteur)).blur(Math.max(fin, z.bande / 2.5)).extractChannel(0).raw().toBuffer(),
  ])
  const alpha = Buffer.alloc(largeur * hauteur)
  for (let i = 0; i < alpha.length; i++) {
    if (z.strict[i]) continue
    if (!z.front[i]) {
      alpha[i] = aFin[i]
      continue
    }
    const y = Math.floor(i / largeur)
    alpha[i] = Math.round(aLarge[i] * Math.min(1, Math.max(0, (z.limite - y) / z.bande)))
  }
  const couleurs = await accorderCouleurs(original, retouche, alpha, largeur, hauteur)
  // En deux temps : sharp retire la transparence en fin de chaîne, ce qui effacerait le masque ajouté.
  const dessus = await sharp(couleurs).joinChannel(alpha, brut(largeur, hauteur)).png().toBuffer()
  const final = await sharp(original).removeAlpha().composite([{ input: dessus }]).webp({ quality: 88 }).toBuffer()
  return { final, alpha }
}

// ---------------------------------------------------------------- 5. Vérification

const CONSIGNES_VERIFICATION = `You are an experienced barber checking a virtual hairstyle try-on before it is shown to the client.
Image 1 is the client's original photo. Image 2 is the try-on result. Image 3, when present, shows the target hairstyle on another person.
Answer with ONLY a JSON object, no other text: {"style_visible": true | false, "same_person": true | false, "reason": "one short sentence"}
- style_visible: true only if someone who knows hairstyles would immediately recognise the target style in image 2, with its characteristic pattern and shape clearly visible (for example the ripples of 360 waves, the separate braids of cornrows or box braids, the gradient of a fade). A barely visible, partial or subtle change is false. If image 1 already shows the target style, judge only whether image 2 shows it clearly.
- same_person: true if the face in image 2 is clearly the same person as in image 1.`

const CONSIGNES_VERIFICATION_VUE = `You are an experienced barber checking one view of a virtual hairstyle try-on before it is shown to the client.
Image 1 is the client's original photo from this angle. Image 2 is the try-on result from the same angle. Image 3 shows the same client from the front with the intended new hairstyle.
Answer with ONLY a JSON object, no other text: {"style_visible": true | false, "same_person": true | false, "reason": "one short sentence"}
- style_visible: true only if image 2 clearly shows the same hairstyle as image 3, as it would look from this angle, with its characteristic pattern and shape visible. A barely visible, partial or inconsistent change is false.
- same_person: true if image 2 is clearly the same person, pose and framing as image 1 (when no face is visible, judge the head, ears, neck and clothing).`

/**
 * Vrai si la coiffure visée se reconnaît sur le résultat, sans changement de personne.
 * Pour une autre vue, `modele` est la face déjà coiffée ; sinon, la photo de la coiffure visée.
 */
async function verifier(c: Contexte, original: Buffer, final: Buffer, modele: Buffer | null, coiffure: Cible, couleur: string | null, vue?: VueRendue) {
  const images = [await enDataUri(original), await enDataUri(final)]
  if (modele) images.push(await enDataUri(modele))
  const v = await demanderVision<{ style_visible: boolean; same_person: boolean; reason: string }>(
    c,
    vue ? CONSIGNES_VERIFICATION_VUE : CONSIGNES_VERIFICATION,
    `Target style: ${coiffure.en.nom} — ${coiffure.en.resume}.${vue ? ` The photos are taken ${ANGLES[vue]}.` : ""}` +
      (couleur ? ` Requested hair color: ${couleur}. style_visible is false if the main hair color in image 2 is clearly not this color.` : ""),
    images,
  )
  return { ok: v.style_visible === true && v.same_person === true, raison: String(v.reason ?? "").slice(0, 300) }
}

// ---------------------------------------------------------------- Parcours complet

/**
 * En développement seulement : RENDU_DEBUG_DOSSIER garde les étapes (retouche, masques)
 * pour régler l'assemblage sans refaire d'appel payant.
 */
export async function garderEtape(essaiId: string, nom: string, contenu: Buffer, dims?: { largeur: number; hauteur: number }) {
  const dossier = process.env.RENDU_DEBUG_DOSSIER
  if (!dossier || process.env.NODE_ENV === "production" && !process.env.RENDU_DEBUG_PROD) return
  await mkdir(path.join(dossier, essaiId), { recursive: true })
  const png = dims ? await sharp(contenu, brut(dims.largeur, dims.hauteur)).png().toBuffer() : contenu
  await writeFile(path.join(dossier, essaiId, nom.includes(".") ? nom : `${nom}.png`), png)
}

type Essai = Contexte & {
  photo: Buffer
  coiffure: string
  /** Photo du modèle importé par la personne (coiffure "perso"). */
  referencePerso?: Buffer | null
  options: OptionsEssai
  /** Autres vues à rendre avec la même coiffure (vide : la face seulement). */
  vues: Array<[VueRendue, Buffer]>
}

/** Calcule le rendu d'un essai déjà enregistré. Ne lève pas d'erreur : un échec donne statut "echec". */
export async function rendreEssai(e: Essai): Promise<Rendu> {
  const vide: Rendu = { statut: "echec", resultat: null, faisabilite: null, messageFr: null, messageEn: null, suggestions: [], vues: [] }
  const coiffure: Cible | undefined = e.coiffure === "perso" ? CIBLE_PERSO : COIFFURES.find((x) => x.slug === e.coiffure)
  if (!coiffure || (e.coiffure === "perso" && !e.referencePerso)) return vide
  try {
    const original = await sharp(e.photo).rotate().removeAlpha().png().toBuffer()
    const { width: largeur = 0, height: hauteur = 0 } = await sharp(original).metadata()
    const chemin = photoReference(coiffure)
    const reference = e.referencePerso ?? (chemin ? await readFile(chemin) : null)

    // Analyse et repérage en même temps : le repérage sert seulement si la coiffure est réalisable.
    const [a, cheveux, visage, barbeTrouvee] = await Promise.all([
      analyser(e, original, coiffure, reference, e.options),
      reperer(e, original, "hair", largeur, hauteur),
      reperer(e, original, "face", largeur, hauteur),
      e.options.barbe === "modele" ? reperer(e, original, "beard", largeur, hauteur) : null,
    ])
    const base = {
      faisabilite: ({ full: "complet", adapted: "adapte", impossible: "impossible" } as const)[a.feasibility],
      messageFr: a.message_fr || null,
      messageEn: a.message_en || null,
      suggestions: a.suggestions,
      vues: [],
    }
    if (a.feasibility === "impossible") return { ...base, statut: "impossible", resultat: null }

    const retouche = await retoucher(
      e,
      reference ? [original, reference] : [original],
      consigneFace(a.edit_instruction, !!reference, a.edit_beard, e.options.contour, e.options.couleur),
      largeur,
      hauteur,
    )
    const cheveuxApres = await reperer(e, retouche, "hair", largeur, hauteur)
    const zone = await zoneReprise({ avant: cheveux, apres: cheveuxApres, visage, barbe: a.edit_beard ? barbeTrouvee : null }, largeur, hauteur)
    const ecart = await ecartHorsZone(original, retouche, zone.zone, largeur, hauteur)
    if (ecart > 20) console.warn(`[rendu] essai ${e.essaiId} : retouche peut-être décalée (écart ${ecart.toFixed(1)})`)
    const { final, alpha } = await assembler(original, retouche, zone, largeur, hauteur)
    const verification = await verifier(e, original, final, reference, coiffure, e.options.couleur)

    const dims = { largeur, hauteur }
    await Promise.all([
      garderEtape(e.essaiId, "1-original", original),
      garderEtape(e.essaiId, "2-cheveux-avant", cheveux, dims),
      garderEtape(e.essaiId, "2-visage", visage, dims),
      ...(barbeTrouvee ? [garderEtape(e.essaiId, "2-barbe", barbeTrouvee, dims)] : []),
      garderEtape(e.essaiId, "3-retouche", retouche),
      garderEtape(e.essaiId, "3-cheveux-apres", cheveuxApres, dims),
      garderEtape(e.essaiId, "4-zone", zone.zone, dims),
      garderEtape(e.essaiId, "5-masque-final", alpha, dims),
      garderEtape(e.essaiId, "6-analyse.json", Buffer.from(JSON.stringify({ ...a, options: e.options, ecart, verification }, null, 2))),
      ...(verification.ok ? [] : [garderEtape(e.essaiId, "7-refuse.webp", final)]),
    ])

    // Coiffure peu ou pas reconnaissable : rien n'est montré plutôt qu'une image trompeuse.
    if (!verification.ok) {
      console.warn(`[rendu] essai ${e.essaiId} : résultat écarté (${verification.raison})`)
      return { ...base, statut: "infidele", resultat: null, messageFr: null, messageEn: null }
    }
    await writeFile(path.join(DOSSIER_ESSAIS, e.userId, `${e.essaiId}-resultat.webp`), final, { mode: 0o640 })

    // Autres vues, toutes en même temps, à partir de la face coiffée : une vue ratée est simplement laissée de côté.
    const vues = await Promise.all(e.vues.map(([vue, photo]) => rendreVue(e, vue, photo, final, reference, a, coiffure)))
    return {
      ...base,
      statut: "pret",
      resultat: `/medias/essais/${e.userId}/${e.essaiId}-resultat.webp`,
      vues: vues.flatMap((r, i) => (r ? [{ vue: e.vues[i][0], resultat: r }] : [])),
    }
  } catch (err) {
    console.error(`[rendu] essai ${e.essaiId} interrompu : ${err instanceof Error ? err.message : err}`)
    return vide
  }
}

/** Rendu d'une autre vue avec la coiffure de la face. Renvoie le chemin du résultat, ou null si la vue est ratée. */
async function rendreVue(e: Essai, vue: VueRendue, photo: Buffer, face: Buffer, reference: Buffer | null, a: Analyse, coiffure: Cible) {
  try {
    const original = await sharp(photo).rotate().removeAlpha().png().toBuffer()
    const { width: largeur = 0, height: hauteur = 0 } = await sharp(original).metadata()
    const profil = vue === "gauche" || vue === "droite"
    const vide = Buffer.alloc(largeur * hauteur)
    const [cheveux, visage, barbe] = await Promise.all([
      reperer(e, original, "hair", largeur, hauteur),
      vue === "arriere" ? vide : reperer(e, original, "face", largeur, hauteur),
      a.edit_beard && profil ? reperer(e, original, "beard", largeur, hauteur) : null,
    ])
    const retouche = await retoucher(
      e,
      reference ? [original, face, reference] : [original, face],
      consigneVue(vue, a.edit_instruction, !!reference, a.edit_beard, e.options.contour, e.options.couleur),
      largeur,
      hauteur,
    )
    const cheveuxApres = await reperer(e, retouche, "hair", largeur, hauteur)
    const zone = await zoneReprise({ avant: cheveux, apres: cheveuxApres, visage, barbe }, largeur, hauteur)
    const { final } = await assembler(original, retouche, zone, largeur, hauteur)
    const verification = await verifier(e, original, final, face, coiffure, e.options.couleur, vue)
    await Promise.all([
      garderEtape(e.essaiId, `${vue}-1-original`, original),
      garderEtape(e.essaiId, `${vue}-3-retouche`, retouche),
      garderEtape(e.essaiId, `${vue}-${verification.ok ? "8-final" : "7-refuse"}.webp`, final),
      garderEtape(e.essaiId, `${vue}-6-verification.json`, Buffer.from(JSON.stringify(verification, null, 2))),
    ])
    if (!verification.ok) {
      console.warn(`[rendu] essai ${e.essaiId}, vue ${vue} : résultat écarté (${verification.raison})`)
      return null
    }
    await writeFile(path.join(DOSSIER_ESSAIS, e.userId, `${e.essaiId}-${vue}-resultat.webp`), final, { mode: 0o640 })
    return `/medias/essais/${e.userId}/${e.essaiId}-${vue}-resultat.webp`
  } catch (err) {
    console.error(`[rendu] essai ${e.essaiId}, vue ${vue} interrompue : ${err instanceof Error ? err.message : err}`)
    return null
  }
}
