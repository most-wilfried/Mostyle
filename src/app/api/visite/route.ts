import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { estBloque, noterEssai } from "@/lib/limiteur"
import { prisma } from "@/lib/prisma"
import { appareil, cheminPropre, empreinteDuJour, estRobot, sourceExterne } from "@/lib/visites"

/** Reçoit une page vue envoyée par le navigateur (navigator.sendBeacon). Répond toujours 204. */
export async function POST(requete: Request) {
  const rien = new Response(null, { status: 204 })
  try {
    const h = await headers()
    const ua = h.get("user-agent") ?? ""
    if (estRobot(ua)) return rien
    const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim()
    const cle = `visite:${ip}`
    if (estBloque(cle, 120, 60)) return rien
    noterEssai(cle)
    const corps = (await requete.json().catch(() => null)) as { chemin?: unknown; referent?: unknown } | null
    const page = cheminPropre(String(corps?.chemin ?? ""))
    if (!page) return rien
    const session = await auth.api.getSession({ headers: h }).catch(() => null)
    if (session?.user.role === "administrateur") return rien
    await prisma.visite.create({
      data: {
        chemin: page.chemin,
        langue: page.langue,
        visiteur: empreinteDuJour(ip, ua),
        appareil: appareil(ua),
        source: sourceExterne(typeof corps?.referent === "string" ? corps.referent : null, h.get("host")),
        connecte: !!session,
      },
    })
  } catch {
    // La mesure d'audience ne doit jamais gêner la navigation.
  }
  return rien
}
