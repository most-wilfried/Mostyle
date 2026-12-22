"use server"

import { randomUUID } from "node:crypto"
import { rm } from "node:fs/promises"
import path from "node:path"

import { hashPassword } from "better-auth/crypto"
import { revalidatePath } from "next/cache"

import { positionApprochee } from "@/data/quartiers"
import { DEPLACEMENTS, estService } from "@/data/services"
import { DOSSIER_ESSAIS } from "@/lib/essais"
import { motDePasseValide } from "@/lib/mot-de-passe"
import { prisma } from "@/lib/prisma"
import { enregistrerPosition } from "@/lib/proximite"
import { adminVerifie, journaliser } from "@/lib/session"
import { CLIENTELES, emailValide, GENRES, normaliserTelephone } from "@/lib/validation"

/*
 * Gestion des comptes par l'administration. Chaque action : administrateur avec code à deux facteurs
 * et session active (adminVerifie), puis une ligne dans le journal. Les mots de passe ne sont jamais lus ni montrés :
 * on peut seulement en écrire un nouveau (chiffré par Better Auth) pour un compte administrateur.
 */

export type ErreurCompteAdmin =
  | "acces"
  | "formulaire"
  | "email"
  | "telephone"
  | "regles"
  | "confirmation"
  | "confirmationEmail"
  | "dernierAdmin"
  | "introuvable"
  | "pasAdmin"
  | "soiMeme"
export type ResultatCompteAdmin = { ok?: boolean; id?: string; erreur?: ErreurCompteAdmin }

const TYPES = ["client", "pro", "admin"] as const
const texte = (d: FormData, cle: string, max = 60) => String(d.get(cle) ?? "").trim().slice(0, max)
const nomDe = (u: { prenom: string; nom: string }) => `${u.prenom} ${u.nom}`

function rafraichir() {
  revalidatePath("/[lang]/admin", "layout")
}

/** Téléphone : vide permis seulement si « facultatif » ; sinon format +237 valide. */
function lireTelephone(d: FormData, facultatif: boolean): { valeur: string | null } | null {
  const brut = texte(d, "telephone", 30)
  if (!brut) return facultatif ? { valeur: null } : null
  const t = normaliserTelephone(brut)
  return t ? { valeur: t } : null
}

export async function creerCompte(d: FormData): Promise<ResultatCompteAdmin> {
  const admin = await adminVerifie()
  if (!admin) return { erreur: "acces" }
  const type = String(d.get("type") ?? "") as (typeof TYPES)[number]
  if (!(TYPES as readonly string[]).includes(type)) return { erreur: "formulaire" }
  const prenom = texte(d, "prenom")
  const nom = texte(d, "nom")
  const email = texte(d, "email", 254).toLowerCase()
  const genreBrut = String(d.get("genre") ?? "")
  const genre = (GENRES as readonly string[]).includes(genreBrut) ? genreBrut : null
  const ville = texte(d, "ville") || null
  if (prenom.length < 1 || nom.length < 2 || !emailValide(email)) return { erreur: "formulaire" }
  const telephone = lireTelephone(d, type === "admin")
  if (!telephone) return { erreur: "telephone" }
  const motDePasse = String(d.get("motDePasse") ?? "")
  if (!motDePasseValide(motDePasse)) return { erreur: "regles" }
  if (motDePasse !== String(d.get("confirmation") ?? "")) return { erreur: "confirmation" }

  let pro: { nomSalon: string | null; services: string[]; deplacement: string; clientele: string; ville: string; quartier: string } | null = null
  if (type === "pro") {
    const services = d.getAll("services").map(String).filter(estService)
    const deplacement = String(d.get("deplacement") ?? "")
    const clientele = String(d.get("clientele") ?? "tous")
    const quartier = texte(d, "quartier")
    if (!services.length || !(DEPLACEMENTS as string[]).includes(deplacement) || !ville || quartier.length < 2) return { erreur: "formulaire" }
    pro = {
      nomSalon: texte(d, "nomSalon", 80) || null,
      services: [...new Set(services)],
      deplacement,
      clientele: (CLIENTELES as readonly string[]).includes(clientele) ? clientele : "tous",
      ville,
      quartier,
    }
  }

  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) return { erreur: "email" }
  if (telephone.valeur && (await prisma.user.findUnique({ where: { telephone: telephone.valeur }, select: { id: true } }))) return { erreur: "telephone" }

  const id = randomUUID()
  const hash = await hashPassword(motDePasse)
  try {
    await prisma.$transaction([
      prisma.user.create({
        data: { id, name: `${prenom} ${nom}`, email, emailVerified: false, prenom, nom, telephone: telephone.valeur, genre, ville, role: type === "admin" ? "administrateur" : "utilisateur" },
      }),
      prisma.account.create({ data: { id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash } }),
      ...(pro ? [prisma.professionnel.create({ data: { userId: id, ...pro, statut: "a_verifier" } })] : []),
    ])
  } catch {
    return { erreur: "email" }
  }
  if (pro) {
    const cree = await prisma.professionnel.findUnique({ where: { userId: id }, select: { id: true } })
    if (cree) await enregistrerPosition(cree.id, positionApprochee(pro.ville, pro.quartier), false).catch(() => {})
  }
  await journaliser(admin, "compte_cree", { id, nom: `${prenom} ${nom}` }, type)
  rafraichir()
  return { ok: true, id }
}

export async function modifierCompte(id: string, d: FormData): Promise<ResultatCompteAdmin> {
  const admin = await adminVerifie()
  if (!admin) return { erreur: "acces" }
  const cible = await prisma.user.findUnique({ where: { id: String(id) }, include: { professionnel: true } })
  if (!cible) return { erreur: "introuvable" }
  const prenom = texte(d, "prenom")
  const nom = texte(d, "nom")
  if (prenom.length < 1 || nom.length < 2) return { erreur: "formulaire" }
  // Le téléphone reste obligatoire pour les client(e)s et les professionnel(le)s, comme à l'inscription.
  const telephone = lireTelephone(d, cible.role === "administrateur")
  if (!telephone) return { erreur: "telephone" }
  const genreBrut = String(d.get("genre") ?? "")
  const genre = (GENRES as readonly string[]).includes(genreBrut) ? genreBrut : null
  const ville = texte(d, "ville") || null
  const donnees = { prenom, nom, name: `${prenom} ${nom}`, telephone: telephone.valeur, genre, ville }
  const champs: string[] = (["prenom", "nom", "telephone", "genre", "ville"] as const).filter((k) => (cible[k] ?? null) !== (donnees[k] ?? null))
  let pro: { nomSalon: string | null; ville: string; quartier: string } | null = null
  if (cible.professionnel) {
    const quartier = texte(d, "quartier")
    if (!ville || quartier.length < 2) return { erreur: "formulaire" }
    pro = { nomSalon: texte(d, "nomSalon", 80) || null, ville, quartier }
    if (pro.nomSalon !== cible.professionnel.nomSalon) champs.push("nomSalon")
    if (pro.quartier !== cible.professionnel.quartier) champs.push("quartier")
  }
  try {
    await prisma.$transaction([
      prisma.user.update({ where: { id: cible.id }, data: donnees }),
      ...(pro ? [prisma.professionnel.update({ where: { userId: cible.id }, data: pro })] : []),
    ])
  } catch {
    return { erreur: "telephone" } // numéro déjà utilisé par un autre compte
  }
  if (champs.length) await journaliser(admin, "compte_modifie", { id: cible.id, nom: `${prenom} ${nom}` }, champs.join(", "))
  rafraichir()
  return { ok: true }
}

/** Nouveau mot de passe pour un compte administrateur ; ses autres sessions sont fermées. */
export async function changerMotDePasseCompte(id: string, d: FormData): Promise<ResultatCompteAdmin> {
  const admin = await adminVerifie()
  if (!admin) return { erreur: "acces" }
  const cible = await prisma.user.findUnique({ where: { id: String(id) }, select: { id: true, prenom: true, nom: true, role: true } })
  if (!cible) return { erreur: "introuvable" }
  if (cible.role !== "administrateur") return { erreur: "pasAdmin" }
  const nouveau = String(d.get("nouveau") ?? "")
  if (!motDePasseValide(nouveau)) return { erreur: "regles" }
  if (nouveau !== String(d.get("confirmation") ?? "")) return { erreur: "confirmation" }
  const hash = await hashPassword(nouveau)
  const compte = await prisma.account.findFirst({ where: { userId: cible.id, providerId: "credential" }, select: { id: true } })
  await prisma.$transaction([
    compte
      ? prisma.account.update({ where: { id: compte.id }, data: { password: hash } })
      : prisma.account.create({ data: { id: randomUUID(), accountId: cible.id, providerId: "credential", userId: cible.id, password: hash } }),
    // Toutes ses sessions sont fermées, sauf celle de l'administrateur qui fait le changement s'il change le sien.
    prisma.session.deleteMany({ where: { userId: cible.id, ...(cible.id === admin.id ? { id: { not: admin.session.id } } : {}) } }),
  ])
  await journaliser(admin, "mot_de_passe", { id: cible.id, nom: nomDe(cible) })
  return { ok: true }
}

/** Suppression définitive, confirmée par l'adresse e-mail du compte. Les fichiers privés sont effacés aussi. */
export async function supprimerCompte(id: string, confirmation: string): Promise<ResultatCompteAdmin> {
  const admin = await adminVerifie()
  if (!admin) return { erreur: "acces" }
  const cible = await prisma.user.findUnique({
    where: { id: String(id) },
    select: {
      id: true,
      prenom: true,
      nom: true,
      email: true,
      role: true,
      professionnel: { select: { id: true, realisations: { select: { id: true } } } },
      conversationsClient: { select: { id: true } },
      conversationsPro: { select: { id: true } },
    },
  })
  if (!cible) return { erreur: "introuvable" }
  if (cible.id === admin.id) return { erreur: "soiMeme" }
  if (String(confirmation).trim().toLowerCase() !== cible.email.toLowerCase()) return { erreur: "confirmationEmail" }
  if (cible.role === "administrateur" && (await prisma.user.count({ where: { role: "administrateur" } })) <= 1) return { erreur: "dernierAdmin" }

  await prisma.user.delete({ where: { id: cible.id } }) // tables liées supprimées par cascade
  const sur = (s: string) => /^[a-z0-9-]+$/i.test(s)
  const stockage = path.join(process.cwd(), "stockage")
  const dossiers = [
    sur(cible.id) && path.join(DOSSIER_ESSAIS, cible.id),
    ...(cible.professionnel?.realisations ?? []).map((r) => sur(r.id) && path.join(stockage, "realisations", r.id)),
    ...[...cible.conversationsClient, ...cible.conversationsPro].map((c) => sur(c.id) && path.join(stockage, "messages", c.id)),
    cible.professionnel && sur(cible.professionnel.id) && path.join(stockage, "profils", `${cible.professionnel.id}.jpg`),
  ].filter(Boolean) as string[]
  await Promise.all(dossiers.map((p) => rm(p, { recursive: true, force: true }).catch(() => {})))
  await journaliser(admin, "compte_supprime", { id: null, nom: nomDe(cible) }, cible.role === "administrateur" ? "admin" : cible.professionnel ? "pro" : "client")
  rafraichir()
  return { ok: true }
}
