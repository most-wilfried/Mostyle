"use server"

import { revalidatePath } from "next/cache"
import { after } from "next/server"
import { redirect } from "next/navigation"

import { estService } from "@/data/services"
import { estLangue, lien, type Langue } from "@/i18n/config"
import { notifier, type DetailsNotification, type ModeleNotification } from "@/lib/notifications"
import { demandesConfirmees, demandesEnDiscussion } from "@/lib/demandes"
import { indisponibilite } from "@/lib/disponibilites"
import { ecrireImageMessage, preparerImage } from "@/lib/photos-messages"
import { texteProtege } from "@/lib/numeros"
import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

/*
 * Messagerie et rendez-vous. Chaque action vérifie côté serveur que la personne
 * connectée participe bien à la conversation : on ne se fie jamais à l'identifiant envoyé.
 */

export type Resultat = { erreur?: string; ok?: boolean; numeroMasque?: boolean }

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
/** Nom montré dans une notification : le nom du salon pour un(e) pro, sinon le prénom. */
const nomAffiche = (u: { prenom: string; professionnel: { nomSalon: string | null } | null }) => u.professionnel?.nomSalon ?? u.prenom

function prevenir(userId: string, modele: ModeleNotification, conversationId: string, details?: DetailsNotification) {
  after(async () => {
    const u = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, prenom: true, email: true, telephone: true } })
    if (u) await notifier(u, modele, `/messages/${conversationId}`, details)
  })
}

function rafraichir(conversationId: string) {
  revalidatePath(`/[lang]/messages/${conversationId}`, "page")
  revalidatePath("/[lang]/messages", "page")
  revalidatePath("/[lang]/espace-pro/demandes", "page")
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
  prevenir(r.professionnel.userId, "nouveau_message", conv.id, { nom: nomAffiche(u) })
  redirect(lien(langue, `/messages/${conv.id}?proposer=${encodeURIComponent(r.service)}`))
}

export async function envoyerMessage(conversationId: string, texte: string): Promise<Resultat> {
  const p = await participant(conversationId)
  if (!p) return { erreur: "acces" }
  const brut = texte.trim().slice(0, LONGUEUR_MAX_MESSAGE)
  if (!brut) return { erreur: "vide" }
  const { texte: propre, masque } = await texteProtege(conversationId, brut)
  await prisma.$transaction([
    prisma.message.create({ data: { conversationId, auteurId: p.u.id, texte: propre } }),
    prisma.conversation.update({ where: { id: conversationId }, data: { majLe: new Date() } }),
  ])
  await demandesEnDiscussion(conversationId, p.u.id, p.conv.professionnelId)
  prevenir(autre(p), "nouveau_message", conversationId, { nom: nomAffiche(p.u) })
  rafraichir(conversationId)
  return { ok: true, numeroMasque: masque }
}

/**
 * Photo envoyée dans une conversation (un modèle de coiffure, par exemple).
 * Réencodée sans métadonnées, rangée hors du dossier public, visible des seuls participants.
 */
export async function envoyerImage(conversationId: string, d: FormData): Promise<{ erreur?: "acces" | "photo" | "format"; ok?: boolean; numeroMasque?: boolean }> {
  const p = await participant(conversationId)
  if (!p) return { erreur: "acces" }
  const image = await preparerImage(d.get("image"))
  if (typeof image === "string") return { erreur: image }
  const { texte: legende, masque } = await texteProtege(conversationId, String(d.get("legende") ?? "").trim().slice(0, 300))
  const message = await prisma.message.create({ data: { conversationId, auteurId: p.u.id, type: "image", texte: legende, largeur: image.info.width, hauteur: image.info.height } })
  const fichier = await ecrireImageMessage(conversationId, message.id, image)
  await prisma.$transaction([
    prisma.message.update({ where: { id: message.id }, data: { fichier } }),
    prisma.conversation.update({ where: { id: conversationId }, data: { majLe: new Date() } }),
  ])
  await demandesEnDiscussion(conversationId, p.u.id, p.conv.professionnelId)
  prevenir(autre(p), "nouveau_message", conversationId, { nom: nomAffiche(p.u) })
  rafraichir(conversationId)
  return { ok: true, numeroMasque: masque }
}

export type Proposition = { prestation: string; date: string; heure: string; duree: number; lieu: string; prix: string }

type PropositionValide = { prestation: string; debut: Date; duree: number; lieu: string; prix: number | null }

/** Vérifie une proposition (champs, date à venir, prix), puis la disponibilité du ou de la pro. */
async function validerProposition(r: Proposition, professionnelId: string, ignorer?: string): Promise<PropositionValide | { erreur: string }> {
  if (!estService(r.prestation) || !["salon", "domicile"].includes(r.lieu)) return { erreur: "formulaire" }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !/^\d{2}:\d{2}$/.test(r.heure)) return { erreur: "date" }
  const debut = new Date(`${r.date}T${r.heure}:00+01:00`)
  if (Number.isNaN(debut.getTime()) || debut.getTime() < Date.now() + 15 * 60 * 1000) return { erreur: "date" }
  const duree = Math.min(Math.max(Math.round(Number(r.duree) || 60), 15), 600)
  const prix = r.prix.trim() ? Math.round(Number(r.prix.replace(/\s/g, ""))) : null
  if (prix !== null && (!Number.isFinite(prix) || prix < 0 || prix > 10_000_000)) return { erreur: "prix" }
  const occupe = await indisponibilite(professionnelId, debut, duree, ignorer)
  if (occupe) return { erreur: occupe }
  return { prestation: r.prestation, debut, duree, lieu: r.lieu, prix }
}

/** Propose un rendez-vous. Heure du Cameroun (UTC+1, sans heure d'été). */
export async function proposerRendezVous(conversationId: string, r: Proposition): Promise<Resultat> {
  const p = await participant(conversationId)
  if (!p) return { erreur: "acces" }
  const v = await validerProposition(r, p.conv.professionnelId)
  if ("erreur" in v) return v

  await prisma.$transaction(async (tx) => {
    const rdv = await tx.rendezVous.create({
      data: {
        conversationId,
        clientId: p.conv.clientId,
        professionnelId: p.conv.professionnelId,
        proposePar: p.u.id,
        prestation: v.prestation,
        debut: v.debut,
        dureeMinutes: v.duree,
        lieu: v.lieu,
        prix: v.prix,
      },
    })
    await tx.message.create({ data: { conversationId, auteurId: p.u.id, type: "rendez_vous", texte: "propose", rendezVousId: rdv.id } })
    await tx.conversation.update({ where: { id: conversationId }, data: { majLe: new Date() } })
  })
  await demandesEnDiscussion(conversationId, p.u.id, p.conv.professionnelId)
  // Client → professionnel : « nouvelle demande ». Professionnel → client : « rendez-vous proposé ».
  prevenir(autre(p), p.u.id === p.conv.clientId ? "nouvelle_demande" : "rdv_propose", conversationId, { nom: nomAffiche(p.u), prestation: v.prestation, date: v.debut, avecHeure: true, prix: v.prix })
  rafraichir(conversationId)
  return { ok: true }
}

/**
 * Contre-proposition : la personne qui a reçu une proposition en fait une autre (prix, jour, heure…).
 * L'ancienne passe « remplacée » ; la nouvelle attend la réponse de l'autre personne.
 */
export async function contreProposer(rendezVousId: string, r: Proposition): Promise<Resultat> {
  const rdv = await prisma.rendezVous.findUnique({ where: { id: rendezVousId } })
  if (!rdv) return { erreur: "acces" }
  const p = await participant(rdv.conversationId)
  if (!p) return { erreur: "acces" }
  if (rdv.statut !== "propose" || rdv.proposePar === p.u.id) return { erreur: "interdit" }
  const v = await validerProposition(r, rdv.professionnelId, rdv.id)
  if ("erreur" in v) return v
  const fait = await prisma.$transaction(async (tx) => {
    // Garde contre deux réponses simultanées : seule la première change le statut.
    const change = await tx.rendezVous.updateMany({ where: { id: rdv.id, statut: "propose" }, data: { statut: "remplace" } })
    if (!change.count) return false
    const nouveau = await tx.rendezVous.create({
      data: {
        conversationId: rdv.conversationId,
        clientId: rdv.clientId,
        professionnelId: rdv.professionnelId,
        proposePar: p.u.id,
        prestation: v.prestation,
        debut: v.debut,
        dureeMinutes: v.duree,
        lieu: v.lieu,
        prix: v.prix,
        remplaceId: rdv.id,
      },
    })
    await tx.message.create({ data: { conversationId: rdv.conversationId, auteurId: p.u.id, type: "rendez_vous", texte: "contre_propose", rendezVousId: nouveau.id } })
    await tx.conversation.update({ where: { id: rdv.conversationId }, data: { majLe: new Date() } })
    return true
  })
  if (!fait) return { erreur: "interdit" }
  await demandesEnDiscussion(rdv.conversationId, p.u.id, rdv.professionnelId)
  prevenir(autre(p), "rdv_propose", rdv.conversationId, { nom: nomAffiche(p.u), prestation: v.prestation, date: v.debut, avecHeure: true, prix: v.prix })
  rafraichir(rdv.conversationId)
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
  // Un autre rendez-vous a pu être confirmé entre-temps sur ce créneau.
  if (decision === "confirmer") {
    const occupe = await indisponibilite(rdv.professionnelId, rdv.debut, rdv.dureeMinutes, rdv.id)
    if (occupe) return { erreur: occupe }
  }
  const statut = { confirmer: "confirme", refuser: "refuse", annuler: "annule", terminer: "termine" }[decision]
  await prisma.$transaction([
    prisma.rendezVous.update({ where: { id: rdv.id }, data: { statut } }),
    prisma.message.create({ data: { conversationId: rdv.conversationId, auteurId: p.u.id, type: "rendez_vous", texte: TEXTES[decision], rendezVousId: rdv.id } }),
    prisma.conversation.update({ where: { id: rdv.conversationId }, data: { majLe: new Date() } }),
  ])
  if (decision === "confirmer") {
    await demandesConfirmees(rdv.conversationId)
    prevenir(rdv.proposePar, "rdv_confirme", rdv.conversationId, { nom: nomAffiche(p.u), prestation: rdv.prestation, date: rdv.debut, avecHeure: true, prix: rdv.prix })
  }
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
