"use server"

import { randomUUID } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import { revalidatePath } from "next/cache"
import sharp from "sharp"

import { COIFFURES } from "@/data/coiffures"
import { COULEURS_CHEVEUX, COULEURS_ONGLES, lireCouleur } from "@/data/couleurs"
import { modeleOngles } from "@/data/ongles"
import {
  DOSSIER_ESSAIS,
  MAX_ESSAIS_PAR_JOUR,
  VERSION_ACCORDS,
  dateSuppression,
  effacerFichierEssai,
  estCompteTest,
  debiterSolde,
  prendreEssaiGratuit,
  rembourserSolde,
  rendreEssaiGratuit,
  VUES_ESSAI,
  VUES_FACULTATIVES,
  type VueEssai,
} from "@/lib/essais"
import { prisma } from "@/lib/prisma"
import { PRIX_ESSAI } from "@/lib/prix-essais"
import { etatRendu, rendreEssai, type OptionsEssai, type Rendu } from "@/lib/rendu-essai"
import { etatRenduOngles, rendreOngles, type RenduOngles } from "@/lib/rendu-ongles"
import { utilisateurCourant } from "@/lib/session"

/*
 * Essai de coiffure sur les photos d'une personne, prises en direct : la face (champ "photo", obligatoire)
 * et, si la personne le peut, les deux profils, le dessus et l'arrière de la tête (champs "vue_<nom>").
 * La photo est réencodée par le serveur en WebP (1280 px au plus) : cela retire toutes
 * les métadonnées, dont la position GPS, et refuse un fichier qui ne serait pas une image.
 * Choix envoyés avec les photos : "barbe" et "contour" ("garder" ou "modele"), et "rendu" :
 * "face" (la face seulement) ou "toutes" (la même coiffure sur chaque vue prise, toujours payant).
 * "couleur" : vide (couleurs du modèle), une couleur de src/data/couleurs.ts ou de la palette (#rrggbb).
 * Coiffure "perso" : la personne importe la photo du modèle ("modele_photo") ; elle sert seulement à son essai.
 * Essai payant (plusieurs vues, ou plus d'essai gratuit) : il faut "paiement" = "accepte".
 * Il est débité des crédits d'essai (src/lib/essais.ts) ; un compte de test passe sans débit.
 * Un essai payé reçoit le vrai rendu (dans le plafond du mois) : s'il n'est pas disponible, rien n'est débité.
 * Les crédits sont rendus si l'essai ne produit pas d'image. Les essais gratuits des vrais comptes
 * restent simulés pour l'instant : la photo est montrée à côté du modèle.
 */

export type ErreurEssai = "acces" | "coiffure" | "modele" | "photo" | "vues" | "format" | "accord" | "paiement" | "solde" | "indisponible" | "quota"
export type ResultatEssai = {
  erreur?: ErreurEssai
  id?: string
  photo?: string
  vues?: string[]
  rendu?: Rendu | null
  /** Compte de test dont le vrai rendu est coupé : plafond de dépense du mois atteint. */
  plafond?: boolean
  ok?: boolean
}

const TAILLE_MAX = 8 * 1024 * 1024
const TYPES = ["image/jpeg", "image/png", "image/webp"]

/** Réencode une photo en WebP (1280 px au plus) : retire les métadonnées, refuse ce qui n'est pas une image. */
async function reencoder(f: File) {
  const { data, info } = await sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 40_000_000 })
    .rotate()
    .resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true })
  return { data, largeur: info.width, hauteur: info.height }
}

export async function creerEssai(d: FormData): Promise<ResultatEssai> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  const coiffure = String(d.get("coiffure") ?? "")
  if (coiffure !== "perso" && !COIFFURES.some((c) => c.slug === coiffure)) return { erreur: "coiffure" }
  const modelePhoto = d.get("modele_photo")
  if (coiffure === "perso" && !(modelePhoto instanceof File && modelePhoto.size > 0)) return { erreur: "modele" }
  if (modelePhoto instanceof File && modelePhoto.size > 0 && (modelePhoto.size > TAILLE_MAX || !TYPES.includes(modelePhoto.type))) return { erreur: "format" }
  const couleur = lireCouleur(String(d.get("couleur") ?? ""), COULEURS_CHEVEUX)
  if (d.get("majeur") !== "oui" || d.get("accordPhoto") !== "oui") return { erreur: "accord" }
  const options: OptionsEssai = {
    barbe: d.get("barbe") === "modele" ? "modele" : "garder",
    contour: d.get("contour") === "modele" ? "modele" : "garder",
    couleur: couleur?.consigne ?? null,
  }
  const toutesLesVues = d.get("rendu") === "toutes"
  const f = d.get("photo")
  if (!(f instanceof File) || f.size === 0 || f.size > TAILLE_MAX) return { erreur: "photo" }
  if (!TYPES.includes(f.type)) return { erreur: "format" }
  const autres: Array<[VueEssai, File]> = []
  for (const v of VUES_ESSAI) {
    const x = d.get(`vue_${v}`)
    if (!(x instanceof File) || x.size === 0) {
      if (VUES_FACULTATIVES.includes(v)) continue
      return { erreur: "vues" }
    }
    if (x.size > TAILLE_MAX) return { erreur: "photo" }
    if (!TYPES.includes(x.type)) return { erreur: "format" }
    autres.push([v, x])
  }

  const test = estCompteTest(u.email)
  const depuis = new Date(Date.now() - 24 * 60 * 60 * 1000)
  if (!test && (await prisma.essai.count({ where: { userId: u.id, creeLe: { gte: depuis } } })) >= MAX_ESSAIS_PAR_JOUR) return { erreur: "quota" }

  // Réencodage avant de consommer un essai gratuit : une image illisible ne coûte rien.
  let image: { data: Buffer; largeur: number; hauteur: number }
  let modele: Buffer | null = null
  const vues: Array<[VueEssai, Buffer]> = []
  try {
    image = await reencoder(f)
    for (const [v, x] of autres) vues.push([v, (await reencoder(x)).data])
    if (coiffure === "perso" && modelePhoto instanceof File) modele = (await reencoder(modelePhoto)).data
  } catch {
    return { erreur: "format" }
  }

  // L'essai sur plusieurs vues est toujours payant ; sinon, un essai gratuit est pris s'il en reste.
  const plusieursVues = toutesLesVues && vues.length > 0
  const gratuit = !plusieursVues && (await prendreEssaiGratuit(u.id, "coiffure"))
  // Essai payant : débité des crédits d'essai (un compte de test passe sans débit).
  const prix = plusieursVues ? PRIX_ESSAI.coiffureVues : PRIX_ESSAI.coiffure
  let paiement: "gratuit" | "solde" | "test" = "gratuit"
  if (!gratuit) {
    if (d.get("paiement") !== "accepte") return { erreur: "paiement" }
    if (test) paiement = "test"
    else if ((await etatRendu(u.email, plusieursVues ? vues.length : 0, true)) !== "actif") return { erreur: "indisponible" }
    else if (await debiterSolde(u.id, prix)) paiement = "solde"
    else return { erreur: "solde" }
  }
  const rendre = () => (gratuit ? rendreEssaiGratuit(u.id, "coiffure") : paiement === "solde" ? rembourserSolde(u.id, prix) : Promise.resolve())

  const id = randomUUID().replaceAll("-", "")
  try {
    const dossier = path.join(DOSSIER_ESSAIS, u.id)
    await mkdir(dossier, { recursive: true })
    await writeFile(path.join(dossier, `${id}.webp`), image.data, { mode: 0o640 })
    for (const [v, data] of vues) await writeFile(path.join(dossier, `${id}-${v}.webp`), data, { mode: 0o640 })
    if (modele) await writeFile(path.join(dossier, `${id}-modele.webp`), modele, { mode: 0o640 })
    await prisma.$transaction([
      prisma.essai.create({
        data: {
          id,
          userId: u.id,
          coiffure,
          couleur: couleur?.valeur ?? null,
          photo: `/medias/essais/${u.id}/${id}.webp`,
          largeur: image.largeur,
          hauteur: image.hauteur,
          vues: vues.map(([v]) => v),
          paiement,
          barbe: options.barbe,
          contour: options.contour,
          supprimerLe: dateSuppression(),
        },
      }),
      prisma.consentement.create({ data: { userId: u.id, type: "photo_essai", accepte: true, version: VERSION_ACCORDS, essaiId: id } }),
    ])
  } catch (e) {
    // L'essai gratuit est rendu si l'enregistrement échoue.
    await effacerFichierEssai(u.id, id)
    await rendre()
    throw e
  }

  // Vrai rendu si le service est configuré et que le compte y a droit ; sinon, simulation.
  let rendu: Rendu | null = null
  const aRendre = plusieursVues ? vues : []
  const etat = await etatRendu(u.email, aRendre.length, paiement === "solde")
  if (etat === "actif") {
    rendu = await rendreEssai({ userId: u.id, essaiId: id, photo: image.data, coiffure, referencePerso: modele, options, vues: aRendre })
    const { statut, resultat, faisabilite, messageFr, messageEn, suggestions } = rendu
    await prisma.essai.update({
      where: { id },
      data: { statut, resultat, faisabilite, messageFr, messageEn, suggestions, vuesRendues: rendu.vues.map((v) => v.vue) },
    })
    // Pas d'image (coiffure irréalisable ou échec) : l'essai gratuit ou les crédits sont rendus.
    if (!resultat) await rendre()
  }
  return { ok: true, id, photo: `/medias/essais/${u.id}/${id}.webp`, vues: vues.map(([v]) => `/medias/essais/${u.id}/${id}-${v}.webp`), rendu, plafond: etat === "plafond" }
}

export type ResultatEssaiOngles = { erreur?: ErreurEssai; id?: string; photos?: string[]; rendu?: RenduOngles | null; plafond?: boolean; ok?: boolean }

/**
 * Essai d'ongles : une ou deux photos prises en direct ("photo", et "photo2" pour l'autre main),
 * un modèle (src/data/ongles.ts, ou "perso" avec "modele_photo") et une couleur facultative.
 * Mêmes accords, quota et règles de paiement que la coiffure, avec des essais gratuits comptés à part.
 */
export async function creerEssaiOngles(d: FormData): Promise<ResultatEssaiOngles> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  const modele = String(d.get("modele") ?? "")
  if (modele !== "perso" && !modeleOngles(modele)) return { erreur: "coiffure" }
  const modelePhoto = d.get("modele_photo")
  const avecModele = modelePhoto instanceof File && modelePhoto.size > 0
  if (modele === "perso" && !avecModele) return { erreur: "modele" }
  if (avecModele && (modelePhoto.size > TAILLE_MAX || !TYPES.includes(modelePhoto.type))) return { erreur: "format" }
  if (d.get("majeur") !== "oui" || d.get("accordPhoto") !== "oui") return { erreur: "accord" }
  const f = d.get("photo")
  if (!(f instanceof File) || f.size === 0 || f.size > TAILLE_MAX) return { erreur: "photo" }
  if (!TYPES.includes(f.type)) return { erreur: "format" }
  const f2 = d.get("photo2")
  const deuxieme = f2 instanceof File && f2.size > 0 ? f2 : null
  if (deuxieme && (deuxieme.size > TAILLE_MAX || !TYPES.includes(deuxieme.type))) return { erreur: "format" }
  const couleur = lireCouleur(String(d.get("couleur") ?? ""), COULEURS_ONGLES)

  const test = estCompteTest(u.email)
  const depuis = new Date(Date.now() - 24 * 60 * 60 * 1000)
  if (!test && (await prisma.essai.count({ where: { userId: u.id, creeLe: { gte: depuis } } })) >= MAX_ESSAIS_PAR_JOUR) return { erreur: "quota" }

  let image: { data: Buffer; largeur: number; hauteur: number }
  let image2: Buffer | null = null
  let reference: Buffer | null = null
  try {
    image = await reencoder(f)
    if (deuxieme) image2 = (await reencoder(deuxieme)).data
    if (modele === "perso" && modelePhoto instanceof File) reference = (await reencoder(modelePhoto)).data
  } catch {
    return { erreur: "format" }
  }

  const gratuit = await prendreEssaiGratuit(u.id, "ongles")
  let paiement: "gratuit" | "solde" | "test" = "gratuit"
  if (!gratuit) {
    if (d.get("paiement") !== "accepte") return { erreur: "paiement" }
    if (test) paiement = "test"
    else if ((await etatRenduOngles(u.email, image2 ? 2 : 1, true)) !== "actif") return { erreur: "indisponible" }
    else if (await debiterSolde(u.id, PRIX_ESSAI.ongles)) paiement = "solde"
    else return { erreur: "solde" }
  }
  const rendre = () => (gratuit ? rendreEssaiGratuit(u.id, "ongles") : paiement === "solde" ? rembourserSolde(u.id, PRIX_ESSAI.ongles) : Promise.resolve())

  const id = randomUUID().replaceAll("-", "")
  try {
    const dossier = path.join(DOSSIER_ESSAIS, u.id)
    await mkdir(dossier, { recursive: true })
    await writeFile(path.join(dossier, `${id}.webp`), image.data, { mode: 0o640 })
    if (image2) await writeFile(path.join(dossier, `${id}-main2.webp`), image2, { mode: 0o640 })
    if (reference) await writeFile(path.join(dossier, `${id}-modele.webp`), reference, { mode: 0o640 })
    await prisma.$transaction([
      prisma.essai.create({
        data: {
          id,
          userId: u.id,
          domaine: "ongles",
          coiffure: modele,
          couleur: couleur?.valeur ?? null,
          vues: image2 ? ["main2"] : [],
          paiement,
          photo: `/medias/essais/${u.id}/${id}.webp`,
          largeur: image.largeur,
          hauteur: image.hauteur,
          supprimerLe: dateSuppression(),
        },
      }),
      prisma.consentement.create({ data: { userId: u.id, type: "photo_essai", accepte: true, version: VERSION_ACCORDS, essaiId: id } }),
    ])
  } catch (e) {
    await effacerFichierEssai(u.id, id)
    await rendre()
    throw e
  }

  let rendu: RenduOngles | null = null
  const photos = image2 ? [image.data, image2] : [image.data]
  const etat = await etatRenduOngles(u.email, photos.length, paiement === "solde")
  if (etat === "actif") {
    rendu = await rendreOngles({ userId: u.id, essaiId: id, photos, modele, referencePerso: reference, couleur: couleur?.consigne ?? null })
    await prisma.essai.update({
      where: { id },
      data: { statut: rendu.statut, resultat: rendu.photos[0]?.resultat ?? null, vuesRendues: rendu.photos[1]?.resultat ? ["main2"] : [] },
    })
    // Pas d'image (main pas assez visible, résultat écarté ou échec) : l'essai gratuit est rendu.
    if (!rendu.resultat) await rendre()
  }
  const chemins = [`/medias/essais/${u.id}/${id}.webp`, ...(image2 ? [`/medias/essais/${u.id}/${id}-main2.webp`] : [])]
  return { ok: true, id, photos: chemins, rendu, plafond: etat === "plafond" }
}

/** Oui : l'essai peut servir aux présentations et n'est plus supprimé. Non : suppression dans 30 jours. */
export async function repondrePresentation(id: string, accepte: boolean): Promise<ResultatEssai> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  const essai = await prisma.essai.findUnique({ where: { id }, select: { userId: true, creeLe: true } })
  if (!essai || essai.userId !== u.id) return { erreur: "acces" }
  await prisma.$transaction([
    prisma.essai.update({
      where: { id },
      // Un refus après un accord repart pour 30 jours à partir d'aujourd'hui.
      data: { accordPresentation: accepte, supprimerLe: accepte ? null : dateSuppression() },
    }),
    prisma.consentement.create({ data: { userId: u.id, type: "presentation", accepte, version: VERSION_ACCORDS, essaiId: id } }),
  ])
  revalidatePath("/[lang]/essai/mes-essais", "page")
  return { ok: true }
}

/** Suppression immédiate d'un essai et de sa photo, à la demande de la personne. */
export async function supprimerEssai(id: string): Promise<ResultatEssai> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  const essai = await prisma.essai.findUnique({ where: { id }, select: { userId: true } })
  if (!essai || essai.userId !== u.id) return { erreur: "acces" }
  await effacerFichierEssai(u.id, id)
  await prisma.essai.delete({ where: { id } })
  revalidatePath("/[lang]/essai/mes-essais", "page")
  return { ok: true }
}

