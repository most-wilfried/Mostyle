import { readFile } from "node:fs/promises"
import path from "node:path"

import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

/*
 * Sert les photos envoyées par les utilisateurs, rangées hors du dossier public
 * (stockage/, ignoré par Git) : réalisations (realisations/<id>/<vue>.jpg) et photos
 * de profil (profils/<id>.jpg) et photos de la messagerie (messages/<conversation>/<id>.jpg),
 * ces dernières seulement pour les deux participants de la conversation, et photos d'essai
 * (essais/<compte>/<id>.webp), seulement pour leur propriétaire.
 * Seuls des JPEG et des WebP (essais) sont servis, et aucun chemin ne peut sortir de ces dossiers.
 */
const STOCKAGE = path.join(process.cwd(), "stockage")
const SEGMENT = /^[a-z0-9-]+(\.jpg|\.webp)?$/i

export async function GET(_: Request, { params }: { params: Promise<{ chemin: string[] }> }) {
  const { chemin } = await params
  const valide =
    chemin.every((p) => SEGMENT.test(p)) &&
    ((chemin.at(-1)!.endsWith(".jpg") &&
      ((chemin[0] === "realisations" && chemin.length === 3) || (chemin[0] === "profils" && chemin.length === 2) || (chemin[0] === "messages" && chemin.length === 3))) ||
      (chemin.at(-1)!.endsWith(".webp") && chemin[0] === "essais" && chemin.length === 3))
  if (!valide) return new Response(null, { status: 404 })
  const prive = chemin[0] === "messages" || chemin[0] === "essais"
  if (chemin[0] === "essais") {
    const u = await utilisateurCourant()
    if (!u || u.id !== chemin[1]) return new Response(null, { status: 404 })
  } else if (prive) {
    const u = await utilisateurCourant()
    const conv = u ? await prisma.conversation.findUnique({ where: { id: chemin[1] }, select: { clientId: true, professionnelId: true } }) : null
    if (!u || !conv || (conv.clientId !== u.id && conv.professionnelId !== u.id)) return new Response(null, { status: 404 })
  }
  const RACINE = path.join(STOCKAGE, chemin[0])
  const fichier = path.join(RACINE, ...chemin.slice(1))
  if (!fichier.startsWith(RACINE + path.sep)) return new Response(null, { status: 404 })
  try {
    const contenu = await readFile(fichier)
    return new Response(contenu, {
      headers: { "Content-Type": chemin[0] === "essais" ? "image/webp" : "image/jpeg", "Cache-Control": chemin[0] === "essais" ? "private, no-store" : prive ? "private, max-age=3600" : chemin[0] === "profils" ? "public, max-age=300" : "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
