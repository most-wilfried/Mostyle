import { readFile } from "node:fs/promises"
import path from "node:path"

/*
 * Sert les photos envoyées par les utilisateurs, rangées hors du dossier public
 * (stockage/, ignoré par Git). Seuls les fichiers JPEG de stockage/realisations sont servis,
 * et aucun chemin ne peut sortir de ce dossier.
 */
const RACINE = path.join(process.cwd(), "stockage", "realisations")

export async function GET(_: Request, { params }: { params: Promise<{ chemin: string[] }> }) {
  const { chemin } = await params
  if (chemin[0] !== "realisations" || chemin.length !== 3 || !chemin.slice(1).every((p) => /^[a-z0-9-]+(\.jpg)?$/i.test(p)) || !chemin[2].endsWith(".jpg"))
    return new Response(null, { status: 404 })
  const fichier = path.join(RACINE, chemin[1], chemin[2])
  if (!fichier.startsWith(RACINE + path.sep)) return new Response(null, { status: 404 })
  try {
    const contenu = await readFile(fichier)
    return new Response(contenu, {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
