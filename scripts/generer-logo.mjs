/*
 * Génère toutes les versions web du logo à partir du fichier source.
 *   npm run logo                       (utilise assets/brand/logo-original.png)
 *   npm run logo -- chemin/du/logo.png (copie d'abord ce fichier comme source)
 *
 * Le logo source doit être carré, sur fond uni clair, avec l'emblème en haut
 * et le nom « Mostyle » en dessous (séparés par une bande vide).
 */
import { copyFileSync } from "node:fs"
import sharp from "sharp"

const SOURCE = "assets/brand/logo-original.png"
if (process.argv[2]) copyFileSync(process.argv[2], SOURCE)

const { data, info } = await sharp(SOURCE).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const W = info.width
const H = info.height

// Couleur du fond : moyenne des quatre coins.
const coin = (x, y) => [0, 1, 2].map((c) => data[(y * W + x) * 3 + c])
const coins = [coin(4, 4), coin(W - 5, 4), coin(4, H - 5), coin(W - 5, H - 5)]
const FOND = [0, 1, 2].map((c) => Math.round(coins.reduce((s, k) => s + k[c], 0) / 4))

// Fond rendu transparent (« couleur vers alpha »), en gardant les bords doux.
const K = 38
const rgba = Buffer.alloc(W * H * 4)
for (let p = 0; p < W * H; p++) {
  const [r, g, b] = [data[p * 3], data[p * 3 + 1], data[p * 3 + 2]]
  // Seuil de 6 : les légères variations du fond deviennent totalement transparentes.
  const a = Math.min(1, Math.max(Math.max(FOND[0] - r, FOND[1] - g, FOND[2] - b) - 6, 0) / K)
  const net = (c, f) => (a > 0 ? Math.max(0, Math.min(255, Math.round((c - f * (1 - a)) / a))) : 0)
  rgba[p * 4] = net(r, FOND[0])
  rgba[p * 4 + 1] = net(g, FOND[1])
  rgba[p * 4 + 2] = net(b, FOND[2])
  rgba[p * 4 + 3] = Math.round(a * 255)
}
const complet = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer()

// Lignes occupées, pour séparer l'emblème du nom.
const occupee = []
for (let y = 0; y < H; y++) {
  let n = 0
  for (let x = 0; x < W; x++) if (rgba[(y * W + x) * 4 + 3] > 140) n++
  occupee.push(n > 0)
}
const blocs = []
for (let y = 0; y < H; y++) {
  if (occupee[y] && (y === 0 || !occupee[y - 1])) blocs.push([y, y])
  if (occupee[y]) blocs[blocs.length - 1][1] = y
}
const grands = blocs.filter(([a, b]) => b - a > 40)
if (grands.length < 2) throw new Error("Impossible de séparer l'emblème du nom : vérifiez le fichier source.")
const [embleme, nom] = grands
console.log(`Fond ${FOND} · emblème lignes ${embleme[0]}–${embleme[1]} · nom lignes ${nom[0]}–${nom[1]}`)

const png = (img) => img.png({ palette: true, quality: 90, effort: 10, compressionLevel: 9 })
const decoupe = async (haut, bas) =>
  sharp(await sharp(complet).extract({ left: 0, top: haut, width: W, height: bas - haut + 1 }).png().toBuffer()).trim().png().toBuffer()

const marque = await decoupe(Math.max(0, embleme[0] - 4), embleme[1] + 2)
// Le nom, sans la vague décorative qui le souligne : on s'arrête au bas des lettres (≈ 80 % du bloc).
const texte = await decoupe(nom[0] - 2, nom[0] + Math.round((nom[1] - nom[0]) * 0.8))

await png(sharp(complet).trim().resize({ width: 640 })).toFile("src/assets/brand/logo.png")
await png(sharp(marque).resize({ height: 256 })).toFile("src/assets/brand/logo-mark.png")
await png(sharp(texte).resize({ height: 96 })).toFile("src/assets/brand/logo-texte.png")

const carre = async (taille, marge, fond, fichier) => {
  const interieur = Math.round(taille * (1 - 2 * marge))
  const m = await sharp(marque).resize({ width: interieur, height: interieur, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
  await png(sharp({ create: { width: taille, height: taille, channels: 4, background: fond } }).composite([{ input: m, gravity: "center" }])).toFile(fichier)
}
const blanc = { r: 255, g: 255, b: 255, alpha: 1 }
await carre(256, 0.04, { r: 0, g: 0, b: 0, alpha: 0 }, "src/app/icon.png")
await carre(180, 0.1, blanc, "src/app/apple-icon.png")
await carre(192, 0.12, blanc, "public/icons/icon-192.png")
await carre(512, 0.12, blanc, "public/icons/icon-512.png")
await carre(512, 0.2, blanc, "public/icons/icon-maskable-512.png")

// Image de partage 1200 × 630 : logo complet sur un fond doux aux couleurs du thème.
const fondPartage = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<defs>
<radialGradient id="a" cx="0.15" cy="0.2" r="0.7"><stop offset="0" stop-color="#E1F0F9"/><stop offset="1" stop-color="#E1F0F9" stop-opacity="0"/></radialGradient>
<radialGradient id="b" cx="0.9" cy="0.8" r="0.6"><stop offset="0" stop-color="#FBE6EC"/><stop offset="1" stop-color="#FBE6EC" stop-opacity="0"/></radialGradient>
<radialGradient id="c" cx="0.5" cy="1" r="0.5"><stop offset="0" stop-color="#D9EFE5"/><stop offset="1" stop-color="#D9EFE5" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1200" height="630" fill="#FAFCFE"/><rect width="1200" height="630" fill="url(#a)"/><rect width="1200" height="630" fill="url(#b)"/><rect width="1200" height="630" fill="url(#c)"/>
</svg>`)
const logoPartage = await sharp(complet).trim().resize({ height: 500 }).png().toBuffer()
await png(sharp(fondPartage).composite([{ input: logoPartage, gravity: "center" }])).toFile("src/app/opengraph-image.png")
await png(sharp(fondPartage).composite([{ input: logoPartage, gravity: "center" }])).toFile("src/app/twitter-image.png")

for (const f of ["src/assets/brand/logo.png", "src/assets/brand/logo-mark.png", "src/assets/brand/logo-texte.png"]) {
  const m = await sharp(f).metadata()
  console.log(`${f} : ${m.width} × ${m.height}`)
}
