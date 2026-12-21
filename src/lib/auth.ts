import "server-only"

import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"
import { emailOTP, twoFactor } from "better-auth/plugins"

import { envoyerCodeCompte } from "@/lib/emails-compte"
import { LONGUEUR_MAX } from "@/lib/mot-de-passe"
import { prisma } from "@/lib/prisma"

/*
 * Comptes : Better Auth gère les mots de passe (chiffrés avec scrypt) et les sessions.
 * Les règles de robustesse de Mostyle (src/lib/mot-de-passe.ts) sont vérifiées avant,
 * dans l'action d'inscription. Le rôle ne peut jamais venir d'un formulaire (input: false).
 */
/** Connexion avec Google : active seulement si les deux clés sont dans .env.local. */
export const googleActif = () => !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET

/** Connexion passée par un service extérieur (Google) plutôt que par le mot de passe. */
const viaServiceExterieur = (path: string | undefined) => !!path && (path.startsWith("/callback/") || path === "/sign-in/social")

async function estAdministrateur(userId: string) {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } })
  return u?.role === "administrateur"
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: googleActif()
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
          prompt: "select_account",
          // Google donne le prénom et le nom ; le téléphone est demandé ensuite (/completer-profil).
          mapProfileToUser: (profil) => ({
            prenom: (profil.given_name || profil.name?.split(" ")[0] || "").slice(0, 60),
            nom: (profil.family_name || profil.name?.split(" ").slice(1).join(" ") || "").slice(0, 60),
          }),
        },
      }
    : {},
  account: {
    // Un compte Mostyle existant se relie à Google si Google confirme que l'adresse est la même.
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },
  databaseHooks: {
    // Les administrateurs se connectent seulement avec le mot de passe et le code à deux facteurs.
    account: {
      create: {
        before: async (compte) => {
          if (compte.providerId !== "credential" && (await estAdministrateur(compte.userId))) return false
        },
      },
    },
    session: {
      create: {
        before: async (session, contexte) => {
          if (viaServiceExterieur(contexte?.path) && (await estAdministrateur(session.userId))) return false
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: LONGUEUR_MAX,
    autoSignIn: true,
    // Après un nouveau mot de passe (code reçu par e-mail), toutes les sessions ouvertes sont fermées.
    revokeSessionsOnPasswordReset: true,
  },
  user: {
    additionalFields: {
      prenom: { type: "string", required: true },
      nom: { type: "string", required: true },
      telephone: { type: "string", required: false },
      genre: { type: "string", required: false },
      ville: { type: "string", required: false },
      role: { type: "string", required: false, defaultValue: "utilisateur", input: false },
      langue: { type: "string", required: false, defaultValue: "fr", input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 jours
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 5 },
      "/two-factor/verify-totp": { window: 60, max: 5 },
      "/two-factor/verify-backup-code": { window: 60, max: 5 },
      "/email-otp/verify-email": { window: 60, max: 5 },
      "/email-otp/reset-password": { window: 60, max: 5 },
      "/email-otp/change-email": { window: 60, max: 5 },
    },
  },
  plugins: [
    // Code à 6 chiffres d'une application d'authentification (Google Authenticator…), gratuit (norme TOTP).
    // Demandé seulement aux comptes qui l'ont activé : obligatoire pour les administrateurs (voir src/lib/session.ts).
    twoFactor({
      issuer: "Mostyle",
      skipVerificationOnEnable: false,
      backupCodeOptions: { amount: 10, length: 10 },
      twoFactorCookieMaxAge: 600,
    }),
    // Codes à 6 chiffres envoyés par e-mail : confirmer l'adresse, changer de mot de passe, changer d'adresse.
    // Gardés chiffrés (empreinte) en base, valables 10 minutes, 5 essais au plus.
    emailOTP({
      otpLength: 6,
      expiresIn: 600,
      allowedAttempts: 5,
      storeOTP: "hashed",
      disableSignUp: true,
      changeEmail: { enabled: true },
      rateLimit: { window: 60, max: 3 },
      async sendVerificationOTP({ email, otp, type }, ctx) {
        const u = ctx?.context.session?.user as { prenom?: string; langue?: string } | undefined
        await envoyerCodeCompte(email, otp, type, u)
      },
    }),
    nextCookies(), // toujours en dernier
  ],
})

export type SessionMostyle = typeof auth.$Infer.Session
