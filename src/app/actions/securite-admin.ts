"use server"

import { headers } from "next/headers"
import QRCode from "qrcode"

import { auth } from "@/lib/auth"
import { effacer, estBloque, noterEssai } from "@/lib/limiteur"
import { prisma } from "@/lib/prisma"
import { adminVerifie, journaliser, utilisateurCourant } from "@/lib/session"

/*
 * Code à deux facteurs des administrateurs (application d'authentification, norme TOTP, gratuite).
 * Activation en deux temps : mot de passe → QR code et codes de secours → premier code pour confirmer.
 * Il n'y a pas d'action pour le désactiver : il est obligatoire pour l'administration.
 */

type Erreur = "acces" | "motDePasse" | "code" | "tropDeTentatives" | "deja"

/** Administrateur connecté (rôle relu en base), même sans code encore activé. */
async function administrateur() {
  const u = await utilisateurCourant()
  return u?.role === "administrateur" ? u : null
}

export async function preparerDeuxFacteurs(motDePasse: string): Promise<{ erreur?: Erreur; qr?: string; secret?: string; codes?: string[] }> {
  const u = await administrateur()
  if (!u) return { erreur: "acces" }
  if (u.deuxFacteurs) return { erreur: "deja" }
  const cle = `2fa-preparer:${u.id}`
  if (estBloque(cle, 5, 900)) return { erreur: "tropDeTentatives" }
  try {
    const r = await auth.api.enableTwoFactor({ body: { password: String(motDePasse).slice(0, 200), issuer: "Mostyle" }, headers: await headers() })
    if (!("totpURI" in r) || !r.totpURI) return { erreur: "acces" }
    effacer(cle)
    const qr = await QRCode.toString(r.totpURI, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#ffffff" } })
    const secret = new URL(r.totpURI).searchParams.get("secret") ?? ""
    return { qr, secret: secret.replace(/(.{4})/g, "$1 ").trim(), codes: r.backupCodes }
  } catch {
    noterEssai(cle)
    return { erreur: "motDePasse" }
  }
}

export async function confirmerDeuxFacteurs(code: string): Promise<{ erreur?: Erreur; ok?: boolean }> {
  const u = await administrateur()
  if (!u) return { erreur: "acces" }
  const cle = `2fa-confirmer:${u.id}`
  if (estBloque(cle, 10, 900)) return { erreur: "tropDeTentatives" }
  const propre = String(code).replace(/\D/g, "")
  if (propre.length !== 6) return { erreur: "code" }
  // Sessions ouvertes avant l'activation (sans code) : à fermer ensuite. La bibliothèque remplace la session
  // en cours par une nouvelle qui recopie sa date de création : on retient donc les identifiants, pas une date.
  const anciennes = (await prisma.session.findMany({ where: { userId: u.id }, select: { id: true } })).map((x) => x.id)
  try {
    await auth.api.verifyTOTP({ body: { code: propre }, headers: await headers() })
  } catch {
    noterEssai(cle)
    return { erreur: "code" }
  }
  effacer(cle)
  await prisma.session.deleteMany({ where: { id: { in: anciennes } } })
  await journaliser(u, "deux_facteurs", { id: u.id, nom: `${u.prenom} ${u.nom}` }, "activé")
  return { ok: true }
}

export async function nouveauxCodesSecours(motDePasse: string): Promise<{ erreur?: Erreur; codes?: string[] }> {
  const u = await adminVerifie()
  if (!u) return { erreur: "acces" }
  const cle = `2fa-codes:${u.id}`
  if (estBloque(cle, 5, 900)) return { erreur: "tropDeTentatives" }
  try {
    const r = await auth.api.generateBackupCodes({ body: { password: String(motDePasse).slice(0, 200) }, headers: await headers() })
    effacer(cle)
    await journaliser(u, "codes_secours", { id: u.id, nom: `${u.prenom} ${u.nom}` }, "nouveaux codes")
    return { codes: r.backupCodes }
  } catch {
    noterEssai(cle)
    return { erreur: "motDePasse" }
  }
}
