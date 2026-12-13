import "server-only"

import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { fal } from "@fal-ai/client"
import sharp from "sharp"

import { COIFFURES, type CoiffureExemple } from "@/data/coiffures"
import { DOSSIER_ESSAIS } from "@/lib/essais"
import { prisma } from "@/lib/prisma"

/*
 * Rendu d'un essai, en 4 étapes (tous les services passent par fal.ai, clé FAL_KEY) :
 * 1. Analyse (Gemini 2.5 Flash) : la coiffure visée, les cheveux et la barbe de la personne,
 *    et ce qui est réalisable. Rien de réalisable : pas d'image, une explication et des suggestions.
 * 2. Retouche (FLUX.2 Edit) : seulement la photo de la personne, avec une consigne limitée au réalisable.
 * 3. Repérage (SAM 3) : la zone des cheveux (et de la barbe si elle change) sur la photo et sur la retouche.
 * 4. Assemblage : l'image finale est la photo d'origine, pixel pour pixel, sauf dans cette zone,
 *    reprise de la retouche avec des bords adoucis. Visage, vêtements et fond ne bougent pas.
 *
 * Garde-fous, car chaque appel est payant :
 * - FAL_KEY absente : pas d'appel, l'essai reste une simulation ;
 * - seuls les comptes de RENDU_COMPTES_TEST (e-mails séparés par des virgules) ont le vrai rendu ;
 * - plafond mensuel RENDU_PLAFOND_DOLLARS (1 $ par défaut), bloquant, vérifié avant chaque essai ;
 * - aucun renvoi automatique (un renvoi est un nouvel appel payé) ; chaque appel est noté (appel_rendu) ;
 * - images envoyées dans la requête et reçues dans la réponse (sync_mode) : rien n'est stocké chez fal.ai.
 */

const MODELE_ANALYSE = "google/gemini-2.5-flash"
const MODELE_RETOUCHE = "fal-ai/flux-2/edit"
const MODELE_REPERAGE = "fal-ai/sam-3/image"

/** Coûts estimés en millièmes de dollar (0,012 $ par Mpx entrée + sortie pour la retouche, 0,005 $ par repérage). */
const COUT = { analyse: 2, retouche: 25, reperage: 5 }
/** Pire cas d'un essai : analyse + retouche + 4 repérages (cheveux et barbe, avant et après). */
const COUT_MAX_ESSAI = COUT.analyse + COUT.retouche + 4 * COUT.reperage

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
- Keep the client's natural hair color unless the target style clearly has another color.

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
- message_fr and message_en: empty when feasibility is "full". Otherwise one or two short, kind sentences addressed to the client ("vous" in French), saying what could not be reproduced and why, and what the image shows instead (or, if impossible, what would be needed). Do not mention any technology, software or artificial intelligence.
- suggestions: when feasibility is "adapted" or "impossible", up to 3 slugs from the catalogue below that are achievable with the client's current hair. Otherwise [].`

type Analyse = {
  feasibility: "full" | "adapted" | "impossible"
  edit_instruction: string
  edit_beard: boolean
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
      prompt: `Target style: ${coiffure.en.nom} — ${coiffure.en.resume}${images.length > 1 ? " (shown in image 2)" : ""}.\n\nCatalogue:\n${catalogue}`,
      image_urls: images,
      temperature: 0.2,
      max_tokens: 900,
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
    edit_beard: a.edit_beard === true,
    message_fr: (a.message_fr ?? "").trim().slice(0, 500),
    message_en: (a.message_en ?? "").trim().slice(0, 500),
    suggestions: (a.suggestions ?? []).filter((s) => s !== coiffure.slug && COIFFURES.some((x) => x.slug === s)).slice(0, 3),
  }
}

// ---------------------------------------------------------------- 2. Retouche

/** Taille de sortie proche de 1 Mpx, au même format que la photo. */
function tailleSortie(largeur: number, hauteur: number) {
  const ratio = Math.sqrt((1024 * 1024) / (largeur * hauteur))
  const arrondi = (n: number) => Math.min(2048, Math.max(512, Math.round((n * ratio) / 16) * 16))
  return { width: arrondi(largeur), height: arrondi(hauteur) }
}

async function retoucher(c: Contexte, photo: Buffer, consigne: string, barbe: boolean, largeur: number, hauteur: number) {
  const zone = barbe ? "the hair on the head and the beard" : "the hair on the head"
  const d = await appeler<{ images: { url: string }[] }>(
    c,
    MODELE_RETOUCHE,
    {
      prompt:
        `Edit only ${zone} of the person in this photo. Final result: ${consigne} ` +
        "Everything else must stay exactly identical: same person, face, eyes, skin, expression, " +
        (barbe ? "" : "beard and moustache, ") +
        "ears, neck, clothing, accessories, background, framing, camera angle and lighting. " +
        "Photorealistic hair with natural strands, realistic texture and density, a natural hairline and soft shadows matching the photo's lighting.",
      image_urls: [await enDataUri(photo)],
      image_size: tailleSortie(largeur, hauteur),
      num_images: 1,
      output_format: "jpeg",
      enable_safety_checker: true,
      sync_mode: true,
    },
    COUT.retouche,
  )
  return lireImage(d.images?.[0]?.url)
}

// ---------------------------------------------------------------- 3. Repérage

/** Masque (niveaux de gris, à la taille demandée) de ce que décrit `cible`, noir si rien n'est trouvé. */
async function reperer(c: Contexte, image: Buffer, cible: string, largeur: number, hauteur: number) {
  const d = await appeler<{ masks?: { url: string }[] }>(
    c,
    MODELE_REPERAGE,
    { image_url: await enDataUri(image), prompt: cible, apply_mask: false, return_multiple_masks: true, max_masks: 4, output_format: "png", sync_mode: true },
    COUT.reperage,
  )
  let masque = await sharp({ create: { width: largeur, height: hauteur, channels: 3, background: "#000" } }).png().toBuffer()
  for (const m of d.masks ?? []) {
    const calque = await sharp(await lireImage(m.url)).resize(largeur, hauteur, { fit: "fill" }).removeAlpha().png().toBuffer()
    masque = await sharp(masque).composite([{ input: calque, blend: "lighten" }]).png().toBuffer()
  }
  return masque
}

// ---------------------------------------------------------------- 4. Assemblage

/** Photo d'origine partout, sauf dans la zone des cheveux (et de la barbe) reprise de la retouche. */
async function assembler(original: Buffer, retouche: Buffer, masques: Buffer[], largeur: number, hauteur: number) {
  let union = await sharp({ create: { width: largeur, height: hauteur, channels: 3, background: "#000" } }).png().toBuffer()
  for (const m of masques) union = await sharp(union).composite([{ input: m, blend: "lighten" }]).png().toBuffer()
  // Élargit un peu la zone (mèches fines, bords), puis adoucit le bord pour un raccord invisible.
  const bord = Math.max(2, Math.round(Math.min(largeur, hauteur) / 160))
  const elargie = await sharp(union).greyscale().blur(bord).linear(3, 0).png().toBuffer()
  const alpha = await sharp(elargie).blur(bord).extractChannel(0).raw().toBuffer()
  // En deux temps : sharp retire la transparence en fin de chaîne, ce qui effacerait le masque ajouté.
  const couleurs = await sharp(retouche).resize(largeur, hauteur, { fit: "fill" }).removeAlpha().png().toBuffer()
  const dessus = await sharp(couleurs).joinChannel(alpha, { raw: { width: largeur, height: hauteur, channels: 1 } }).png().toBuffer()
  return sharp(original).removeAlpha().composite([{ input: dessus }]).webp({ quality: 85 }).toBuffer()
}

// ---------------------------------------------------------------- Parcours complet

/** Calcule le rendu d'un essai déjà enregistré. Ne lève pas d'erreur : un échec donne statut "echec". */
export async function rendreEssai(e: Contexte & { photo: Buffer; coiffure: string }): Promise<Rendu> {
  const vide: Rendu = { statut: "echec", resultat: null, faisabilite: null, messageFr: null, messageEn: null, suggestions: [] }
  const coiffure = COIFFURES.find((x) => x.slug === e.coiffure)
  if (!coiffure) return vide
  try {
    const original = await sharp(e.photo).rotate().removeAlpha().png().toBuffer()
    const { width: largeur = 0, height: hauteur = 0 } = await sharp(original).metadata()

    const a = await analyser(e, original, coiffure)
    const base = {
      faisabilite: ({ full: "complet", adapted: "adapte", impossible: "impossible" } as const)[a.feasibility],
      messageFr: a.message_fr || null,
      messageEn: a.message_en || null,
      suggestions: a.suggestions,
    }
    if (a.feasibility === "impossible") return { ...base, statut: "impossible", resultat: null }

    const retouche = await retoucher(e, original, a.edit_instruction, a.edit_beard, largeur, hauteur)
    const retoucheAlignee = await sharp(retouche).resize(largeur, hauteur, { fit: "fill" }).png().toBuffer()
    const cibles = a.edit_beard ? ["hair", "beard"] : ["hair"]
    const masques = await Promise.all(cibles.flatMap((cible) => [reperer(e, original, cible, largeur, hauteur), reperer(e, retoucheAlignee, cible, largeur, hauteur)]))
    const final = await assembler(original, retoucheAlignee, masques, largeur, hauteur)

    await writeFile(path.join(DOSSIER_ESSAIS, e.userId, `${e.essaiId}-resultat.webp`), final, { mode: 0o640 })
    return { ...base, statut: "pret", resultat: `/medias/essais/${e.userId}/${e.essaiId}-resultat.webp` }
  } catch (err) {
    console.error(`[rendu] essai ${e.essaiId} interrompu : ${err instanceof Error ? err.message : err}`)
    return vide
  }
}
