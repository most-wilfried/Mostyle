"use server"

import { headers } from "next/headers"

import { DEPLACEMENTS, estService } from "@/data/services"
import { estLangue, lien, type Langue } from "@/i18n/config"
import { dictionnaire } from "@/i18n/serveur"
import { auth } from "@/lib/auth"
import { effacer, estBloque, noterEssai } from "@/lib/limiteur"
import { motDePasseValide } from "@/lib/mot-de-passe"
import { prisma } from "@/lib/prisma"
import { CHEMIN_ESPACE, suiteSure } from "@/lib/session"
import { CLIENTELES, emailValide, GENRES, normaliserTelephone } from "@/lib/validation"

/* Après une connexion, une inscription ou une déconnexion, le navigateur recharge
   complètement la page cible : l'en-tête et toutes les pages relisent la nouvelle session. */
export type ResultatAction = { erreur: string; cible?: undefined } | { cible: string; erreur?: undefined }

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

  let userId: string
  try {
    const r = await auth.api.signInEmail({ body: { email, password: motDePasse }, headers: await headers() })
    userId = r.user.id
  } catch {
    noterEssai(cleIp)
    noterEssai(cleCompte)
    return { erreur: e.identifiants } // même message, que l'adresse existe ou non
  }
  effacer(cleCompte)
  const [utilisateur, pro] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { role: true } }),
    prisma.professionnel.findUnique({ where: { userId }, select: { id: true } }),
  ])
  const espace = utilisateur?.role === "administrateur" ? "admin" : pro ? "pro" : "client"
  return { cible: lien(langue, suiteSure(d.get("suite")) ?? CHEMIN_ESPACE[espace]) }
}

export async function sInscrire(d: FormData): Promise<ResultatAction> {
  const langue = langueDe(d)
  const e = dictionnaire(langue).formulaires.erreurs
  const cleIp = await cleClient("inscription")
  if (estBloque(cleIp, 5, 60)) return { erreur: e.tropDeTentatives }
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

  let pro: { nomSalon: string | null; services: string[]; deplacement: string; clientele: string; ville: string; quartier: string } | null = null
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
      await prisma.professionnel.create({ data: { userId, ...pro } }) // état « à vérifier »
    } catch {
      await prisma.user.delete({ where: { id: userId } }).catch(() => {})
      return { erreur: e.serveur }
    }
  }
  return { cible: lien(langue, CHEMIN_ESPACE[pro ? "pro" : "client"]) }
}

export async function seDeconnecter(langue: string): Promise<ResultatAction> {
  await auth.api.signOut({ headers: await headers() })
  return { cible: lien(estLangue(langue) ? langue : "fr", "/") }
}
