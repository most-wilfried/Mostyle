import "server-only"

import { cookies, headers } from "next/headers"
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
  // Cookies relus avec cookies() : après une action qui remplace la session (code à deux facteurs),
  // ils contiennent déjà la nouvelle, alors que headers() garde ceux de la requête de départ.
  const entetes = new Headers(await headers())
  entetes.set("cookie", (await cookies()).toString())
  const session = await auth.api.getSession({ headers: entetes })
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
    deuxFacteurs: !!u.twoFactorEnabled,
    /** Adresse e-mail confirmée par un code. Sinon, les espaces renvoient vers /verifier-email. */
    emailVerifie: u.emailVerified,
    session: { id: session.session.id, majLe: session.session.updatedAt },
  }
}

/** Session administrateur fermée après 2 heures sans activité dans l'administration. */
export const INACTIVITE_ADMIN_MS = 2 * 60 * 60 * 1000
const RAFRAICHIR_MS = 5 * 60 * 1000

/**
 * Contrôles propres aux administrateurs, à chaque page et à chaque action :
 * session encore active (sinon elle est supprimée), et activité notée toutes les 5 minutes au plus.
 * Renvoie "expiree" si la session a dépassé le temps d'inactivité.
 */
async function sessionAdminActive(u: Utilisateur): Promise<boolean> {
  const age = Date.now() - new Date(u.session.majLe).getTime()
  if (age > INACTIVITE_ADMIN_MS) {
    await prisma.session.delete({ where: { id: u.session.id } }).catch(() => {})
    return false
  }
  if (age > RAFRAICHIR_MS) await prisma.session.update({ where: { id: u.session.id }, data: { updatedAt: new Date() } }).catch(() => {})
  return true
}

/**
 * Administrateur prêt à agir : rôle relu en base, code à deux facteurs activé, session active.
 * À appeler au début de chaque action d'administration. Null sinon.
 */
export async function adminVerifie() {
  const u = await utilisateurCourant()
  if (!u || u.role !== "administrateur" || !u.deuxFacteurs) return null
  return (await sessionAdminActive(u)) ? u : null
}

/** Note une action de l'équipe dans le journal (qui, quoi, quand). Jamais de mot de passe ni de contenu privé. */
export async function journaliser(auteur: { id: string; prenom: string; nom: string }, action: string, cible?: { id?: string | null; nom?: string | null }, detail?: string) {
  await prisma.journalAdmin
    .create({ data: { auteurId: auteur.id, auteurNom: `${auteur.prenom} ${auteur.nom}`, action, cibleId: cible?.id ?? null, cibleNom: cible?.nom ?? null, detail: detail?.slice(0, 300) ?? null } })
    .catch(() => {})
}

export type Utilisateur = NonNullable<Awaited<ReturnType<typeof utilisateurCourant>>>

/**
 * Protège une page : redirige vers la connexion si personne n'est connecté,
 * ou vers son propre espace si la page est réservée à un autre rôle.
 */
export async function exigerUtilisateur(langue: Langue, chemin: string, espaces?: Espace[]): Promise<Utilisateur> {
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, `/connexion?suite=${encodeURIComponent(chemin)}`))
  if (!u.emailVerifie) redirect(lien(langue, `${CHEMIN_VERIFIER_EMAIL}?suite=${encodeURIComponent(chemin)}`))
  // Compte créé avec Google : le téléphone et l'accord des conditions manquent encore.
  if (!u.telephone && u.espace !== "admin") redirect(lien(langue, `${CHEMIN_COMPLETER_PROFIL}?suite=${encodeURIComponent(chemin)}`))
  if (espaces && !espaces.includes(u.espace)) redirect(lien(langue, CHEMIN_ESPACE[u.espace]))
  if (u.espace === "admin" && espaces?.includes("admin")) {
    if (!(await sessionAdminActive(u))) redirect(lien(langue, `/connexion?expiree=1&suite=${encodeURIComponent(chemin)}`))
    // Sans code à deux facteurs, seule la page Sécurité est ouverte (pour l'activer).
    if (!u.deuxFacteurs && chemin !== CHEMIN_SECURITE_ADMIN) redirect(lien(langue, CHEMIN_SECURITE_ADMIN))
  }
  return u
}

export const CHEMIN_SECURITE_ADMIN = "/admin/securite"
export const CHEMIN_VERIFIER_EMAIL = "/verifier-email"
export const CHEMIN_COMPLETER_PROFIL = "/completer-profil"

/** Chemin de retour sûr : seulement une adresse interne au site. */
export function suiteSure(suite: unknown) {
  return typeof suite === "string" && suite.startsWith("/") && !suite.startsWith("//") && !suite.includes("\\") ? suite : null
}
