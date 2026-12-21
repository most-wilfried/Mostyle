"use server"

import { revalidatePath } from "next/cache"
import { after } from "next/server"

import { notifier, type ModeleNotification } from "@/lib/notifications"
import { preparerImage } from "@/lib/photos-messages"
import { prisma } from "@/lib/prisma"
import { adminVerifie, journaliser, utilisateurCourant } from "@/lib/session"
import {
  CONSERVATION_PIECES_JOURS,
  dossierDe,
  ecrirePiece,
  estPiece,
  estTypePiece,
  genererAttestation,
  nouveauNumero,
  piecesRequises,
  supprimerPiece,
  VERSION_CONSENTEMENT_PIECE,
  type TypePiece,
} from "@/lib/verification"

/*
 * Dossier de vérification. Côté pro : la session désigne toujours le dossier (jamais un identifiant envoyé).
 * Côté équipe : administrateur avec code à deux facteurs et session active (adminVerifie).
 */

export type ErreurVerification = "acces" | "etat" | "photo" | "format" | "type" | "incomplet" | "consentement" | "vide" | "motif"
export type ResultatVerification = { ok?: boolean; erreur?: ErreurVerification }

const EQUIPE = "L'équipe Mostyle"
const MESSAGE_MAX = 2000
const MODIFIABLE = ["brouillon", "a_completer"]

function rafraichir(dossierId?: string) {
  revalidatePath("/[lang]/espace-pro/verification", "page")
  revalidatePath("/[lang]/espace-pro", "page")
  revalidatePath("/[lang]/admin", "layout")
  if (dossierId) revalidatePath(`/[lang]/admin/verifications/${dossierId}`, "page")
}

function prevenir(destinataires: { id: string; prenom: string; email: string; telephone: string | null }[], modele: ModeleNotification, chemin: string, nom?: string) {
  after(async () => {
    for (const d of destinataires) await notifier(d, modele, chemin, { nom })
  })
}

const SELECTION_CONTACT = { id: true, prenom: true, email: true, telephone: true } as const
const equipe = () => prisma.user.findMany({ where: { role: "administrateur" }, select: SELECTION_CONTACT })

async function monDossier() {
  const u = await utilisateurCourant()
  if (!u?.professionnel) return null
  return { u, dossier: await dossierDe(u.professionnel.id) }
}

/* ---------------------------------------------------------------- Côté pro */

export async function choisirTypePiece(type: string): Promise<ResultatVerification> {
  const c = await monDossier()
  if (!c) return { erreur: "acces" }
  if (!MODIFIABLE.includes(c.dossier.statut)) return { erreur: "etat" }
  if (!estTypePiece(type)) return { erreur: "type" }
  // Un passeport n'a pas de verso : une photo de verso déjà envoyée est retirée.
  if (type === "passeport" && c.dossier.pieces.includes("verso")) await supprimerPiece(c.dossier.id, "verso")
  await prisma.dossierVerification.update({
    where: { id: c.dossier.id },
    data: { typePiece: type, pieces: type === "passeport" ? c.dossier.pieces.filter((p) => p !== "verso") : c.dossier.pieces },
  })
  rafraichir()
  return { ok: true }
}

export async function envoyerPiece(piece: string, d: FormData): Promise<ResultatVerification> {
  const c = await monDossier()
  if (!c) return { erreur: "acces" }
  if (!MODIFIABLE.includes(c.dossier.statut)) return { erreur: "etat" }
  if (!estPiece(piece)) return { erreur: "type" }
  const image = await preparerImage(d.get("photo"))
  if (typeof image === "string") return { erreur: image }
  await ecrirePiece(c.dossier.id, piece, image.data)
  await prisma.dossierVerification.update({ where: { id: c.dossier.id }, data: { pieces: [...new Set([...c.dossier.pieces, piece])] } })
  rafraichir()
  return { ok: true }
}

export async function retirerPiece(piece: string): Promise<ResultatVerification> {
  const c = await monDossier()
  if (!c) return { erreur: "acces" }
  if (!MODIFIABLE.includes(c.dossier.statut)) return { erreur: "etat" }
  if (!estPiece(piece)) return { erreur: "type" }
  await supprimerPiece(c.dossier.id, piece)
  await prisma.dossierVerification.update({ where: { id: c.dossier.id }, data: { pieces: c.dossier.pieces.filter((p) => p !== piece) } })
  rafraichir()
  return { ok: true }
}

export async function envoyerDossier(d: FormData): Promise<ResultatVerification> {
  const c = await monDossier()
  if (!c) return { erreur: "acces" }
  if (!MODIFIABLE.includes(c.dossier.statut)) return { erreur: "etat" }
  const type = c.dossier.typePiece as TypePiece | null
  if (!type || piecesRequises(type).some((p) => !c.dossier.pieces.includes(p))) return { erreur: "incomplet" }
  if (d.get("consentement") !== "oui") return { erreur: "consentement" }
  const nom = c.u.professionnel?.nomSalon ?? `${c.u.prenom} ${c.u.nom}`
  await prisma.$transaction([
    prisma.consentement.create({ data: { userId: c.u.id, type: "piece_identite", accepte: true, version: VERSION_CONSENTEMENT_PIECE } }),
    prisma.dossierVerification.update({ where: { id: c.dossier.id }, data: { statut: "envoye", envoyeLe: new Date() } }),
    prisma.messageDossier.create({ data: { dossierId: c.dossier.id, auteurId: c.u.id, auteurNom: nom, type: "envoye", texte: "" } }),
  ])
  prevenir(await equipe(), "dossier_envoye", `/admin/verifications/${c.dossier.id}`, nom)
  rafraichir(c.dossier.id)
  return { ok: true }
}

export async function ecrireEquipe(texte: string): Promise<ResultatVerification> {
  const c = await monDossier()
  if (!c) return { erreur: "acces" }
  const propre = texte.trim().slice(0, MESSAGE_MAX)
  if (!propre) return { erreur: "vide" }
  const nom = c.u.professionnel?.nomSalon ?? `${c.u.prenom} ${c.u.nom}`
  await prisma.messageDossier.create({ data: { dossierId: c.dossier.id, auteurId: c.u.id, auteurNom: nom, texte: propre } })
  prevenir(await equipe(), "dossier_message", `/admin/verifications/${c.dossier.id}`, nom)
  rafraichir(c.dossier.id)
  return { ok: true }
}

/** Le ou la pro lit les messages de l'équipe. */
export async function marquerLusDossier() {
  const c = await monDossier()
  if (!c) return
  await prisma.messageDossier.updateMany({ where: { dossierId: c.dossier.id, equipe: true, luLe: null }, data: { luLe: new Date() } })
}

/* ------------------------------------------------------------- Côté équipe */

async function dossierPourEquipe(dossierId: string) {
  const u = await adminVerifie()
  if (!u) return null
  const dossier = await prisma.dossierVerification.findUnique({
    where: { id: dossierId },
    include: { professionnel: { include: { user: { select: { ...SELECTION_CONTACT, nom: true } } } } },
  })
  return dossier ? { u, dossier, pro: dossier.professionnel, contact: dossier.professionnel.user } : null
}

const nomPro = (pro: { nomSalon: string | null; user: { prenom: string; nom: string } }) => pro.nomSalon ?? `${pro.user.prenom} ${pro.user.nom}`

/** Message de l'équipe ; « complement » renvoie le dossier au ou à la pro pour qu'il ou elle le complète. */
export async function repondreDossier(dossierId: string, texte: string, complement: boolean): Promise<ResultatVerification> {
  const c = await dossierPourEquipe(dossierId)
  if (!c) return { erreur: "acces" }
  const propre = texte.trim().slice(0, MESSAGE_MAX)
  if (!propre) return { erreur: "vide" }
  if (complement && c.dossier.statut !== "envoye") return { erreur: "etat" }
  await prisma.$transaction([
    prisma.messageDossier.create({ data: { dossierId, auteurId: c.u.id, auteurNom: EQUIPE, equipe: true, type: complement ? "complement" : "texte", texte: propre } }),
    ...(complement ? [prisma.dossierVerification.update({ where: { id: dossierId }, data: { statut: "a_completer" } })] : []),
  ])
  await prisma.messageDossier.updateMany({ where: { dossierId, equipe: false, luLe: null }, data: { luLe: new Date() } })
  if (complement) await journaliser(c.u, "dossier_complement", { id: c.contact.id, nom: nomPro(c.pro) })
  prevenir([c.contact], complement ? "dossier_decision" : "dossier_message", "/espace-pro/verification")
  rafraichir(dossierId)
  return { ok: true }
}

const effacementPrevu = () => new Date(Date.now() + CONSERVATION_PIECES_JOURS * 86400_000)

export async function validerDossier(dossierId: string): Promise<ResultatVerification> {
  const c = await dossierPourEquipe(dossierId)
  if (!c) return { erreur: "acces" }
  if (c.dossier.statut !== "envoye") return { erreur: "etat" }
  const maintenant = new Date()
  const numero = c.dossier.attestationNumero ?? nouveauNumero(maintenant.getFullYear())
  const decideur = `${c.u.prenom} ${c.u.nom}`
  await genererAttestation({
    numero,
    prenom: c.contact.prenom,
    nom: c.contact.nom,
    nomSalon: c.pro.nomSalon,
    services: c.pro.services,
    ville: c.pro.ville,
    date: maintenant,
    decideur,
    langue: "fr",
  })
  await prisma.$transaction([
    prisma.dossierVerification.update({
      where: { id: dossierId },
      data: { statut: "valide", decideLe: maintenant, decideurNom: decideur, motifRefus: null, attestationNumero: numero, attestationLe: maintenant, supprimerPiecesLe: effacementPrevu() },
    }),
    prisma.professionnel.update({ where: { id: c.pro.id }, data: { statut: "actif" } }),
    prisma.messageDossier.create({ data: { dossierId, auteurId: c.u.id, auteurNom: EQUIPE, equipe: true, type: "valide", texte: numero } }),
  ])
  await journaliser(c.u, "dossier_valide", { id: c.contact.id, nom: nomPro(c.pro) }, numero)
  prevenir([c.contact], "dossier_decision", "/espace-pro/verification")
  rafraichir(dossierId)
  return { ok: true }
}

export async function refuserDossier(dossierId: string, motif: string): Promise<ResultatVerification> {
  const c = await dossierPourEquipe(dossierId)
  if (!c) return { erreur: "acces" }
  if (c.dossier.statut !== "envoye" && c.dossier.statut !== "a_completer") return { erreur: "etat" }
  const propre = motif.trim().slice(0, 600)
  if (propre.length < 5) return { erreur: "motif" }
  const maintenant = new Date()
  await prisma.$transaction([
    prisma.dossierVerification.update({
      where: { id: dossierId },
      data: { statut: "refuse", decideLe: maintenant, decideurNom: `${c.u.prenom} ${c.u.nom}`, motifRefus: propre, supprimerPiecesLe: effacementPrevu() },
    }),
    prisma.professionnel.update({ where: { id: c.pro.id }, data: { statut: "refuse" } }),
    prisma.messageDossier.create({ data: { dossierId, auteurId: c.u.id, auteurNom: EQUIPE, equipe: true, type: "refuse", texte: propre } }),
  ])
  await journaliser(c.u, "dossier_refuse", { id: c.contact.id, nom: nomPro(c.pro) })
  prevenir([c.contact], "dossier_decision", "/espace-pro/verification")
  rafraichir(dossierId)
  return { ok: true }
}

/** Rouvre un dossier refusé : le ou la pro peut renvoyer de nouvelles pièces. */
export async function rouvrirDossier(dossierId: string): Promise<ResultatVerification> {
  const c = await dossierPourEquipe(dossierId)
  if (!c) return { erreur: "acces" }
  if (c.dossier.statut !== "refuse") return { erreur: "etat" }
  await prisma.$transaction([
    prisma.dossierVerification.update({ where: { id: dossierId }, data: { statut: "a_completer", supprimerPiecesLe: null, piecesSupprimees: false } }),
    prisma.professionnel.update({ where: { id: c.pro.id }, data: { statut: "a_verifier" } }),
  ])
  await journaliser(c.u, "dossier_rouvert", { id: c.contact.id, nom: nomPro(c.pro) })
  rafraichir(dossierId)
  return { ok: true }
}
