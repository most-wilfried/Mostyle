import { actualiserPaiement, secretWebhookValide } from "@/lib/paiements"
import { prisma } from "@/lib/prisma"

/*
 * Webhook Fapshi : appelé quand un paiement devient SUCCESSFUL, FAILED ou EXPIRED.
 * 1. Le secret (en-tête x-wh-secret) doit correspondre à FAPSHI_WEBHOOK_SECRET.
 * 2. On ne croit pas le contenu reçu : l'état est redemandé à Fapshi (actualiserPaiement).
 * Fapshi ne renvoie pas un webhook manqué : la page de retour fait la même vérification.
 */
export async function POST(requete: Request) {
  if (!secretWebhookValide(requete.headers.get("x-wh-secret"))) return new Response(null, { status: 401 })
  const corps = (await requete.json().catch(() => null)) as { transId?: unknown } | null
  const transId = typeof corps?.transId === "string" ? corps.transId.slice(0, 100) : null
  if (!transId) return new Response(null, { status: 400 })
  const p = await prisma.paiement.findUnique({ where: { reference: transId }, select: { id: true } })
  if (!p) return new Response(null, { status: 404 })
  try {
    await actualiserPaiement(p.id)
  } catch (e) {
    console.error("Webhook Fapshi :", e instanceof Error ? e.message : e)
    return new Response(null, { status: 502 })
  }
  return new Response(null, { status: 200 })
}
