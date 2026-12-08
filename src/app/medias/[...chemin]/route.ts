import { readFile } from "node:fs/promises"
import path from "node:path"

/*
 * Sert les photos envoyées par les utilisateurs, rangées hors du dossier public
 * (stockage/, ignoré par Git) : réalisations (realisations/<id>/<vue>.jpg) et photos
 * de profil (profils/<id>.jpg). Seuls des JPEG sont servis, et aucun chemin ne peut
 * sortir de ces dossiers.
 */
const STOCKAGE = path.join(process.cwd(), "stockage")
const SEGMENT = /^[a-z0-9-]+(\.jpg)?$/i

export async function GET(_: Request, { params }: { params: Promise<{ chemin: string[] }> }) {
  const { chemin } = await params
  const valide =
    chemin.every((p) => SEGMENT.test(p)) &&
    chemin.at(-1)!.endsWith(".jpg") &&
    ((chemin[0] === "realisations" && chemin.length === 3) || (chemin[0] === "profils" && chemin.length === 2))
  if (!valide) return new Response(null, { status: 404 })
  const RACINE = path.join(STOCKAGE, chemin[0])
  const fichier = path.join(RACINE, ...chemin.slice(1))
  if (!fichier.startsWith(RACINE + path.sep)) return new Response(null, { status: 404 })
  try {
    const contenu = await readFile(fichier)
    return new Response(contenu, {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": chemin[0] === "profils" ? "public, max-age=300" : "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
