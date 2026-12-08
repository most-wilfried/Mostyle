"use server"

import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import { revalidatePath } from "next/cache"
import { after } from "next/server"
import sharp, { type OutputInfo } from "sharp"
import { redirect } from "next/navigation"

import { estService } from "@/data/services"
import { estLangue, lien, type Langue } from "@/i18n/config"
import { notifier, type ModeleNotification } from "@/lib/notifications"
import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

/*
 * Messagerie et rendez-vous. Chaque action vérifie côté serveur que la personne
 * connectée participe bien à la conversation : on ne se fie jamais à l'identifiant envoyé.
 */

export type Resultat = { erreur?: string; ok?: boolean }

const LONGUEUR_MAX_MESSAGE = 2000
const langueDe = (v: unknown): Langue => (typeof v === "string" && estLangue(v) ? v : "fr")

const autre = (p: { u: { id: string }; conv: { clientId: string; professionnelId: string } }) =>
  p.u.id === p.conv.clientId ? p.conv.professionnelId : p.conv.clientId

async function participant(conversationId: string) {
  const u = await utilisateurCourant()
  if (!u) return null
  const conv = await prisma.conversation.findUnique({ where: { id: conversationId } })
  if (!conv || (conv.clientId !== u.id && conv.professionnelId !== u.id)) return null
  return { u, conv }
}

/** Prévient l'autre personne (WhatsApp + e-mail) après la réponse, sans la ralentir. */
function prevenir(userId: string, modele: ModeleNotification, conversationId: string) {
  after(async () => {
    const u = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, prenom: true, email: true, telephone: true } })
    if (u) await notifier(u, modele, `/messages/${conversationId}`)
  })
}

function rafraichir(conversationId: string) {
  revalidatePath(`/[lang]/messages/${conversationId}`, "page")
  revalidatePath("/[lang]/messages", "page")
}

/** Ouvre (ou retrouve) la conversation d'un client avec un professionnel actif. */
export async function demarrerConversation(d: FormData) {
  const langue = langueDe(d.get("langue"))
  const proUserId = String(d.get("pro") ?? "")
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, `/connexion?suite=${encodeURIComponent(`/pro/${proUserId}`)}`))
  const pro = await prisma.professionnel.findUnique({ where: { userId: proUserId } })
  if (!pro || pro.statut !== "actif" || proUserId === u.id) redirect(lien(langue, "/professionnels"))
  const conv = await prisma.conversation.upsert({
    where: { clientId_professionnelId: { clientId: u.id, professionnelId: proUserId } },
    create: { clientId: u.id, professionnelId: proUserId },
    update: {},
  })
  redirect(lien(langue, `/messages/${conv.id}`))
}

/**
 * « Je veux cette réalisation » : ouvre la conversation avec le professionnel, y dépose la
 * réalisation choisie, puis ouvre le formulaire de rendez-vous déjà réglé sur sa prestation.
 */
export async function demanderRealisation(d: FormData) {
  const langue = langueDe(d.get("langue"))
  const realisationId = String(d.get("realisation") ?? "")
  const r = await prisma.realisation.findUnique({ where: { id: realisationId }, include: { professionnel: true } })
  if (!r || r.professionnel.statut !== "actif") redirect(lien(langue, "/professionnels"))
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, `/connexion?suite=${encodeURIComponent(`/pro/${r.professionnel.userId}`)}`))
  if (u.id === r.professionnel.userId) redirect(lien(langue, `/pro/${u.id}`))
  const conv = await prisma.conversation.upsert({
    where: { clientId_professionnelId: { clientId: u.id, professionnelId: r.professionnel.userId } },
    create: { clientId: u.id, professionnelId: r.professionnel.userId },
    update: { majLe: new Date() },
  })
  await prisma.message.create({ data: { conversationId: conv.id, auteurId: u.id, type: "realisation", texte: r.id } })
  prevenir(r.professionnel.userId, "nouveau_message", conv.id)
  redirect(lien(langue, `/messages/${conv.id}?proposer=${encodeURIComponent(r.service)}`))
}

export async function envoyerMessage(conversationId: string, texte: string): Promise<Resultat> {
  const p = await participant(conversationId)
  if (!p) return { erreur: "acces" }
  const propre = texte.trim().slice(0, LONGUEUR_MAX_MESSAGE)
  if (!propre) return { erreur: "vide" }
  await prisma.$transaction([
    prisma.message.create({ data: { conversationId, auteurId: p.u.id, texte: propre } }),
    prisma.conversation.update({ where: { id: conversationId }, data: { majLe: new Date() } }),
  ])
  prevenir(autre(p), "nouveau_message", conversationId)
  rafraichir(conversationId)
  return { ok: true }
}

/**
 * Photo envoyée dans une conversation (un modèle de coiffure, par exemple).
 * Réencodée sans métadonnées, rangée hors du dossier public, visible des seuls participants.
 */
export async function envoyerImage(conversationId: string, d: FormData): Promise<{ erreur?: "acces" | "photo" | "format"; ok?: boolean }> {
  const p = await participant(conversationId)
  if (!p) return { erreur: "acces" }
  const f = d.get("image")
  if (!(f instanceof File) || !f.size || f.size > 8 * 1024 * 1024) return { erreur: "photo" }
  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return { erreur: "format" }
  let image: { data: Buffer; info: OutputInfo }
  try {
    image = await sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer({ resolveWithObject: true })
  } catch {
    return { erreur: "format" }
  }
  const legende = String(d.get("legende") ?? "").trim().slice(0, 300)
  const message = await prisma.message.create({ data: { conversationId, auteurId: p.u.id, type: "image", texte: legende, largeur: image.info.width, hauteur: image.info.height } })
  const dossier = path.join(process.cwd(), "stockage", "messages", conversationId)
  await mkdir(dossier, { recursive: true })
  await writeFile(path.join(dossier, `${message.id}.jpg`), image.data, { mode: 0o640 })
  await prisma.$transaction([
    prisma.message.update({ where: { id: message.id }, data: { fichier: `/medias/messages/${conversationId}/${message.id}.jpg` } }),
    prisma.conversation.update({ where: { id: conversationId }, data: { majLe: new Date() } }),
  ])
  prevenir(autre(p), "nouveau_message", conversationId)
  rafraichir(conversationId)
  return { ok: true }
}

export type Proposition = { prestation: string; date: string; heure: string; duree: number; lieu: string; prix: string }

/** Propose un rendez-vous. Heure du Cameroun (UTC+1, sans heure d'été). */
export async function proposerRendezVous(conversationId: string, r: Proposition): Promise<Resultat> {
  const p = await participant(conversationId)
  if (!p) return { erreur: "acces" }
  if (!estService(r.prestation) || !["salon", "domicile"].includes(r.lieu)) return { erreur: "formulaire" }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !/^\d{2}:\d{2}$/.test(r.heure)) return { erreur: "date" }
  const debut = new Date(`${r.date}T${r.heure}:00+01:00`)
  if (Number.isNaN(debut.getTime()) || debut.getTime() < Date.now() + 15 * 60 * 1000) return { erreur: "date" }
  const duree = Math.min(Math.max(Math.round(Number(r.duree) || 60), 15), 600)
  const prix = r.prix.trim() ? Math.round(Number(r.prix.replace(/\s/g, ""))) : null
  if (prix !== null && (!Number.isFinite(prix) || prix < 0 || prix > 10_000_000)) return { erreur: "prix" }

  await prisma.$transaction(async (tx) => {
    const rdv = await tx.rendezVous.create({
      data: {
        conversationId,
        clientId: p.conv.clientId,
        professionnelId: p.conv.professionnelId,
        proposePar: p.u.id,
        prestation: r.prestation,
        debut,
        dureeMinutes: duree,
        lieu: r.lieu,
        prix,
      },
    })
    await tx.message.create({ data: { conversationId, auteurId: p.u.id, type: "rendez_vous", texte: "propose", rendezVousId: rdv.id } })
    await tx.conversation.update({ where: { id: conversationId }, data: { majLe: new Date() } })
  })
  // Client → professionnel : « nouvelle demande ». Professionnel → client : « rendez-vous proposé ».
  prevenir(autre(p), p.u.id === p.conv.clientId ? "nouvelle_demande" : "rdv_propose", conversationId)
  rafraichir(conversationId)
  return { ok: true }
}

type Decision = "confirmer" | "refuser" | "annuler" | "terminer"
/* Les messages d'événement gardent une clé (traduite à l'affichage), pas une phrase. */
const TEXTES: Record<Decision, string> = { confirmer: "confirme", refuser: "refuse", annuler: "annule", terminer: "termine" }

export async function repondreRendezVous(rendezVousId: string, decision: Decision): Promise<Resultat> {
  const rdv = await prisma.rendezVous.findUnique({ where: { id: rendezVousId } })
  if (!rdv) return { erreur: "acces" }
  const p = await participant(rdv.conversationId)
  if (!p) return { erreur: "acces" }
  const estPro = p.u.id === rdv.professionnelId
  const autorise =
    ((decision === "confirmer" || decision === "refuser") && rdv.statut === "propose" && rdv.proposePar !== p.u.id) ||
    (decision === "annuler" && (rdv.statut === "propose" || rdv.statut === "confirme")) ||
    (decision === "terminer" && rdv.statut === "confirme" && estPro)
  if (!autorise) return { erreur: "interdit" }
  const statut = { confirmer: "confirme", refuser: "refuse", annuler: "annule", terminer: "termine" }[decision]
  await prisma.$transaction([
    prisma.rendezVous.update({ where: { id: rdv.id }, data: { statut } }),
    prisma.message.create({ data: { conversationId: rdv.conversationId, auteurId: p.u.id, type: "rendez_vous", texte: TEXTES[decision], rendezVousId: rdv.id } }),
    prisma.conversation.update({ where: { id: rdv.conversationId }, data: { majLe: new Date() } }),
  ])
  if (decision === "confirmer") prevenir(rdv.proposePar, "rdv_confirme", rdv.conversationId)
  rafraichir(rdv.conversationId)
  return { ok: true }
}

/** Rappel d'un rendez-vous confirmé, au plus une fois par heure. Plus tard : aussi par WhatsApp et e-mail. */
export async function envoyerRappel(rendezVousId: string): Promise<Resultat> {
  const rdv = await prisma.rendezVous.findUnique({ where: { id: rendezVousId } })
  if (!rdv) return { erreur: "acces" }
  const p = await participant(rdv.conversationId)
  if (!p) return { erreur: "acces" }
  if (rdv.statut !== "confirme") return { erreur: "interdit" }
  if (rdv.dernierRappel && Date.now() - rdv.dernierRappel.getTime() < 60 * 60 * 1000) return { erreur: "rappelRecent" }
  await prisma.$transaction([
    prisma.rendezVous.update({ where: { id: rdv.id }, data: { dernierRappel: new Date() } }),
    prisma.message.create({ data: { conversationId: rdv.conversationId, auteurId: p.u.id, type: "rappel", texte: "rappel", rendezVousId: rdv.id } }),
    prisma.conversation.update({ where: { id: rdv.conversationId }, data: { majLe: new Date() } }),
  ])
  rafraichir(rdv.conversationId)
  return { ok: true }
}

/** Marque comme lus les messages reçus dans une conversation. */
export async function marquerLus(conversationId: string) {
  const p = await participant(conversationId)
  if (!p) return
  await prisma.message.updateMany({ where: { conversationId, auteurId: { not: p.u.id }, luLe: null }, data: { luLe: new Date() } })
}
