"use server"

import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

import { auth } from "@/lib/auth"
import { effacer, estBloque, noterEssai } from "@/lib/limiteur"
import { motDePasseValide } from "@/lib/mot-de-passe"
import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"
import { GENRES, normaliserTelephone } from "@/lib/validation"

/*
 * Compte de la personne connectée. Modifiables : prénom, nom, téléphone, genre, ville,
 * mot de passe. L'adresse e-mail se change avec un code (src/app/actions/codes-email.ts) ; le rôle, jamais ici.
 */

export type ResultatCompte = { ok?: boolean; erreur?: "acces" | "formulaire" | "telephone" | "motDePasseActuel" | "regles" | "confirmation" | "tropDeTentatives" }

export async function modifierInformations(d: FormData): Promise<ResultatCompte> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  const prenom = String(d.get("prenom") ?? "").trim().slice(0, 60)
  const nom = String(d.get("nom") ?? "").trim().slice(0, 60)
  const telephone = normaliserTelephone(String(d.get("telephone") ?? ""))
  const genreBrut = String(d.get("genre") ?? "")
  const genre = (GENRES as readonly string[]).includes(genreBrut) ? genreBrut : null
  const ville = String(d.get("ville") ?? "").trim().slice(0, 60) || null
  if (prenom.length < 1 || nom.length < 2) return { erreur: "formulaire" }
  if (!telephone) return { erreur: "telephone" }
  try {
    await prisma.user.update({ where: { id: u.id }, data: { prenom, nom, name: `${prenom} ${nom}`, telephone, genre, ville } })
  } catch {
    return { erreur: "telephone" } // numéro déjà utilisé par un autre compte : message neutre
  }
  revalidatePath("/[lang]", "layout")
  return { ok: true }
}

export async function changerMotDePasse(d: FormData): Promise<ResultatCompte> {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  const cle = `mot-de-passe:${u.id}`
  if (estBloque(cle, 5, 900)) return { erreur: "tropDeTentatives" }
  const actuel = String(d.get("actuel") ?? "")
  const nouveau = String(d.get("nouveau") ?? "")
  if (!motDePasseValide(nouveau)) return { erreur: "regles" }
  if (nouveau !== String(d.get("confirmation") ?? "")) return { erreur: "confirmation" }
  try {
    await auth.api.changePassword({
      body: { currentPassword: actuel, newPassword: nouveau, revokeOtherSessions: !!d.get("autresAppareils") },
      headers: await headers(),
    })
  } catch {
    noterEssai(cle)
    return { erreur: "motDePasseActuel" }
  }
  effacer(cle)
  return { ok: true }
}
