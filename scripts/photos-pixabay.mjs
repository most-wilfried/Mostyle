/*
 * Photos libres de droits via l'API officielle de Pixabay (maquillage, sourcils, cils, soins).
 * Licence Pixabay : usage commercial gratuit, attribution non obligatoire (on la donne quand même).
 * Pixabay demande de copier les photos sur notre serveur (pas de lien direct vers leurs images).
 * Interdit : montrer une personne de façon dégradante, ou laisser croire qu'elle recommande Mostyle.
 *
 * Clé gratuite : compte sur pixabay.com, puis la clé affichée sur https://pixabay.com/api/docs/
 * à écrire dans .env.local : PIXABAY_API_KEY=...  (jamais affichée ni envoyée ailleurs qu'à Pixabay)
 *
 * 1) Chercher des candidates (planche-contact à vérifier à l'œil) :
 *      node scripts/photos-pixabay.mjs chercher maquillage/smoky-eyes "smoky eyes black woman"
 * 2) Retenir une photo après vérification :
 *      node scripts/photos-pixabay.mjs retenir maquillage/smoky-eyes 1234567
 *    → public/beaute/maquillage/smoky-eyes.jpg (900 × 1125), src/data/photos-beaute.json
 *    Recadrage : automatique (« attention »), ou une position de 0 à 100 % en largeur : ... retenir cils/volume-russe 4702141 35
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import sharp from "sharp"

function cle() {
  if (process.env.PIXABAY_API_KEY) return process.env.PIXABAY_API_KEY
  if (existsSync(".env.local")) {
    const ligne = readFileSync(".env.local", "utf8").split("\n").find((l) => l.startsWith("PIXABAY_API_KEY="))
    if (ligne) return ligne.slice("PIXABAY_API_KEY=".length).trim().replace(/^["']|["']$/g, "")
  }
  console.error("Clé absente : ajoutez PIXABAY_API_KEY=... dans .env.local (voir l'en-tête de ce fichier).")
  process.exit(1)
}

const appel = async (parametres) => {
  const r = await fetch(`https://pixabay.com/api/?key=${encodeURIComponent(cle())}&image_type=photo&safesearch=true&${parametres}`)
  if (!r.ok) throw new Error(`Pixabay répond ${r.status}`)
  return r.json()
}

const DOSSIER_CANDIDATES = process.env.DOSSIER_CANDIDATES ?? "/tmp/mostyle-photos"
const FICHIER_PHOTOS = "src/data/photos-beaute.json"

const [action, slug, ...reste] = process.argv.slice(2)
if (!slug?.includes("/")) {
  console.log("Usage : chercher <catégorie/modèle> [mots] | retenir <catégorie/modèle> <id>")
  process.exit(1)
}
const [categorie, nom] = slug.split("/")

/** Format 4:5 (900 × 1125). Sans position : zone choisie automatiquement ; sinon position horizontale en %. */
async function recadrer(image, position) {
  if (position === undefined) return sharp(image).rotate().resize({ width: 900, height: 1125, fit: "cover", position: "attention" })
  const { width, height } = await sharp(image).rotate().toBuffer({ resolveWithObject: true }).then((r) => r.info)
  const largeur = Math.min(width, Math.round((height * 4) / 5))
  const hauteur = Math.min(height, Math.round((largeur * 5) / 4))
  const left = Math.round(((width - largeur) * Math.max(0, Math.min(100, Number(position)))) / 100)
  return sharp(image).rotate().extract({ left, top: Math.round((height - hauteur) / 2), width: largeur, height: hauteur }).resize(900, 1125)
}

if (action === "chercher") {
  const requete = reste.join(" ") || nom.replace(/-/g, " ")
  const { hits } = await appel(`q=${encodeURIComponent(requete)}&per_page=20&min_width=800`)
  mkdirSync(DOSSIER_CANDIDATES, { recursive: true })
  const vignettes = []
  for (const [k, p] of hits.entries()) {
    const image = Buffer.from(await (await fetch(p.webformatURL)).arrayBuffer())
    const v = await sharp(image).resize(240, 300, { fit: "cover" }).jpeg().toBuffer()
    const legende = Buffer.from(`<svg width="240" height="24"><rect width="240" height="24" fill="white"/><text x="6" y="17" font-size="14" font-family="sans-serif">${k + 1}. ${p.id}</text></svg>`)
    vignettes.push({ input: await sharp({ create: { width: 240, height: 324, channels: 3, background: "white" } }).composite([{ input: v, top: 0, left: 0 }, { input: legende, top: 300, left: 0 }]).png().toBuffer(), left: (k % 5) * 248, top: Math.floor(k / 5) * 332 })
  }
  const base = `${DOSSIER_CANDIDATES}/${categorie}-${nom}`
  if (!hits.length) {
    console.log(`Aucune photo pour « ${requete} »`)
    process.exit(0)
  }
  await sharp({ create: { width: 5 * 248, height: Math.ceil(hits.length / 5) * 332, channels: 3, background: "#eeeeee" } }).composite(vignettes).jpeg({ quality: 72 }).toFile(`${base}.jpg`)
  writeFileSync(`${base}.json`, JSON.stringify(hits.map((p) => ({ id: p.id, tags: p.tags, auteur: p.user, lien: p.pageURL, l: p.imageWidth, h: p.imageHeight })), null, 2))
  console.log(`${hits.length} candidates pour « ${requete} » : ${base}.jpg`)
} else if (action === "retenir") {
  const { hits } = await appel(`id=${encodeURIComponent(reste[0])}`)
  const p = hits?.[0]
  if (!p) throw new Error("Photo introuvable")
  const image = Buffer.from(await (await fetch(p.largeImageURL)).arrayBuffer())
  const dossier = `public/beaute/${categorie}`
  mkdirSync(dossier, { recursive: true })
  const sortie = await (await recadrer(image, reste[1])).jpeg({ quality: 78, mozjpeg: true }).toFile(`${dossier}/${nom}.jpg`)
  const photos = existsSync(FICHIER_PHOTOS) ? JSON.parse(readFileSync(FICHIER_PHOTOS, "utf8")) : {}
  photos[slug] = { fichier: `${nom}.jpg`, largeur: sortie.width, hauteur: sortie.height, auteur: /^\d+$/.test(p.user) ? "" : p.user, source: "Pixabay", lien: p.pageURL, licence: "Licence Pixabay" }
  writeFileSync(FICHIER_PHOTOS, JSON.stringify(photos, null, 2) + "\n")
  console.log(`Retenue : ${dossier}/${nom}.jpg (${sortie.width} × ${sortie.height}, ${Math.round(sortie.size / 1024)} Ko) — ${p.user}`)
} else {
  console.log("Usage : chercher <catégorie/modèle> [mots] | retenir <catégorie/modèle> <id>")
}
