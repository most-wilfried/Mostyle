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
 * 2. Repérage (SAM 3), en même temps que l'analyse : cheveux, visage et, pour une coiffure à barbe, barbe.
 * 3. Zone à repeindre : les cheveux avec une marge (plus large si la coiffure dépasse les cheveux actuels),
 *    jamais le visage ; la barbe actuelle seulement pour une coiffure à barbe (elle peut réduire, pas grandir).
 * 4. Retouche avec masque (FLUX.1 Pro Fill) : le service ne repeint que cette zone, sur la vraie tête.
 * 5. Assemblage : l'image finale reste la photo d'origine, pixel pour pixel, hors de la zone ; bords adoucis.
 *
 * Garde-fous, car chaque appel est payant :
 * - FAL_KEY absente : pas d'appel, l'essai reste une simulation ;
 * - seuls les comptes de RENDU_COMPTES_TEST (e-mails séparés par des virgules) ont le vrai rendu ;
 * - plafond mensuel RENDU_PLAFOND_DOLLARS (1 $ par défaut), bloquant, vérifié avant chaque essai ;
 * - aucun renvoi automatique (un renvoi est un nouvel appel payé) ; chaque appel est noté (appel_rendu) ;
 * - images envoyées dans la requête et reçues dans la réponse (sync_mode) : rien n'est stocké chez fal.ai.
 */

const MODELE_ANALYSE = "google/gemini-3.8-flash"
const MODELE_RETOUCHE = "fal-ai/flux-pro/v1/fill"
const MODELE_REPERAGE = "fal-ai/sam-3/image"

/** Coûts estimés en millièmes de dollar (0,05 $ par Mpx pour la retouche, envoyée à 1 Mpx au plus ; 0,005 $ par repérage). */
const COUT = { analyse: 12, retouche: 50, reperage: 5 }
/** Pire cas d'un essai : analyse + retouche + 3 repérages (cheveux, visage, barbe). */
const COUT_MAX_ESSAI = COUT.analyse + COUT.retouche + 3 * COUT.reperage

export type Faisabilite = "complet" | "adapte" | "impossible"
export type Rendu = {
  statut: "pret" | "impossible" | "echec"
  resultat: string | null
  faisabilite: Faisabilite | null
  messageFr: string | null
  messageEn: string | null
  suggestions: string[]
}

type Contexte = { userId: string; essaiId: string }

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
  if (!estCompteTest(email)) return false
  return (await depenseDuMois()) + COUT_MAX_ESSAI <= plafondMilliDollars()
}

/** Un appel à fal.ai, noté dans le journal (même en cas d'échec : il peut avoir été facturé). */
async function appeler<T>(c: Contexte, modele: string, input: Record<string, unknown>, cout: number | ((d: T) => number)): Promise<T> {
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

async function enDataUri(contenu: Buffer) {
  const jpeg = await sharp(contenu).jpeg({ quality: 88 }).toBuffer()
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`
}

/** Lit une image renvoyée par fal.ai : data URI (sync_mode) ou adresse de fal.ai. */
async function lireImage(url: string | undefined) {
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
- If the target is not a beard style, the beard is not part of the try-on: edit_beard is false and the beard is never mentioned as changed.
- Look carefully at image 1 before judging length: estimate the hair length in centimetres on top and on the sides.
- Keep the client's natural hair color unless the target style clearly has another color.

Answer with ONLY a JSON object, no other text:
{
  "client_hair": "current length, texture and density of the client's hair",
  "client_beard": "none, stubble, light, medium or full, with a short description",
  "feasibility": "full" | "adapted" | "impossible",
  "edit_instruction": "",
  "edit_beard": false,
  "size_change": "smaller",
  "message_fr": "",
  "message_en": "",
  "suggestions": []
}
- feasibility: "full" if the style can be reproduced as shown, "adapted" if only part of it is achievable (for example the haircut but not the beard density), "impossible" if nothing meaningful is achievable.
- edit_instruction (English, empty if impossible): a precise description of the FINAL hair (and beard, only if edit_beard is true) achievable for this client: length on top and on the sides, texture, shape, parting, hairline, edges, beard shape and length. Describe only the hair and beard.
- size_change: "bigger" if the achievable final hair extends beyond the outline of the client's current hair (for example braids with extensions, or a taller shape), "same" if it stays about the same size, "smaller" if it is shorter.
- edit_beard: true only if the achievable result changes the beard (trim, shape, outline, shave).
- message_fr and message_en: empty when feasibility is "full". Otherwise one or two short, kind sentences addressed to the client ("vous" in French), saying what could not be reproduced and why, and what the image shows instead (or, if impossible, what would be needed). Never write in the first person ("I", "je"): describe the image ("L'image montre…", "The image shows…"). Do not mention any technology, software or artificial intelligence.
- suggestions: when feasibility is "adapted" or "impossible", up to 3 slugs from the catalogue below that are achievable with the client's current hair. Otherwise [].`

type Analyse = {
  feasibility: "full" | "adapted" | "impossible"
  edit_instruction: string
  edit_beard: boolean
  size_change: "smaller" | "same" | "bigger"
  message_fr: string
  message_en: string
  suggestions: string[]
}

async function analyser(c: Contexte, photo: Buffer, coiffure: CoiffureExemple): Promise<Analyse> {
  const images = [await enDataUri(photo)]
  if (coiffure.photo) images.push(await enDataUri(await readFile(path.join(process.cwd(), "public", "coiffures", coiffure.photo.fichier))))
  const catalogue = COIFFURES.map((x) => `${x.slug}: ${x.en.nom} (${x.univers === "homme" ? "men" : "women"}) — ${x.en.resume}`).join("\n")
  const d = await appeler<{ output: string; usage?: { cost?: number } }>(
    c,
    "openrouter/router/vision",
    {
      model: MODELE_ANALYSE,
      system_prompt: CONSIGNES_ANALYSE,
      prompt:
        `Target style: ${coiffure.en.nom} — ${coiffure.en.resume}${images.length > 1 ? " (shown in image 2)" : ""}. ` +
        `${coiffure.barbe ? "This is a beard style: the beard may be trimmed or shaped." : "This is not a beard style: the beard must not change."}\n\nCatalogue:\n${catalogue}`,
      image_urls: images,
      reasoning: true,
      max_tokens: 3000,
    },
    (r) => Math.max(1, Math.ceil((r.usage?.cost ?? COUT.analyse / 1000) * 1000)),
  )
  const texte = d.output.slice(d.output.indexOf("{"), d.output.lastIndexOf("}") + 1)
  const a = JSON.parse(texte) as Partial<Analyse>
  const feasibility = a.feasibility === "full" || a.feasibility === "adapted" || a.feasibility === "impossible" ? a.feasibility : null
  if (!feasibility) throw new Error("Analyse illisible")
  if (feasibility !== "impossible" && !a.edit_instruction?.trim()) throw new Error("Analyse sans consigne")
  return {
    feasibility,
    edit_instruction: (a.edit_instruction ?? "").trim().slice(0, 1200),
    // La barbe ne change que pour une coiffure à barbe du catalogue.
    edit_beard: a.edit_beard === true && coiffure.barbe === true,
    size_change: a.size_change === "bigger" || a.size_change === "same" ? a.size_change : "smaller",
    message_fr: (a.message_fr ?? "").trim().slice(0, 500),
    message_en: (a.message_en ?? "").trim().slice(0, 500),
    suggestions: (a.suggestions ?? []).filter((s) => s !== coiffure.slug && COIFFURES.some((x) => x.slug === s)).slice(0, 3),
  }
}

// ---------------------------------------------------------------- 2. Repérage

/** Masque brut (1 canal, largeur × hauteur, 0 ou 255) de ce que décrit `cible`, vide si rien n'est trouvé. */
async function reperer(c: Contexte, image: Buffer, cible: string, largeur: number, hauteur: number) {
  const d = await appeler<{ masks?: { url: string }[] }>(
    c,
    MODELE_REPERAGE,
    { image_url: await enDataUri(image), prompt: cible, apply_mask: false, return_multiple_masks: true, max_masks: 4, output_format: "png", sync_mode: true },
    COUT.reperage,
  )
  const sortie = Buffer.alloc(largeur * hauteur)
  for (const m of d.masks ?? []) {
    const calque = await sharp(await lireImage(m.url)).resize(largeur, hauteur, { fit: "fill" }).greyscale().extractChannel(0).raw().toBuffer()
    for (let i = 0; i < sortie.length; i++) if (calque[i] >= 128) sortie[i] = 255
  }
  return sortie
}

// ---------------------------------------------------------------- 3. Zone à repeindre

const brut = (largeur: number, hauteur: number) => ({ raw: { width: largeur, height: hauteur, channels: 1 as const } })

/** Agrandit un masque d'environ `rayon` pixels dans toutes les directions. */
async function dilater(m: Buffer, rayon: number, largeur: number, hauteur: number) {
  if (rayon < 1) return m
  // Flou puis seuil bas, en deux temps (sharp appliquerait le seuil avant le flou dans une même chaîne).
  const flou = await sharp(m, brut(largeur, hauteur)).blur(Math.max(0.3, rayon / 1.9)).extractChannel(0).raw().toBuffer()
  for (let i = 0; i < flou.length; i++) flou[i] = flou[i] >= 8 ? 255 : 0
  return flou
}

/**
 * Zone à repeindre : les cheveux actuels, élargis d'une marge (plus grande si la coiffure visée
 * dépasse les cheveux actuels, comme des tresses avec rajouts), moins le visage ;
 * plus la barbe actuelle pour une coiffure à barbe (elle ne peut que réduire).
 */
async function zoneARepeindre(m: { cheveux: Buffer; visage: Buffer; barbe: Buffer | null }, taille: Analyse["size_change"], largeur: number, hauteur: number) {
  const cote = Math.min(largeur, hauteur)
  const marge = taille === "bigger" ? cote / 6 : cote / 60
  const cheveux = await dilater(m.cheveux, marge, largeur, hauteur)
  const zone = Buffer.alloc(largeur * hauteur)
  for (let i = 0; i < zone.length; i++) zone[i] = m.visage[i] ? 0 : cheveux[i]
  if (m.barbe) for (let i = 0; i < zone.length; i++) if (m.barbe[i]) zone[i] = 255
  return zone
}

// ---------------------------------------------------------------- 4. Retouche avec masque

/** Taille d'envoi proche de 1 Mpx, au même format que la photo (le prix dépend des pixels). */
function tailleEnvoi(largeur: number, hauteur: number) {
  const ratio = Math.min(1, Math.sqrt((1024 * 1024) / (largeur * hauteur)))
  const arrondi = (n: number) => Math.max(256, Math.round((n * ratio) / 16) * 16)
  return { width: arrondi(largeur), height: arrondi(hauteur) }
}

/** Le service ne repeint que la zone blanche du masque : le reste de la photo est conservé. */
async function repeindre(c: Contexte, photo: Buffer, zone: Buffer, consigne: string, barbe: boolean, largeur: number, hauteur: number) {
  const t = tailleEnvoi(largeur, hauteur)
  const image = await sharp(photo).resize(t.width, t.height, { fit: "fill" }).png().toBuffer()
  const masque = await sharp(zone, brut(largeur, hauteur)).resize(t.width, t.height, { fit: "fill", kernel: "nearest" }).png().toBuffer()
  const d = await appeler<{ images: { url: string }[] }>(
    c,
    MODELE_RETOUCHE,
    {
      prompt:
        `Photo of the same person with this ${barbe ? "hairstyle and beard" : "hairstyle"}: ${consigne} ` +
        "Photorealistic hair with natural strands, realistic texture and density, a natural hairline and edges, " +
        "soft shadows and lighting matching the rest of the photo, seamless with the forehead, ears and background.",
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

// ---------------------------------------------------------------- 5. Assemblage

/**
 * Ajuste les couleurs de la retouche sur la photo, mesurées là où rien ne doit changer
 * (le service décale parfois légèrement la lumière) : évite une marque au raccord.
 */
async function accorderCouleurs(original: Buffer, retouche: Buffer, alpha: Buffer, largeur: number, hauteur: number) {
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

/** Photo d'origine, pixel pour pixel, partout sauf dans la zone repeinte (bords adoucis). */
async function assembler(original: Buffer, retouche: Buffer, zone: Buffer, largeur: number, hauteur: number) {
  const rayon = Math.max(1, Math.min(largeur, hauteur) / 500)
  const alpha = await sharp(zone, brut(largeur, hauteur)).blur(rayon).extractChannel(0).raw().toBuffer()
  const couleurs = await accorderCouleurs(original, retouche, alpha, largeur, hauteur)
  // En deux temps : sharp retire la transparence en fin de chaîne, ce qui effacerait le masque ajouté.
  const dessus = await sharp(couleurs).joinChannel(alpha, brut(largeur, hauteur)).png().toBuffer()
  const final = await sharp(original).removeAlpha().composite([{ input: dessus }]).webp({ quality: 88 }).toBuffer()
  return { final, alpha }
}

// ---------------------------------------------------------------- Parcours complet

/**
 * En développement seulement : RENDU_DEBUG_DOSSIER garde les étapes (retouche, masques)
 * pour régler l'assemblage sans refaire d'appel payant.
 */
async function garderEtape(essaiId: string, nom: string, contenu: Buffer, dims?: { largeur: number; hauteur: number }) {
  const dossier = process.env.RENDU_DEBUG_DOSSIER
  if (!dossier || process.env.NODE_ENV === "production" && !process.env.RENDU_DEBUG_PROD) return
  await mkdir(path.join(dossier, essaiId), { recursive: true })
  const png = dims ? await sharp(contenu, brut(dims.largeur, dims.hauteur)).png().toBuffer() : contenu
  await writeFile(path.join(dossier, essaiId, nom.includes(".") ? nom : `${nom}.png`), png)
}

/** Calcule le rendu d'un essai déjà enregistré. Ne lève pas d'erreur : un échec donne statut "echec". */
export async function rendreEssai(e: Contexte & { photo: Buffer; coiffure: string }): Promise<Rendu> {
  const vide: Rendu = { statut: "echec", resultat: null, faisabilite: null, messageFr: null, messageEn: null, suggestions: [] }
  const coiffure = COIFFURES.find((x) => x.slug === e.coiffure)
  if (!coiffure) return vide
  try {
    const original = await sharp(e.photo).rotate().removeAlpha().png().toBuffer()
    const { width: largeur = 0, height: hauteur = 0 } = await sharp(original).metadata()

    // Analyse et repérage en même temps : le repérage sert seulement si la coiffure est réalisable.
    const [a, cheveux, visage, barbeTrouvee] = await Promise.all([
      analyser(e, original, coiffure),
      reperer(e, original, "hair", largeur, hauteur),
      reperer(e, original, "face", largeur, hauteur),
      coiffure.barbe ? reperer(e, original, "beard", largeur, hauteur) : null,
    ])
    const base = {
      faisabilite: ({ full: "complet", adapted: "adapte", impossible: "impossible" } as const)[a.feasibility],
      messageFr: a.message_fr || null,
      messageEn: a.message_en || null,
      suggestions: a.suggestions,
    }
    if (a.feasibility === "impossible") return { ...base, statut: "impossible", resultat: null }

    const zone = await zoneARepeindre({ cheveux, visage, barbe: a.edit_beard ? barbeTrouvee : null }, a.size_change, largeur, hauteur)
    const retouche = await repeindre(e, original, zone, a.edit_instruction, a.edit_beard, largeur, hauteur)
    const { final, alpha } = await assembler(original, retouche, zone, largeur, hauteur)

    const dims = { largeur, hauteur }
    await Promise.all([
      garderEtape(e.essaiId, "1-original", original),
      garderEtape(e.essaiId, "2-cheveux", cheveux, dims),
      garderEtape(e.essaiId, "2-visage", visage, dims),
      ...(barbeTrouvee ? [garderEtape(e.essaiId, "2-barbe", barbeTrouvee, dims)] : []),
      garderEtape(e.essaiId, "3-zone", zone, dims),
      garderEtape(e.essaiId, "4-retouche", retouche),
      garderEtape(e.essaiId, "5-masque-final", alpha, dims),
      garderEtape(e.essaiId, "6-analyse.json", Buffer.from(JSON.stringify(a, null, 2))),
    ])

    await writeFile(path.join(DOSSIER_ESSAIS, e.userId, `${e.essaiId}-resultat.webp`), final, { mode: 0o640 })
    return { ...base, statut: "pret", resultat: `/medias/essais/${e.userId}/${e.essaiId}-resultat.webp` }
  } catch (err) {
    console.error(`[rendu] essai ${e.essaiId} interrompu : ${err instanceof Error ? err.message : err}`)
    return vide
  }
}
