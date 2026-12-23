"use server"

import { revalidatePath } from "next/cache"
import { after } from "next/server"

import { trouverCoiffure } from "@/data/coiffures"
import { estService, estSpecialite, recoitAuSalon, seDeplace, SPECIALITES, type Deplacement } from "@/data/services"
import { DEMANDE_OUVERTE, MOMENTS, type Moment } from "@/lib/demandes"
import { estBloque, noterEssai } from "@/lib/limiteur"
import { notifier, type DetailsNotification, type ModeleNotification } from "@/lib/notifications"
import { ecrireImageMessage, preparerImage } from "@/lib/photos-messages"
import { texteProtege } from "@/lib/numeros"
import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

/*
 * Demandes d'un(e) client(e) à un(e) professionnel(le). Tout est revérifié ici :
 * la prestation doit être proposée, le lieu possible, la date à venir.
 */

export type ErreurDemande = "connexion" | "pro" | "formulaire" | "jour" | "quartier" | "budget" | "photo" | "format" | "trop" | "acces" | "interdit"
export type ResultatDemande = { erreur?: ErreurDemande; conversationId?: string }

const JOURS_MAX = 180
const OUVERTES_MAX_PAR_PRO = 3
const DEMANDES_MAX_PAR_JOUR = 10

function rafraichir(conversationId?: string) {
  revalidatePath("/[lang]/espace-pro/demandes", "page")
  revalidatePath("/[lang]/espace-pro", "page")
  revalidatePath("/[lang]/espace-client", "page")
  revalidatePath("/[lang]/messages", "page")
  if (conversationId) revalidatePath(`/[lang]/messages/${conversationId}`, "page")
}

/** Nom montré dans une notification : le nom du salon pour un(e) pro, sinon le prénom. */
const nomAffiche = (u: { prenom: string; professionnel: { nomSalon: string | null } | null }) => u.professionnel?.nomSalon ?? u.prenom

function prevenir(userId: string, modele: ModeleNotification, chemin: string, details?: DetailsNotification) {
  after(async () => {
    const u = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, prenom: true, email: true, telephone: true } })
    if (u) await notifier(u, modele, chemin, details)
  })
}

/** Date du jour au Cameroun (UTC+1), au format AAAA-MM-JJ. */
const aujourdhui = () => new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 10)

export async function envoyerDemande(d: FormData): Promise<ResultatDemande> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "connexion" }
  const proUserId = String(d.get("pro") ?? "")
  const pro = await prisma.professionnel.findUnique({ where: { userId: proUserId } })
  if (!pro || pro.statut !== "actif" || proUserId === u.id) return { erreur: "pro" }

  const prestation = String(d.get("prestation") ?? "")
  if (!estService(prestation) || !pro.services.includes(prestation)) return { erreur: "formulaire" }
  const specialiteBrute = String(d.get("specialite") ?? "")
  const specialite = estSpecialite(specialiteBrute) && (SPECIALITES[prestation] as readonly string[]).includes(specialiteBrute) ? specialiteBrute : null
  const coiffureBrute = String(d.get("coiffure") ?? "")
  const coiffure = coiffureBrute && trouverCoiffure(coiffureBrute) && (prestation === "coiffure" || prestation === "barbier") ? coiffureBrute : null

  const jour = String(d.get("jour") ?? "")
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour) || jour < aujourdhui()) return { erreur: "jour" }
  const date = new Date(`${jour}T12:00:00+01:00`)
  if (Number.isNaN(date.getTime()) || date.getTime() > Date.now() + JOURS_MAX * 86400_000) return { erreur: "jour" }
  const momentBrut = String(d.get("moment") ?? "")
  const moment: Moment = (MOMENTS as readonly string[]).includes(momentBrut) ? (momentBrut as Moment) : "indifferent"

  const lieu = String(d.get("lieu") ?? "")
  const dep = pro.deplacement as Deplacement
  if (!((lieu === "salon" && recoitAuSalon(dep)) || (lieu === "domicile" && seDeplace(dep)))) return { erreur: "formulaire" }
  const quartier = String(d.get("quartier") ?? "").trim().slice(0, 80)
  if (lieu === "domicile" && quartier.length < 2) return { erreur: "quartier" }

  const budgetBrut = String(d.get("budget") ?? "").replace(/\s/g, "")
  const budget = budgetBrut ? Math.round(Number(budgetBrut)) : null
  if (budget !== null && (!Number.isFinite(budget) || budget < 500 || budget > 5_000_000)) return { erreur: "budget" }
  const message = String(d.get("message") ?? "").trim().slice(0, 1000) || null

  const f = d.get("photo")
  const avecPhoto = f instanceof File && f.size > 0
  const image = avecPhoto ? await preparerImage(f) : null
  if (typeof image === "string") return { erreur: image }

  // Garde-fous : pas plus de 3 demandes ouvertes chez la même personne, 10 par jour en tout.
  const cle = `demande:${u.id}`
  const ouvertes = await prisma.demande.count({ where: { clientId: u.id, professionnelId: proUserId, statut: { in: DEMANDE_OUVERTE } } })
  if (ouvertes >= OUVERTES_MAX_PAR_PRO || estBloque(cle, DEMANDES_MAX_PAR_JOUR, 86400)) return { erreur: "trop" }
  noterEssai(cle)

  const conv = await prisma.conversation.upsert({
    where: { clientId_professionnelId: { clientId: u.id, professionnelId: proUserId } },
    create: { clientId: u.id, professionnelId: proUserId },
    update: { majLe: new Date() },
  })
  // Pas de numéro dans le message d'une demande tant qu'aucun rendez-vous n'est confirmé.
  const messageProtege = message ? (await texteProtege(conv.id, message)).texte : null
  const demande = await prisma.demande.create({
    data: { conversationId: conv.id, clientId: u.id, professionnelId: proUserId, prestation, specialite, coiffure, jour: date, moment, lieu, quartier: lieu === "domicile" ? quartier : null, budget, message: messageProtege },
  })
  await prisma.message.create({ data: { conversationId: conv.id, auteurId: u.id, type: "demande", texte: demande.id } })
  if (image) {
    const msg = await prisma.message.create({ data: { conversationId: conv.id, auteurId: u.id, type: "image", texte: "", largeur: image.info.width, hauteur: image.info.height } })
    const fichier = await ecrireImageMessage(conv.id, msg.id, image)
    await prisma.$transaction([
      prisma.message.update({ where: { id: msg.id }, data: { fichier } }),
      prisma.demande.update({ where: { id: demande.id }, data: { photo: fichier } }),
    ])
  }
  prevenir(proUserId, "nouvelle_demande", "/espace-pro/demandes", { nom: u.prenom, prestation, date })
  rafraichir(conv.id)
  return { conversationId: conv.id }
}

/** Le ou la pro ouvre la discussion : la demande passe « en discussion ». */
export async function repondreDemande(id: string): Promise<ResultatDemande> {
  const u = await utilisateurCourant()
  const dem = u ? await prisma.demande.findUnique({ where: { id } }) : null
  if (!u || !dem || dem.professionnelId !== u.id) return { erreur: "acces" }
  if (dem.statut === "nouvelle") await prisma.demande.update({ where: { id }, data: { statut: "en_discussion" } })
  rafraichir(dem.conversationId)
  return { conversationId: dem.conversationId }
}

/** Refus par le ou la pro, ou annulation par le ou la client(e), tant que la demande est ouverte. */
export async function fermerDemande(id: string): Promise<ResultatDemande> {
  const u = await utilisateurCourant()
  const dem = u ? await prisma.demande.findUnique({ where: { id } }) : null
  if (!u || !dem || (dem.professionnelId !== u.id && dem.clientId !== u.id)) return { erreur: "acces" }
  if (!(DEMANDE_OUVERTE as string[]).includes(dem.statut)) return { erreur: "interdit" }
  const statut = u.id === dem.professionnelId ? "refusee" : "annulee"
  await prisma.$transaction([
    prisma.demande.update({ where: { id }, data: { statut } }),
    prisma.message.create({ data: { conversationId: dem.conversationId, auteurId: u.id, type: "demande_etat", texte: `${statut}:${id}` } }),
    prisma.conversation.update({ where: { id: dem.conversationId }, data: { majLe: new Date() } }),
  ])
  prevenir(u.id === dem.professionnelId ? dem.clientId : dem.professionnelId, "nouveau_message", `/messages/${dem.conversationId}`, { nom: nomAffiche(u) })
  rafraichir(dem.conversationId)
  return { conversationId: dem.conversationId }
}
