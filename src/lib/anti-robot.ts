import "server-only"

import { headers } from "next/headers"

/*
 * « Je ne suis pas un robot » : Cloudflare Turnstile (gratuit, sans suivi publicitaire).
 * Le navigateur reçoit un jeton de Cloudflare ; le serveur le fait vérifier ici avant
 * l'inscription, la connexion et l'envoi d'un code « mot de passe oublié ».
 * Sans TURNSTILE_SECRET_KEY, la vérification est passée (développement).
 */

export const antiRobotActif = () => !!process.env.TURNSTILE_SECRET_KEY && !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

/** Vrai si le jeton est valable (ou si Turnstile n'est pas configuré). */
export async function verifierAntiRobot(jeton: FormDataEntryValue | null): Promise<boolean> {
  if (!antiRobotActif()) return true
  if (typeof jeton !== "string" || !jeton || jeton.length > 2048) return false
  const ip = ((await headers()).get("cf-connecting-ip") ?? (await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim()
  const corps = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY as string, response: jeton })
  if (ip) corps.set("remoteip", ip)
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: corps, signal: AbortSignal.timeout(8000) })
    const donnees = (await r.json()) as { success?: boolean }
    return donnees.success === true
  } catch {
    return false // Cloudflare injoignable : on refuse, la personne peut réessayer
  }
}
