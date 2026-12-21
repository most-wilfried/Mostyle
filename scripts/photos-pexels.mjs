/*
 * Photos de coiffures libres de droits, via l'API officielle de Pexels.
 * Licence Pexels : usage commercial gratuit, attribution non obligatoire (on la donne quand même).
 * Interdit : montrer une personne de façon dégradante, ou laisser croire qu'elle recommande Mostyle.
 *
 * Clé : créer une clé gratuite sur https://www.pexels.com/api/ puis l'écrire dans .env.local :
 *   PEXELS_API_KEY=...
 * La clé n'est jamais affichée ni envoyée ailleurs qu'à l'API Pexels.
 *
 * 1) Chercher des candidates (planche-contact à vérifier à l'œil) :
 *      node scripts/photos-pexels.mjs chercher box-braids "box braids hairstyle"
 * 2) Retenir une photo après vérification :
 *      node scripts/photos-pexels.mjs retenir box-braids 1234567
 *    → télécharge public/coiffures/box-braids.jpg (900 px), met à jour src/data/photos-coiffures.json
 * Maquillage, sourcils, cils : un nom « catégorie/modèle », par exemple
 *      node scripts/photos-pexels.mjs retenir maquillage/smoky-eyes 1234567
 *    → public/beaute/maquillage/smoky-eyes.jpg (900 × 1125), src/data/photos-beaute.json
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import sharp from "sharp"

function cle() {
  if (process.env.PEXELS_API_KEY) return process.env.PEXELS_API_KEY
  if (existsSync(".env.local")) {
    const ligne = readFileSync(".env.local", "utf8").split("\n").find((l) => l.startsWith("PEXELS_API_KEY="))
    if (ligne) return ligne.slice("PEXELS_API_KEY=".length).trim().replace(/^["']|["']$/g, "")
  }
  console.error("Clé absente : ajoutez PEXELS_API_KEY=... dans .env.local (voir l'en-tête de ce fichier).")
  process.exit(1)
}

const appel = async (chemin) => {
  const r = await fetch(`https://api.pexels.com/v1/${chemin}`, { headers: { Authorization: cle() } })
  if (!r.ok) throw new Error(`Pexels répond ${r.status}`)
  return r.json()
}

const DOSSIER_CANDIDATES = process.env.DOSSIER_CANDIDATES ?? "/tmp/mostyle-photos"
const [action, slug, ...reste] = process.argv.slice(2)

/* « maquillage/smoky-eyes » → catalogue beauté ; sinon une coiffure. */
const beaute = slug?.includes("/")
const FICHIER_PHOTOS = beaute ? "src/data/photos-beaute.json" : "src/data/photos-coiffures.json"
const DOSSIER = beaute ? `public/beaute/${slug.split("/")[0]}` : "public/coiffures"
const NOM = beaute ? slug.split("/")[1] : slug
const TAILLE = beaute ? { width: 900, height: 1125 } : { width: 900, height: 1050 }

if (action === "chercher") {
  const requete = reste.join(" ") || slug.replace(/-/g, " ")
  const { photos } = await appel(`search?query=${encodeURIComponent(requete)}&per_page=12&orientation=portrait`)
  mkdirSync(DOSSIER_CANDIDATES, { recursive: true })
  const vignettes = []
  for (const [k, p] of photos.entries()) {
    const image = Buffer.from(await (await fetch(p.src.medium)).arrayBuffer())
    const v = await sharp(image).resize(240, 300, { fit: "cover" }).jpeg().toBuffer()
    const legende = Buffer.from(`<svg width="240" height="24"><rect width="240" height="24" fill="white"/><text x="6" y="17" font-size="14" font-family="sans-serif">${k + 1}. ${p.id}</text></svg>`)
    vignettes.push({ input: await sharp({ create: { width: 240, height: 324, channels: 3, background: "white" } }).composite([{ input: v, top: 0, left: 0 }, { input: legende, top: 300, left: 0 }]).png().toBuffer(), left: (k % 4) * 248, top: Math.floor(k / 4) * 332 })
  }
  const planche = `${DOSSIER_CANDIDATES}/${slug.replace("/", "-")}.png`
  await sharp({ create: { width: 4 * 248, height: Math.ceil(photos.length / 4) * 332, channels: 3, background: "#eeeeee" } }).composite(vignettes).png().toFile(planche)
  writeFileSync(`${DOSSIER_CANDIDATES}/${slug.replace("/", "-")}.json`, JSON.stringify(photos.map((p) => ({ id: p.id, alt: p.alt, auteur: p.photographer, lien: p.url })), null, 2))
  console.log(`${photos.length} candidates pour « ${requete} » : ${planche}`)
  for (const [k, p] of photos.entries()) console.log(`${k + 1}. ${p.id} — ${p.alt || "(sans description)"} — ${p.photographer}`)
} else if (action === "retenir") {
  const id = reste[0]
  const p = await appel(`photos/${id}`)
  const image = Buffer.from(await (await fetch(p.src.large2x)).arrayBuffer())
  mkdirSync(DOSSIER, { recursive: true })
  const sortie = await sharp(image).rotate().resize({ ...TAILLE, fit: "cover", position: "attention" }).jpeg({ quality: 78, mozjpeg: true }).toFile(`${DOSSIER}/${NOM}.jpg`)
  const photos = existsSync(FICHIER_PHOTOS) ? JSON.parse(readFileSync(FICHIER_PHOTOS, "utf8")) : {}
  photos[slug] = { fichier: `${NOM}.jpg`, largeur: sortie.width, hauteur: sortie.height, auteur: p.photographer, source: "Pexels", lien: p.url, licence: "Licence Pexels" }
  writeFileSync(FICHIER_PHOTOS, JSON.stringify(photos, null, 2) + "\n")
  console.log(`Retenue : ${DOSSIER}/${NOM}.jpg (${sortie.width} × ${sortie.height}, ${Math.round(sortie.size / 1024)} Ko) — ${p.photographer}`)
} else {
  console.log("Usage : chercher <slug> [mots] | retenir <slug> <id>")
}
