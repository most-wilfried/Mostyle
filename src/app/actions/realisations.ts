"use server"

import { mkdir, rm, writeFile } from "node:fs/promises"
import path from "node:path"

import { revalidatePath } from "next/cache"
import sharp from "sharp"

import { COIFFURES } from "@/data/coiffures"
import { estService, vuesPour } from "@/data/services"
import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

/*
 * Catalogue de réalisations d'un professionnel.
 * Les photos sont réencodées par le serveur (JPEG, 1600 px au plus) : cela retire toutes
 * les métadonnées, dont la position GPS, et neutralise un fichier qui ne serait pas une image.
 */

export type ResultatRealisation = { erreur?: "acces" | "titre" | "photo" | "accord" | "format" | "formulaire"; ok?: boolean }

const STOCKAGE = path.join(process.cwd(), "stockage", "realisations")
const TAILLE_MAX = 8 * 1024 * 1024
const TYPES = ["image/jpeg", "image/png", "image/webp"]

async function proConnecte() {
  const u = await utilisateurCourant()
  return u?.professionnel ? { u, pro: u.professionnel } : null
}

export async function ajouterRealisation(d: FormData): Promise<ResultatRealisation> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  const titre = String(d.get("titre") ?? "").trim().slice(0, 80)
  const service = String(d.get("service") ?? "")
  const coiffureBrute = String(d.get("coiffure") ?? "")
  const coiffure = COIFFURES.some((x) => x.slug === coiffureBrute) ? coiffureBrute : null
  const description = String(d.get("description") ?? "").trim().slice(0, 600) || null
  const prixBrut = String(d.get("prix") ?? "").replace(/\s/g, "")
  const prix = prixBrut ? Math.round(Number(prixBrut)) : null
  if (titre.length < 2) return { erreur: "titre" }
  if (!estService(service) || !c.pro.services.includes(service)) return { erreur: "formulaire" }
  if (prix !== null && (!Number.isFinite(prix) || prix < 0 || prix > 10_000_000)) return { erreur: "formulaire" }
  if (!d.get("accord")) return { erreur: "accord" }

  // Photos attendues pour cette prestation ; la première est obligatoire.
  const vues = vuesPour(service)
  const fichiers: { vue: string; image: File }[] = []
  for (const vue of vues) {
    const f = d.get(`photo-${vue}`)
    if (f instanceof File && f.size > 0) {
      if (f.size > TAILLE_MAX) return { erreur: "photo" }
      if (!TYPES.includes(f.type)) return { erreur: "format" }
      fichiers.push({ vue, image: f })
    }
  }
  if (!fichiers.some((f) => f.vue === vues[0])) return { erreur: "photo" }

  // Réencodage avant tout enregistrement : un fichier qui n'est pas une vraie image est refusé.
  const images: { vue: string; contenu: Buffer; largeur: number; hauteur: number }[] = []
  try {
    for (const { vue, image } of fichiers) {
      const { data, info } = await sharp(Buffer.from(await image.arrayBuffer()), { limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true })
        .toBuffer({ resolveWithObject: true })
      images.push({ vue, contenu: data, largeur: info.width, hauteur: info.height })
    }
  } catch {
    return { erreur: "format" }
  }

  const realisation = await prisma.realisation.create({
    data: { professionnelId: c.pro.id, titre, service, coiffure, description, prix, accordPersonne: true },
  })
  const dossier = path.join(STOCKAGE, realisation.id)
  await mkdir(dossier, { recursive: true })
  for (const img of images) {
    await writeFile(path.join(dossier, `${img.vue}.jpg`), img.contenu, { mode: 0o640 })
    await prisma.realisationVue.create({
      data: { realisationId: realisation.id, vue: img.vue, fichier: `/medias/realisations/${realisation.id}/${img.vue}.jpg`, largeur: img.largeur, hauteur: img.hauteur },
    })
  }
  revalidatePath("/[lang]/espace-pro/realisations", "page")
  revalidatePath(`/[lang]/pro/${c.u.id}`, "page")
  return { ok: true }
}

export async function supprimerRealisation(id: string): Promise<ResultatRealisation> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  const r = await prisma.realisation.findUnique({ where: { id } })
  if (!r || r.professionnelId !== c.pro.id) return { erreur: "acces" }
  await prisma.realisation.delete({ where: { id } })
  if (/^[a-z0-9]+$/i.test(id)) await rm(path.join(STOCKAGE, id), { recursive: true, force: true })
  revalidatePath("/[lang]/espace-pro/realisations", "page")
  revalidatePath(`/[lang]/pro/${c.u.id}`, "page")
  return { ok: true }
}
