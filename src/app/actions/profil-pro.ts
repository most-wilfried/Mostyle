"use server"

import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import { revalidatePath } from "next/cache"
import sharp from "sharp"

import { auCameroun, positionApprochee, RAYONS_KM } from "@/data/quartiers"
import { DEPLACEMENTS, estService, specialitesValides } from "@/data/services"
import { minuitCameroun } from "@/lib/disponibilites"
import { prisma } from "@/lib/prisma"
import { enregistrerPosition } from "@/lib/proximite"
import { utilisateurCourant } from "@/lib/session"
import { CLIENTELES } from "@/lib/validation"

/*
 * Profil du professionnel connecté : informations, photo, tarifs et horaires.
 * Chaque action relit la session : on ne modifie jamais un profil désigné par le navigateur.
 */

export type ResultatProfil = { ok?: boolean; erreur?: "acces" | "formulaire" | "photo" | "format" | "prix" | "horaires" | "absence" }

async function proConnecte() {
  const u = await utilisateurCourant()
  return u?.professionnel ? { u, pro: u.professionnel } : null
}

function rafraichir(userId: string) {
  revalidatePath("/[lang]/espace-pro", "page")
  revalidatePath("/[lang]/espace-pro/profil", "page")
  revalidatePath(`/[lang]/pro/${userId}`, "page")
  revalidatePath("/[lang]/professionnels", "page")
}

const entier = (v: FormDataEntryValue | null) => {
  const t = String(v ?? "").replace(/\s/g, "")
  if (!t) return null
  const n = Math.round(Number(t))
  return Number.isFinite(n) && n >= 0 && n <= 10_000_000 ? n : NaN
}

export async function enregistrerInformations(d: FormData): Promise<ResultatProfil> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  const services = [...new Set(d.getAll("prestations").map(String))].filter(estService)
  const deplacement = String(d.get("deplacement") ?? "")
  const clientele = String(d.get("clientele") ?? "")
  const ville = String(d.get("ville") ?? "").trim().slice(0, 60)
  const quartier = String(d.get("quartier") ?? "").trim().slice(0, 80)
  const frais = entier(d.get("fraisDeplacement"))
  const rayon = Number(d.get("rayonKm"))
  const rayonKm = (RAYONS_KM as readonly number[]).includes(rayon) ? rayon : 10
  if (!services.length || !(DEPLACEMENTS as string[]).includes(deplacement) || !(CLIENTELES as readonly string[]).includes(clientele) || ville.length < 2 || quartier.length < 2 || Number.isNaN(frais))
    return { erreur: "formulaire" }
  await prisma.professionnel.update({
    where: { id: c.pro.id },
    data: {
      nomSalon: String(d.get("nomSalon") ?? "").trim().slice(0, 80) || null,
      presentation: String(d.get("presentation") ?? "").trim().slice(0, 800) || null,
      services,
      specialites: specialitesValides(d.getAll("specialites").map(String), services),
      deplacement,
      clientele,
      ville,
      quartier,
      fraisDeplacement: deplacement === "salon" ? null : frais,
      rayonKm,
    },
  })
  // Position : celle du téléphone si la personne vient de la choisir, l'ancienne position GPS
  // si elle la garde, sinon le centre du quartier (mis à jour si le quartier change).
  const mode = d.get("modePosition")
  const gps = { lat: Number(d.get("lat")), lng: Number(d.get("lng")) }
  if (mode === "gps" && Number.isFinite(gps.lat) && Number.isFinite(gps.lng) && auCameroun(gps)) await enregistrerPosition(c.pro.id, gps, true)
  else if (!(mode === "garder" && c.pro.positionPrecise)) await enregistrerPosition(c.pro.id, positionApprochee(ville, quartier), false)
  rafraichir(c.u.id)
  return { ok: true }
}

/** Photo de profil : recadrée en carré 600 px, réencodée (sans métadonnées ni position GPS). */
export async function envoyerPhotoProfil(d: FormData): Promise<ResultatProfil> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  const f = d.get("photo")
  if (!(f instanceof File) || !f.size || f.size > 8 * 1024 * 1024) return { erreur: "photo" }
  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return { erreur: "format" }
  let contenu: Buffer
  try {
    contenu = await sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(600, 600, { fit: "cover", position: "attention" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer()
  } catch {
    return { erreur: "format" }
  }
  const dossier = path.join(process.cwd(), "stockage", "profils")
  await mkdir(dossier, { recursive: true })
  await writeFile(path.join(dossier, `${c.pro.id}.jpg`), contenu, { mode: 0o640 })
  // Le numéro de version force le rafraîchissement de l'image après un changement.
  await prisma.professionnel.update({ where: { id: c.pro.id }, data: { photo: `/medias/profils/${c.pro.id}.jpg?v=${Date.now()}` } })
  rafraichir(c.u.id)
  return { ok: true }
}

export async function enregistrerTarif(d: FormData): Promise<ResultatProfil> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  const id = String(d.get("id") ?? "")
  const service = String(d.get("service") ?? "")
  const libelle = String(d.get("libelle") ?? "").trim().slice(0, 100)
  const prixMin = entier(d.get("prixMin"))
  const prixMax = entier(d.get("prixMax"))
  const duree = entier(d.get("duree"))
  const type = d.get("type") === "discutable" ? "discutable" : "fixe"
  if (!estService(service) || !c.pro.services.includes(service) || libelle.length < 2) return { erreur: "formulaire" }
  if (prixMin === null || Number.isNaN(prixMin) || Number.isNaN(prixMax) || (prixMax !== null && prixMax < prixMin) || Number.isNaN(duree)) return { erreur: "prix" }
  const donnees = {
    service,
    libelle,
    prixMin,
    prixMax,
    type,
    criteres: String(d.get("criteres") ?? "").trim().slice(0, 200) || null,
    dureeMinutes: duree && duree <= 1440 ? duree : null,
    mechesAPart: !!d.get("mechesAPart"),
  }
  if (id) {
    const existant = await prisma.tarif.findUnique({ where: { id } })
    if (!existant || existant.professionnelId !== c.pro.id) return { erreur: "acces" }
    await prisma.tarif.update({ where: { id }, data: donnees })
  } else {
    if ((await prisma.tarif.count({ where: { professionnelId: c.pro.id } })) >= 60) return { erreur: "formulaire" }
    await prisma.tarif.create({ data: { ...donnees, professionnelId: c.pro.id } })
  }
  rafraichir(c.u.id)
  return { ok: true }
}

export async function supprimerTarif(id: string): Promise<ResultatProfil> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  await prisma.tarif.deleteMany({ where: { id, professionnelId: c.pro.id } })
  rafraichir(c.u.id)
  return { ok: true }
}

export type JourHoraire = { jour: number; ouvert: boolean; debut: string; fin: string }

export async function enregistrerHoraires(jours: JourHoraire[]): Promise<ResultatProfil> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  const heure = /^([01]\d|2[0-3]):[0-5]\d$/
  const ouverts = jours.filter((j) => j.ouvert)
  if (jours.length !== 7 || ouverts.some((j) => !Number.isInteger(j.jour) || j.jour < 0 || j.jour > 6 || !heure.test(j.debut) || !heure.test(j.fin) || j.debut >= j.fin))
    return { erreur: "horaires" }
  await prisma.$transaction([
    prisma.horaire.deleteMany({ where: { professionnelId: c.pro.id } }),
    prisma.horaire.createMany({ data: ouverts.map((j) => ({ professionnelId: c.pro.id, jour: j.jour, debut: j.debut, fin: j.fin })) }),
  ])
  rafraichir(c.u.id)
  return { ok: true }
}

/** Absence (congés, formation…) : du premier au dernier jour inclus, sur 1 an au plus. */
export async function ajouterAbsence(d: FormData): Promise<ResultatProfil> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  const jour = /^\d{4}-\d{2}-\d{2}$/
  const debut = String(d.get("debut") ?? "")
  const fin = String(d.get("fin") ?? "") || debut
  const aujourdhui = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 10)
  if (!jour.test(debut) || !jour.test(fin) || fin < debut || fin < aujourdhui) return { erreur: "absence" }
  const de = minuitCameroun(debut)
  const a = minuitCameroun(fin)
  if (Number.isNaN(de.getTime()) || Number.isNaN(a.getTime()) || a.getTime() - de.getTime() > 366 * 86400_000) return { erreur: "absence" }
  if ((await prisma.absence.count({ where: { professionnelId: c.pro.id, fin: { gte: new Date() } } })) >= 20) return { erreur: "absence" }
  await prisma.absence.create({ data: { professionnelId: c.pro.id, debut: de, fin: a, motif: String(d.get("motif") ?? "").trim().slice(0, 80) || null } })
  rafraichir(c.u.id)
  return { ok: true }
}

export async function supprimerAbsence(id: string): Promise<ResultatProfil> {
  const c = await proConnecte()
  if (!c) return { erreur: "acces" }
  await prisma.absence.deleteMany({ where: { id, professionnelId: c.pro.id } })
  rafraichir(c.u.id)
  return { ok: true }
}
