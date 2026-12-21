import { readFile } from "node:fs/promises"

import { prisma } from "@/lib/prisma"
import { adminVerifie, utilisateurCourant } from "@/lib/session"
import { estPiece, fichierPiece } from "@/lib/verification"

/*
 * Photos d'un dossier de vérification (pièce d'identité…) : données personnelles.
 * Servies seulement au ou à la pro du dossier et à l'équipe (code à deux facteurs), jamais mises en cache.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string; fichier: string }> }) {
  const { id, fichier } = await params
  const piece = fichier.replace(/\.jpg$/, "")
  if (!fichier.endsWith(".jpg") || !estPiece(piece) || !/^[a-z0-9]+$/i.test(id)) return new Response(null, { status: 404 })
  const dossier = await prisma.dossierVerification.findUnique({ where: { id }, select: { professionnelId: true, pieces: true } })
  if (!dossier || !dossier.pieces.includes(piece)) return new Response(null, { status: 404 })
  const u = await utilisateurCourant()
  const autorise = u && (u.professionnel?.id === dossier.professionnelId || (await adminVerifie()))
  if (!autorise) return new Response(null, { status: 404 })
  try {
    return new Response(await readFile(fichierPiece(id, piece)), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
