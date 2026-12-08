import "server-only"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { lien, type Langue } from "@/i18n/config"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export type Espace = "client" | "pro" | "admin"

export const CHEMIN_ESPACE: Record<Espace, string> = {
  client: "/espace-client",
  pro: "/espace-pro",
  admin: "/admin",
}

/** Session lue côté serveur (cookie httpOnly vérifié en base). Null si personne n'est connecté. */
export async function utilisateurCourant() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null
  const professionnel = await prisma.professionnel.findUnique({ where: { userId: session.user.id } })
  const u = session.user
  const espace: Espace = u.role === "administrateur" ? "admin" : professionnel ? "pro" : "client"
  return {
    id: u.id,
    prenom: u.prenom,
    nom: u.nom,
    email: u.email,
    telephone: u.telephone ?? null,
    genre: u.genre ?? null,
    ville: u.ville ?? null,
    role: u.role ?? "utilisateur",
    espace,
    professionnel,
  }
}

export type Utilisateur = NonNullable<Awaited<ReturnType<typeof utilisateurCourant>>>

/**
 * Protège une page : redirige vers la connexion si personne n'est connecté,
 * ou vers son propre espace si la page est réservée à un autre rôle.
 */
export async function exigerUtilisateur(langue: Langue, chemin: string, espaces?: Espace[]): Promise<Utilisateur> {
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, `/connexion?suite=${encodeURIComponent(chemin)}`))
  if (espaces && !espaces.includes(u.espace)) redirect(lien(langue, CHEMIN_ESPACE[u.espace]))
  return u
}

/** Chemin de retour sûr : seulement une adresse interne au site. */
export function suiteSure(suite: unknown) {
  return typeof suite === "string" && suite.startsWith("/") && !suite.startsWith("//") && !suite.includes("\\") ? suite : null
}
