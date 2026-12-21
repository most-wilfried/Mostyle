import { readFile } from "node:fs/promises"

import { prisma } from "@/lib/prisma"
import { adminVerifie, utilisateurCourant } from "@/lib/session"
import { fichierAttestation } from "@/lib/verification"

/* Attestation PDF archivée : téléchargeable par son ou sa titulaire et par l'équipe. Sa validité se vérifie publiquement sur /attestation/<numéro>. */
export async function GET(_: Request, { params }: { params: Promise<{ fichier: string }> }) {
  const { fichier } = await params
  const numero = fichier.replace(/\.pdf$/, "")
  if (!fichier.endsWith(".pdf") || !/^MOS-\d{4}-[A-Z0-9]{6}$/.test(numero)) return new Response(null, { status: 404 })
  const dossier = await prisma.dossierVerification.findUnique({ where: { attestationNumero: numero }, select: { professionnelId: true } })
  if (!dossier) return new Response(null, { status: 404 })
  const u = await utilisateurCourant()
  const autorise = u && (u.professionnel?.id === dossier.professionnelId || (await adminVerifie()))
  if (!autorise) return new Response(null, { status: 404 })
  try {
    return new Response(await readFile(fichierAttestation(numero)), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="attestation-mostyle-${numero}.pdf"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
