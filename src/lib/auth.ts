import "server-only"

import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"

import { LONGUEUR_MAX } from "@/lib/mot-de-passe"
import { prisma } from "@/lib/prisma"

/*
 * Comptes : Better Auth gère les mots de passe (chiffrés avec scrypt) et les sessions.
 * Les règles de robustesse de Mostyle (src/lib/mot-de-passe.ts) sont vérifiées avant,
 * dans l'action d'inscription. Le rôle ne peut jamais venir d'un formulaire (input: false).
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: LONGUEUR_MAX,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      prenom: { type: "string", required: true },
      nom: { type: "string", required: true },
      telephone: { type: "string", required: false },
      genre: { type: "string", required: false },
      ville: { type: "string", required: false },
      role: { type: "string", required: false, defaultValue: "utilisateur", input: false },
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
    },
  },
  plugins: [nextCookies()], // toujours en dernier
})

export type SessionMostyle = typeof auth.$Infer.Session
