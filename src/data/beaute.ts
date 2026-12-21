/*
 * Catalogues maquillage, sourcils et cils : des modèles en photo pour choisir un style
 * et trouver la bonne personne. L'essai sur sa propre photo viendra plus tard.
 * Photos sous licence (src/data/photos-beaute.json, fichiers dans public/beaute/<catégorie>/). Données d'exemple.
 * Un modèle sans photo n'est pas affiché.
 */
import PHOTOS from "./photos-beaute.json"
import type { Service, Specialite } from "./services"

export type PhotoBeaute = { fichier: string; largeur: number; hauteur: number; auteur: string; source: string; lien: string; licence: string }

export const CATEGORIES_BEAUTE = ["maquillage", "sourcils", "cils"] as const
export type CategorieBeaute = (typeof CATEGORIES_BEAUTE)[number]

/** Prestation reliée à chaque catégorie (pour trouver les professionnel(le)s). */
export const SERVICE_CATEGORIE: Record<CategorieBeaute, Service> = {
  maquillage: "maquillage",
  sourcils: "microblading",
  cils: "cils",
}

export type ModeleBeaute = {
  slug: string
  categorie: CategorieBeaute
  nom: string
  resume: string
  en: { nom: string; resume: string }
  /** La spécialité qui correspond : les spécialistes sont montré(e)s en premier. */
  specialite: Specialite
  photo: PhotoBeaute
}

type SansPhoto = Omit<ModeleBeaute, "photo" | "categorie">

const LISTES: Record<CategorieBeaute, SansPhoto[]> = {
  maquillage: [
    {
      slug: "naturel-lumineux",
      nom: "Naturel lumineux",
      resume: "Teint unifié, peau qui brille juste ce qu'il faut, lèvres nude.",
      en: { nom: "Natural glow", resume: "Even skin, a soft healthy glow, nude lips." },
      specialite: "maquillage-jour",
    },
    {
      slug: "levres-rouges",
      nom: "Lèvres rouges",
      resume: "Bouche rouge franche, teint lumineux, fin trait d'eye-liner.",
      en: { nom: "Red lips", resume: "Bold red mouth, glowing skin, a fine eyeliner flick." },
      specialite: "maquillage-soiree",
    },
    {
      slug: "smoky-eyes",
      nom: "Smoky eyes",
      resume: "Regard fumé brun ou noir, estompé vers la tempe.",
      en: { nom: "Smoky eyes", resume: "Brown or black smoky eyes, blended towards the temple." },
      specialite: "maquillage-soiree",
    },
    {
      slug: "regard-dore",
      nom: "Regard doré",
      resume: "Paupières or ou bronze, reflets qui accrochent la lumière.",
      en: { nom: "Golden eyes", resume: "Gold or bronze lids that catch the light." },
      specialite: "maquillage-soiree",
    },
    {
      slug: "eye-liner-graphique",
      nom: "Eye-liner graphique",
      resume: "Trait d'eye-liner allongé, net et précis.",
      en: { nom: "Graphic eyeliner", resume: "A long, clean, sharp eyeliner wing." },
      specialite: "maquillage-soiree",
    },
    {
      slug: "mariee",
      nom: "Mariée",
      resume: "Teint qui tient toute la journée, regard doux, lèvres rosées.",
      en: { nom: "Bridal", resume: "Long-lasting skin, soft eyes, rosy lips." },
      specialite: "maquillage-mariee",
    },
    {
      slug: "couleurs-vives",
      nom: "Couleurs vives",
      resume: "Fards bleus, verts ou violets, pour une photo ou une fête.",
      en: { nom: "Bold colours", resume: "Blue, green or purple shadow, for a shoot or a party." },
      specialite: "maquillage-shooting",
    },
    {
      slug: "levres-prune",
      nom: "Lèvres prune",
      resume: "Bouche prune ou bordeaux, teint lumineux.",
      en: { nom: "Plum lips", resume: "Plum or burgundy mouth, glowing skin." },
      specialite: "maquillage-soiree",
    },
  ],
  sourcils: [
    {
      slug: "microblading-poil-a-poil",
      nom: "Microblading poil à poil",
      resume: "Petits traits fins dessinés comme de vrais poils.",
      en: { nom: "Hair-stroke microblading", resume: "Fine strokes drawn like real hairs." },
      specialite: "microblading",
    },
    {
      slug: "sourcils-poudres",
      nom: "Sourcils poudrés",
      resume: "Effet crayon doux et régulier (microshading).",
      en: { nom: "Powder brows", resume: "A soft, even pencilled look (microshading)." },
      specialite: "microshading",
    },
    {
      slug: "sourcils-epais-naturels",
      nom: "Épais et naturels",
      resume: "Sourcils fournis, brossés vers le haut.",
      en: { nom: "Thick and natural", resume: "Full brows, brushed upwards." },
      specialite: "restructuration-sourcils",
    },
    {
      slug: "sourcils-arques",
      nom: "Arqués et nets",
      resume: "Arc marqué, contour propre au fil ou à la pince.",
      en: { nom: "Arched and clean", resume: "A defined arch, clean outline by thread or tweezers." },
      specialite: "sourcils-fil",
    },
    {
      slug: "sourcils-teintes",
      nom: "Teintés",
      resume: "Couleur plus soutenue, pour un regard plus présent.",
      en: { nom: "Tinted", resume: "Deeper colour for a more defined look." },
      specialite: "teinture-sourcils",
    },
    {
      slug: "sourcils-restructures",
      nom: "Restructurés",
      resume: "Forme redessinée selon le visage, poils disciplinés.",
      en: { nom: "Reshaped", resume: "Shape redrawn to suit the face, tidy hairs." },
      specialite: "restructuration-sourcils",
    },
  ],
  cils: [
    {
      slug: "cil-a-cil-naturel",
      nom: "Cil à cil naturel",
      resume: "Une extension par cil : plus longs, sans en faire trop.",
      en: { nom: "Natural classic set", resume: "One extension per lash: longer, never too much." },
      specialite: "extensions-cil-a-cil",
    },
    {
      slug: "volume-russe",
      nom: "Volume russe",
      resume: "Plusieurs extensions fines par cil : regard dense et noir.",
      en: { nom: "Russian volume", resume: "Several fine extensions per lash: dense, dark eyes." },
      specialite: "volume-russe",
    },
    {
      slug: "effet-mascara",
      nom: "Effet mascara",
      resume: "Cils allongés et recourbés, comme après deux couches de mascara.",
      en: { nom: "Mascara effect", resume: "Long, curled lashes, like two coats of mascara." },
      specialite: "extensions-cil-a-cil",
    },
    {
      slug: "rehaussement",
      nom: "Rehaussement",
      resume: "Vos propres cils recourbés pour plusieurs semaines.",
      en: { nom: "Lash lift", resume: "Your own lashes curled for several weeks." },
      specialite: "rehaussement-cils",
    },
    {
      slug: "teinture-cils",
      nom: "Teinture",
      resume: "Cils plus foncés, visibles sans mascara.",
      en: { nom: "Lash tint", resume: "Darker lashes that show without mascara." },
      specialite: "teinture-cils",
    },
    {
      slug: "volume-intense",
      nom: "Volume intense",
      resume: "Cils très fournis et longs, pour un regard spectaculaire.",
      en: { nom: "Mega volume", resume: "Very full, long lashes for a striking look." },
      specialite: "volume-russe",
    },
  ],
}

const PHOTOS_BEAUTE = PHOTOS as Record<string, PhotoBeaute | undefined>

/** Modèles d'une catégorie qui ont une photo, dans l'ordre de la liste. */
export function modelesBeaute(categorie: CategorieBeaute): ModeleBeaute[] {
  return LISTES[categorie].flatMap((m) => {
    const photo = PHOTOS_BEAUTE[`${categorie}/${m.slug}`]
    return photo ? [{ ...m, categorie, photo }] : []
  })
}

export const cheminPhotoBeaute = (m: ModeleBeaute) => `/beaute/${m.categorie}/${m.photo.fichier}`
