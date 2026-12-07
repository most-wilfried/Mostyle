/*
 * Importe les photos de coiffures fournies (téléchargées sur Unsplash).
 *   node scripts/importer-photos.mjs ~/Téléchargements/coiffures
 *
 * - Recadre en 900 × 1050 px (centré sur le visage), JPEG léger, sans métadonnées.
 * - Écrit public/coiffures/<coiffure>.jpg (+ -2, -3 pour les photos supplémentaires).
 * - Met à jour src/data/photos-coiffures.json avec l'auteur et le lien Unsplash.
 * Le nom du fichier Unsplash donne l'auteur et l'identifiant : prenom-nom-<id de 11 caractères>-unsplash.jpg
 */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import sharp from "sharp"

const SOURCE = process.argv[2]
if (!SOURCE) {
  console.error("Usage : node scripts/importer-photos.mjs <dossier contenant femmes/ et Hommes/>")
  process.exit(1)
}

/* Coiffure du catalogue → photos (la première est la photo principale). Vérifiées à l'œil une par une. */
const CORRESPONDANCE = {
  // Femmes
  "box-braids": ["femmes/gustavo-spindula", "femmes/ted-mabaso", "femmes/ktmd-entertainment", "femmes/gbenga-onalaja"],
  "nattes-collees": ["femmes/amir-abbaspoor"],
  "knotless-braids": ["femmes/jabari-timothy-gbN5g9ifbqs", "femmes/stephen-tettey-atsu", "femmes/gama-films"],
  "tresses-fulani": ["femmes/jabari-timothy-kkYZ3Y8bi3w"],
  vanilles: ["femmes/nick-owuor-astro-nic-visuals", "femmes/baptista-ime-james"],
  "afro-volume": ["femmes/jealife-pictures", "femmes/juan-manuel-merino"],
  "boucles-naturelles": ["femmes/elise-wilcox", "femmes/justin-essah"],
  "chignon-haut": ["femmes/ofido-henry", "femmes/clarissa-carbungco", "femmes/qwerqu-mcbrew"],
  "couronne-tresses": ["femmes/ben-masora-dniqlp0RJT0", "femmes/ben-masora-zwOaUpT0qCw", "femmes/ben-masora-rU9rrShJUcc"],
  "locks-femme": ["femmes/ufoma-ojo"],
  "bantu-knots": ["femmes/jeremiah-julius-zd0bRQ0UJD4"],
  "tresses-perles": ["femmes/albert-luphahla", "femmes/godfred-kwakye"],
  // Hommes
  waves: ["Hommes/clinton-dube"],
  "degrade-americain": ["Hommes/osheen-turnbull"],
  "degrade-motif": ["Hommes/joshua-hansome-adroit-5RgtC-H85xY"],
  "coupe-brosse": ["Hommes/joshua-hansome-adroit-0AZUltrPJlo"],
  "twists-homme": ["Hommes/jeremiah-julius-4nHxh4yX7Dg"],
  "tresses-plaquees-homme": ["Hommes/ben-iwara-WldNZisQ9Sg", "Hommes/ben-iwara-HTx0r7lJvbk"],
  "boucles-courtes-homme": ["Hommes/othman-el-marzak-4cHNKn_xM8g", "Hommes/honey-yanibel-minaya-cruz"],
  "barbe-taillee": ["Hommes/kingsley-osei-abrah"],
  "chignon-homme": ["Hommes/othman-el-marzak-phQfuua19eo"],
}

const fichiers = {}
for (const dossier of readdirSync(SOURCE, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  for (const f of readdirSync(path.join(SOURCE, dossier.name))) fichiers[`${dossier.name}/${f}`] = path.join(SOURCE, dossier.name, f)
}
const trouver = (debut) => {
  const k = Object.keys(fichiers).filter((f) => f.startsWith(debut))
  if (k.length !== 1) throw new Error(`« ${debut} » correspond à ${k.length} fichier(s)`)
  return k[0]
}
const credit = (nom) => {
  const base = path.basename(nom).replace(/-unsplash\.[a-z]+$/i, "")
  const id = base.slice(-11)
  const auteur = base
    .slice(0, -12)
    .split("-")
    .filter(Boolean)
    .map((m) => m[0].toUpperCase() + m.slice(1))
    .join(" ")
  return { auteur, lien: `https://unsplash.com/photos/${id}` }
}

mkdirSync("public/coiffures", { recursive: true })
const photos = {}
let total = 0
for (const [slug, liste] of Object.entries(CORRESPONDANCE)) {
  const images = []
  for (const [k, debut] of liste.entries()) {
    const nom = trouver(debut)
    const fichier = k === 0 ? `${slug}.jpg` : `${slug}-${k + 1}.jpg`
    const sortie = await sharp(fichiers[nom])
      .rotate()
      .resize({ width: 900, height: 1050, fit: "cover", position: "attention" })
      .jpeg({ quality: 76, mozjpeg: true })
      .toFile(`public/coiffures/${fichier}`)
    images.push({ fichier, largeur: sortie.width, hauteur: sortie.height, ...credit(nom), source: "Unsplash", licence: "Licence Unsplash" })
    total += sortie.size
  }
  const [principale, ...autres] = images
  photos[slug] = autres.length ? { ...principale, autres } : principale
}
writeFileSync("src/data/photos-coiffures.json", JSON.stringify(photos, null, 2) + "\n")
const n = Object.values(photos).reduce((s, p) => s + 1 + (p.autres?.length ?? 0), 0)
console.log(`${n} photos pour ${Object.keys(photos).length} coiffures — ${Math.round(total / 1024)} Ko au total (moyenne ${Math.round(total / n / 1024)} Ko)`)
