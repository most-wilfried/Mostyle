"use server"

import { headers } from "next/headers"

import { positionApprochee } from "@/data/quartiers"
import { DEPLACEMENTS, estService, specialitesValides } from "@/data/services"
import { estLangue, lien, type Langue } from "@/i18n/config"
import { dictionnaire } from "@/i18n/serveur"
import { verifierAntiRobot } from "@/lib/anti-robot"
import { auth, googleActif } from "@/lib/auth"
import { effacer, estBloque, noterEssai } from "@/lib/limiteur"
import { motDePasseValide } from "@/lib/mot-de-passe"
import { prisma } from "@/lib/prisma"
import { enregistrerPosition } from "@/lib/proximite"
import { CHEMIN_ESPACE, CHEMIN_VERIFIER_EMAIL, journaliser, suiteSure, utilisateurCourant } from "@/lib/session"
import { CLIENTELES, emailValide, GENRES, normaliserTelephone } from "@/lib/validation"

/* Après une connexion, une inscription ou une déconnexion, le navigateur recharge
   complètement la page cible : l'en-tête et toutes les pages relisent la nouvelle session. */
export type ResultatAction =
  | { erreur: string; cible?: undefined; deuxFacteurs?: undefined }
  | { cible: string; erreur?: undefined; deuxFacteurs?: undefined }
  /** Mot de passe correct, mais le compte demande aussi le code à 6 chiffres. */
  | { deuxFacteurs: true; erreur?: undefined; cible?: undefined }

const texte = (d: FormData, cle: string, max = 120) => String(d.get(cle) ?? "").trim().slice(0, max)
const langueDe = (d: FormData): Langue => {
  const l = String(d.get("langue") ?? "")
  return estLangue(l) ? l : "fr"
}
async function cleClient(prefixe: string) {
  const h = await headers()
  return `${prefixe}:${(h.get("x-forwarded-for") ?? "local").split(",")[0].trim()}`
}

export async function seConnecter(d: FormData): Promise<ResultatAction> {
  const langue = langueDe(d)
  const e = dictionnaire(langue).formulaires.erreurs
  const email = texte(d, "email", 254).toLowerCase()
  const motDePasse = String(d.get("motDePasse") ?? "").slice(0, 200)
  if (!emailValide(email) || !motDePasse) return { erreur: e.identifiants }
  // Seuls les échecs comptent : 10 par minute et par adresse IP, 5 par quart d'heure et par compte.
  const cleIp = await cleClient("connexion")
  const cleCompte = `connexion:${email}`
  if (estBloque(cleIp, 10, 60) || estBloque(cleCompte, 5, 900)) return { erreur: e.tropDeTentatives }
  if (!(await verifierAntiRobot(d.get("antiRobot")))) return { erreur: e.robot }

  let userId: string
  try {
    const r = await auth.api.signInEmail({ body: { email, password: motDePasse }, headers: await headers() })
    if ("twoFactorRedirect" in r && r.twoFactorRedirect) {
      effacer(cleCompte)
      return { deuxFacteurs: true }
    }
    userId = r.user.id
  } catch {
    noterEssai(cleIp)
    noterEssai(cleCompte)
    return { erreur: e.identifiants } // même message, que l'adresse existe ou non
  }
  effacer(cleCompte)
  await prisma.user.update({ where: { id: userId }, data: { langue } }).catch(() => {})
  return { cible: await cibleApresConnexion(userId, langue, d) }
}

async function cibleApresConnexion(userId: string, langue: Langue, d: FormData) {
  const [utilisateur, pro] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { role: true } }),
    prisma.professionnel.findUnique({ where: { userId }, select: { id: true } }),
  ])
  const espace = utilisateur?.role === "administrateur" ? "admin" : pro ? "pro" : "client"
  return lien(langue, suiteSure(d.get("suite")) ?? CHEMIN_ESPACE[espace])
}

/**
 * Deuxième étape de la connexion : le code à 6 chiffres de l'application d'authentification,
 * ou un code de secours (utilisable une seule fois). Le jeton de la première étape vit 10 minutes.
 */
export async function verifierCodeConnexion(d: FormData): Promise<ResultatAction> {
  const langue = langueDe(d)
  const e = dictionnaire(langue).formulaires.erreurs
  const secours = d.get("secours") === "1"
  const brut = texte(d, "code", 20).replace(/[\s-]/g, "")
  // Codes de secours au format « abcde-FGHIJ » (majuscules et minuscules comptent) : le tiret est remis à sa place.
  const code = secours && brut.length === 10 ? `${brut.slice(0, 5)}-${brut.slice(5)}` : brut
  const cleIp = await cleClient("deux-facteurs")
  if (estBloque(cleIp, 10, 900)) return { erreur: e.tropDeTentatives }
  if (secours ? !/^[A-Za-z0-9]{5}-[A-Za-z0-9]{5}$/.test(code) : !/^\d{6}$/.test(code)) {
    noterEssai(cleIp)
    return { erreur: e.codeDeuxFacteurs }
  }
  let userId: string
  try {
    const h = await headers()
    const r = secours
      ? await auth.api.verifyBackupCode({ body: { code, trustDevice: false }, headers: h })
      : await auth.api.verifyTOTP({ body: { code, trustDevice: false }, headers: h })
    userId = r.user.id
  } catch {
    noterEssai(cleIp)
    return { erreur: e.codeDeuxFacteurs }
  }
  effacer(cleIp)
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, prenom: true, nom: true, role: true } })
  if (u?.role === "administrateur") await journaliser(u, "connexion", undefined, secours ? "code de secours" : "code de l'application")
  return { cible: await cibleApresConnexion(userId, langue, d) }
}

export async function sInscrire(d: FormData): Promise<ResultatAction> {
  const langue = langueDe(d)
  const e = dictionnaire(langue).formulaires.erreurs
  const cleIp = await cleClient("inscription")
  if (estBloque(cleIp, 5, 60)) return { erreur: e.tropDeTentatives }
  if (!(await verifierAntiRobot(d.get("antiRobot")))) return { erreur: e.robot }
  noterEssai(cleIp)

  const role = d.get("role") === "professionnel" ? "professionnel" : "client"
  const prenom = texte(d, "prenom", 60)
  const nom = texte(d, "nom", 60)
  const email = texte(d, "email", 254).toLowerCase()
  const telephone = normaliserTelephone(texte(d, "telephone", 30))
  const motDePasse = String(d.get("motDePasse") ?? "")
  const genreBrut = String(d.get("genre") ?? "")
  const genre = (GENRES as readonly string[]).includes(genreBrut) ? genreBrut : null

  // Le serveur refait toutes les vérifications : on ne se fie jamais au navigateur.
  if (prenom.length < 1 || nom.length < 2 || !telephone || !emailValide(email) || !d.get("conditions")) return { erreur: e.formulaire }
  if (!motDePasseValide(motDePasse) || motDePasse !== String(d.get("confirmation") ?? "")) return { erreur: e.motDePasseRegles }

  let pro: { nomSalon: string | null; services: string[]; specialites: string[]; deplacement: string; clientele: string; ville: string; quartier: string } | null = null
  if (role === "professionnel") {
    const services = [...new Set(d.getAll("prestations").map(String))].filter(estService)
    const deplacement = String(d.get("deplacement") ?? "")
    const clienteleBrute = String(d.get("clientele") ?? "")
    const villeChoisie = String(d.get("ville") ?? "")
    const ville = villeChoisie === "douala" ? "Douala" : villeChoisie === "yaounde" ? "Yaoundé" : texte(d, "autreVille", 60)
    const quartier = texte(d, "quartier", 80)
    if (!services.length || !(DEPLACEMENTS as string[]).includes(deplacement) || ville.length < 2 || quartier.length < 2) return { erreur: e.formulaire }
    pro = {
      nomSalon: texte(d, "nomSalon", 80) || null,
      services,
      specialites: specialitesValides(d.getAll("specialites").map(String), services),
      deplacement,
      clientele: (CLIENTELES as readonly string[]).includes(clienteleBrute) ? clienteleBrute : "tous",
      ville,
      quartier,
    }
  }

  let userId: string
  try {
    const r = await auth.api.signUpEmail({
      body: { name: `${prenom} ${nom}`, email, password: motDePasse, prenom, nom, telephone, genre: genre ?? undefined, ville: pro?.ville },
      headers: await headers(),
    })
    userId = r.user.id
  } catch {
    // Adresse ou téléphone déjà utilisés : message neutre, sans dire lequel existe.
    return { erreur: e.inscriptionImpossible }
  }
  if (pro) {
    try {
      const cree = await prisma.professionnel.create({ data: { userId, ...pro } }) // état « à vérifier »
      // Placé au centre de son quartier ; le GPS se règle ensuite dans le profil.
      await enregistrerPosition(cree.id, positionApprochee(pro.ville, pro.quartier), false)
    } catch {
      await prisma.user.delete({ where: { id: userId } }).catch(() => {})
      return { erreur: e.serveur }
    }
  }
  await prisma.user.update({ where: { id: userId }, data: { langue } }).catch(() => {})
  // Code à 6 chiffres envoyé tout de suite : l'espace s'ouvre une fois l'adresse confirmée.
  let envoye = true
  try {
    await auth.api.sendVerificationOTP({ body: { email, type: "email-verification" } })
  } catch {
    envoye = false
  }
  const suite = encodeURIComponent(CHEMIN_ESPACE[pro ? "pro" : "client"])
  return { cible: lien(langue, `${CHEMIN_VERIFIER_EMAIL}?suite=${suite}${envoye ? "&envoye=1" : ""}`) }
}

export async function seDeconnecter(langue: string): Promise<ResultatAction> {
  await auth.api.signOut({ headers: await headers() })
  return { cible: lien(estLangue(langue) ? langue : "fr", "/") }
}

/* ------------------------------------------------------- Connexion avec Google */

/** Prépare la connexion avec Google et renvoie l'adresse de la page Google. */
export async function connexionGoogle(langue: string, suite?: string | null): Promise<{ url?: string; erreur?: "indisponible" | "serveur" }> {
  if (!googleActif()) return { erreur: "indisponible" }
  const l: Langue = estLangue(langue) ? langue : "fr"
  const retour = lien(l, `/apres-connexion${suiteSure(suite) ? `?suite=${encodeURIComponent(suite as string)}` : ""}`)
  try {
    const r = await auth.api.signInSocial({
      body: { provider: "google", callbackURL: retour, newUserCallbackURL: retour, errorCallbackURL: lien(l, "/connexion?erreur=google"), disableRedirect: true },
      headers: await headers(),
    })
    return r.url ? { url: r.url } : { erreur: "serveur" }
  } catch {
    return { erreur: "serveur" }
  }
}

/** Après Google : téléphone (obligatoire), prénom, nom et accord des conditions. */
export async function completerProfil(d: FormData): Promise<ResultatAction> {
  const langue = langueDe(d)
  const e = dictionnaire(langue).formulaires.erreurs
  const u = await utilisateurCourant()
  if (!u) return { erreur: e.formulaire }
  const prenom = texte(d, "prenom", 60)
  const nom = texte(d, "nom", 60)
  const telephone = normaliserTelephone(texte(d, "telephone", 30))
  const genreBrut = String(d.get("genre") ?? "")
  const genre = (GENRES as readonly string[]).includes(genreBrut) ? genreBrut : null
  if (prenom.length < 1 || nom.length < 2 || !d.get("conditions")) return { erreur: e.formulaire }
  if (!telephone) return { erreur: e.telephone }
  try {
    await prisma.user.update({ where: { id: u.id }, data: { prenom, nom, name: `${prenom} ${nom}`, telephone, genre, langue } })
  } catch {
    return { erreur: e.inscriptionImpossible } // numéro déjà utilisé : message neutre
  }
  return { cible: lien(langue, suiteSure(d.get("suite")) ?? CHEMIN_ESPACE[u.espace]) }
}
