"use server"

import { randomUUID } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import { revalidatePath } from "next/cache"
import sharp from "sharp"

import { COIFFURES } from "@/data/coiffures"
import { DOSSIER_ESSAIS, ESSAIS_GRATUITS, MAX_ESSAIS_PAR_JOUR, VERSION_ACCORDS, dateSuppression, effacerFichierEssai, estCompteTest } from "@/lib/essais"
import { prisma } from "@/lib/prisma"
import { renduPossible, rendreEssai, type Rendu } from "@/lib/rendu-essai"
import { utilisateurCourant } from "@/lib/session"

/*
 * Essai de coiffure sur la photo d'une personne.
 * La photo est réencodée par le serveur en WebP (1280 px au plus) : cela retire toutes
 * les métadonnées, dont la position GPS, et refuse un fichier qui ne serait pas une image.
 * Le rendu (coiffure posée sur la photo) est calculé seulement pour les comptes de test,
 * dans la limite du plafond de dépense (src/lib/rendu-essai.ts) ; sinon, la photo est
 * montrée à côté du modèle.
 */

export type ErreurEssai = "acces" | "coiffure" | "photo" | "format" | "accord" | "credits" | "quota"
export type ResultatEssai = { erreur?: ErreurEssai; id?: string; photo?: string; rendu?: Rendu | null; ok?: boolean }

const TAILLE_MAX = 8 * 1024 * 1024
const TYPES = ["image/jpeg", "image/png", "image/webp"]

export async function creerEssai(d: FormData): Promise<ResultatEssai> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  const coiffure = String(d.get("coiffure") ?? "")
  if (!COIFFURES.some((c) => c.slug === coiffure)) return { erreur: "coiffure" }
  if (d.get("majeur") !== "oui" || d.get("accordPhoto") !== "oui") return { erreur: "accord" }
  const f = d.get("photo")
  if (!(f instanceof File) || f.size === 0 || f.size > TAILLE_MAX) return { erreur: "photo" }
  if (!TYPES.includes(f.type)) return { erreur: "format" }

  const test = estCompteTest(u.email)
  const depuis = new Date(Date.now() - 24 * 60 * 60 * 1000)
  if (!test && (await prisma.essai.count({ where: { userId: u.id, creeLe: { gte: depuis } } })) >= MAX_ESSAIS_PAR_JOUR) return { erreur: "quota" }

  // Réencodage avant de consommer un essai gratuit : une image illisible ne coûte rien.
  let image: { data: Buffer; largeur: number; hauteur: number }
  try {
    const { data, info } = await sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true })
    image = { data, largeur: info.width, hauteur: info.height }
  } catch {
    return { erreur: "format" }
  }

  // Un essai gratuit est consommé seulement s'il en reste (sûr même avec deux envois en même temps).
  // Les comptes de test n'en consomment pas.
  if (!test) {
    const pris = await prisma.user.updateMany({
      where: { id: u.id, essaisGratuitsUtilises: { lt: ESSAIS_GRATUITS } },
      data: { essaisGratuitsUtilises: { increment: 1 } },
    })
    if (pris.count === 0) return { erreur: "credits" }
  }

  const id = randomUUID().replaceAll("-", "")
  try {
    const dossier = path.join(DOSSIER_ESSAIS, u.id)
    await mkdir(dossier, { recursive: true })
    await writeFile(path.join(dossier, `${id}.webp`), image.data, { mode: 0o640 })
    await prisma.$transaction([
      prisma.essai.create({
        data: { id, userId: u.id, coiffure, photo: `/medias/essais/${u.id}/${id}.webp`, largeur: image.largeur, hauteur: image.hauteur, supprimerLe: dateSuppression() },
      }),
      prisma.consentement.create({ data: { userId: u.id, type: "photo_essai", accepte: true, version: VERSION_ACCORDS, essaiId: id } }),
    ])
  } catch (e) {
    // L'essai gratuit est rendu si l'enregistrement échoue.
    await effacerFichierEssai(u.id, id)
    if (!test) await prisma.user.update({ where: { id: u.id }, data: { essaisGratuitsUtilises: { decrement: 1 } } })
    throw e
  }

  // Vrai rendu si le service est configuré et que le compte y a droit ; sinon, simulation.
  let rendu: Rendu | null = null
  if (await renduPossible(u.email)) {
    rendu = await rendreEssai({ userId: u.id, essaiId: id, photo: image.data, coiffure })
    const { statut, resultat, faisabilite, messageFr, messageEn, suggestions } = rendu
    await prisma.essai.update({ where: { id }, data: { statut, resultat, faisabilite, messageFr, messageEn, suggestions } })
    // Pas d'image (coiffure irréalisable ou échec) : l'essai gratuit est rendu.
    if (!resultat && !test) await prisma.user.update({ where: { id: u.id }, data: { essaisGratuitsUtilises: { decrement: 1 } } })
  }
  return { ok: true, id, photo: `/medias/essais/${u.id}/${id}.webp`, rendu }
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

