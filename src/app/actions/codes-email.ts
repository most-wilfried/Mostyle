"use server"

import { cookies, headers } from "next/headers"
import { revalidatePath } from "next/cache"

import { estLangue, lien, type Langue } from "@/i18n/config"
import { verifierAntiRobot } from "@/lib/anti-robot"
import { auth } from "@/lib/auth"
import { effacer, estBloque, noterEssai } from "@/lib/limiteur"
import { motDePasseValide } from "@/lib/mot-de-passe"
import { prisma } from "@/lib/prisma"
import { CHEMIN_ESPACE, suiteSure, utilisateurCourant } from "@/lib/session"
import { emailValide } from "@/lib/validation"

/*
 * Codes à 6 chiffres envoyés par e-mail : confirmer son adresse, changer de mot de passe
 * quand on l'a oublié, changer d'adresse. Better Auth crée, garde (empreinte) et vérifie les codes.
 */

export type ErreurCode = "robot" | "code" | "tropDeTentatives" | "envoi" | "email" | "emailPris" | "memeEmail" | "session" | "serveur" | "regles" | "confirmation"
export type ResultatCode = { ok?: boolean; erreur?: ErreurCode; cible?: string }

const code = (d: FormData) => String(d.get("code") ?? "").replace(/\D/g, "").slice(0, 6)
const langueDe = (d: FormData): Langue => {
  const l = String(d.get("langue") ?? "")
  return estLangue(l) ? l : "fr"
}
async function ip() {
  return ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim()
}
/** En-têtes avec les cookies à jour (comme utilisateurCourant). */
async function entetes() {
  const h = new Headers(await headers())
  h.set("cookie", (await cookies()).toString())
  return h
}

/* ------------------------------------------------- Confirmer son adresse */

export async function envoyerCodeVerification(): Promise<ResultatCode> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "session" }
  if (u.emailVerifie) return { ok: true }
  const cle = `code-verif:${u.id}`
  if (estBloque(cle, 3, 60) || estBloque(cle, 8, 3600)) return { erreur: "tropDeTentatives" }
  noterEssai(cle)
  try {
    await auth.api.sendVerificationOTP({ body: { email: u.email, type: "email-verification" } })
  } catch {
    return { erreur: "envoi" }
  }
  return { ok: true }
}

export async function verifierEmail(d: FormData): Promise<ResultatCode> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "session" }
  const langue = langueDe(d)
  const cible = lien(langue, suiteSure(d.get("suite")) ?? CHEMIN_ESPACE[u.espace])
  if (u.emailVerifie) return { ok: true, cible }
  const cle = `verif-email:${u.id}`
  if (estBloque(cle, 10, 900)) return { erreur: "tropDeTentatives" }
  const otp = code(d)
  if (otp.length !== 6) return { erreur: "code" }
  try {
    await auth.api.verifyEmailOTP({ body: { email: u.email, otp }, headers: await entetes() })
  } catch (e) {
    noterEssai(cle)
    return { erreur: tropDeTentatives(e) ? "tropDeTentatives" : "code" }
  }
  effacer(cle)
  return { ok: true, cible }
}

const tropDeTentatives = (e: unknown) => /TOO_MANY|429/i.test(String((e as { status?: unknown; body?: { code?: string } })?.body?.code ?? (e as { status?: unknown })?.status ?? e))

/* ------------------------------------------------- Mot de passe oublié */

/** Toujours la même réponse, que l'adresse ait un compte ou non. */
export async function demanderCodeMotDePasse(d: FormData): Promise<ResultatCode> {
  const email = String(d.get("email") ?? "").trim().toLowerCase().slice(0, 254)
  if (!emailValide(email)) return { erreur: "email" }
  const adresseIp = await ip()
  if (estBloque(`oubli-ip:${adresseIp}`, 10, 3600) || estBloque(`oubli:${email}`, 3, 600)) return { erreur: "tropDeTentatives" }
  if (!(await verifierAntiRobot(d.get("antiRobot")))) return { erreur: "robot" }
  noterEssai(`oubli-ip:${adresseIp}`)
  noterEssai(`oubli:${email}`)
  try {
    await auth.api.requestPasswordResetEmailOTP({ body: { email } })
  } catch {
    // Réponse identique : rien ne dit si l'adresse existe.
  }
  return { ok: true }
}

export async function changerMotDePasseAvecCode(d: FormData): Promise<ResultatCode> {
  const langue = langueDe(d)
  const email = String(d.get("email") ?? "").trim().toLowerCase().slice(0, 254)
  const otp = code(d)
  const motDePasse = String(d.get("motDePasse") ?? "")
  if (!emailValide(email) || otp.length !== 6) return { erreur: "code" }
  if (!motDePasseValide(motDePasse)) return { erreur: "regles" }
  if (motDePasse !== String(d.get("confirmation") ?? "")) return { erreur: "confirmation" }
  const cle = `reinit:${email}`
  if (estBloque(cle, 8, 900)) return { erreur: "tropDeTentatives" }
  try {
    await auth.api.resetPasswordEmailOTP({ body: { email, otp, password: motDePasse } })
  } catch (e) {
    noterEssai(cle)
    return { erreur: tropDeTentatives(e) ? "tropDeTentatives" : "code" }
  }
  effacer(cle)
  // Le code reçu par e-mail prouve aussi que l'adresse appartient à la personne.
  await prisma.user.updateMany({ where: { email, emailVerified: false }, data: { emailVerified: true } })
  return { ok: true, cible: lien(langue, "/connexion?motDePasse=change") }
}

/* ------------------------------------------------- Changer d'adresse */

export async function demanderChangementEmail(d: FormData): Promise<ResultatCode> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "session" }
  const nouvelle = String(d.get("email") ?? "").trim().toLowerCase().slice(0, 254)
  if (!emailValide(nouvelle)) return { erreur: "email" }
  if (nouvelle === u.email.toLowerCase()) return { erreur: "memeEmail" }
  const cle = `changement-email:${u.id}`
  if (estBloque(cle, 3, 600)) return { erreur: "tropDeTentatives" }
  noterEssai(cle)
  try {
    await auth.api.requestEmailChangeEmailOTP({ body: { newEmail: nouvelle }, headers: await entetes() })
  } catch (e) {
    return { erreur: /session|fresh/i.test(String((e as { body?: { message?: string } })?.body?.message ?? e)) ? "session" : "serveur" }
  }
  return { ok: true }
}

export async function confirmerChangementEmail(d: FormData): Promise<ResultatCode> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "session" }
  const nouvelle = String(d.get("email") ?? "").trim().toLowerCase().slice(0, 254)
  const otp = code(d)
  if (!emailValide(nouvelle) || otp.length !== 6) return { erreur: "code" }
  const cle = `confirmer-email:${u.id}`
  if (estBloque(cle, 8, 900)) return { erreur: "tropDeTentatives" }
  try {
    await auth.api.changeEmailEmailOTP({ body: { newEmail: nouvelle, otp }, headers: await entetes() })
  } catch (e) {
    noterEssai(cle)
    const message = String((e as { body?: { message?: string } })?.body?.message ?? e)
    if (/already in use/i.test(message)) return { erreur: "emailPris" }
    return { erreur: tropDeTentatives(e) ? "tropDeTentatives" : "code" }
  }
  effacer(cle)
  revalidatePath("/[lang]", "layout")
  return { ok: true }
}

/* ------------------------------------------------- Réglages */

export async function reglerEmailsNotifications(actif: boolean): Promise<ResultatCode> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "session" }
  await prisma.user.update({ where: { id: u.id }, data: { emailsNotifications: actif } })
  revalidatePath("/[lang]/compte", "page")
  return { ok: true }
}

/** Accord pour les alertes par SMS ou WhatsApp (canal éteint tant que MOSTYLE_CANAL_TELEPHONE n'est pas réglé). */
export async function reglerAlertesTelephone(actif: boolean): Promise<ResultatCode> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "session" }
  await prisma.user.update({ where: { id: u.id }, data: { alertesTelephone: actif } })
  revalidatePath("/[lang]/compte", "page")
  return { ok: true }
}
