/*
 * Coiffures d'exemple. Les prix sont des montants fictifs de main-d'œuvre,
 * affichés comme « indicatifs » et signalés comme exemples.
 */

import type { Cheveux, Coiffure, Fond, Teinte } from "@/components/illustrations/portrait"
import type { Langue } from "@/i18n/config"

export type Univers = "homme" | "femme"

export type CoiffureExemple = {
  slug: string
  nom: string
  univers: Univers
  /** Durée moyenne, en minutes. */
  duree: number
  /** Main-d'œuvre indicative, en FCFA. */
  prixMin: number
  prixMax: number
  resume: string
  entretien: string
  /** Mots tapés par les gens pour la trouver, noms locaux et anglais compris. */
  motsCles: string[]
  /** Textes en anglais (le français est dans nom, resume et entretien). */
  en: { nom: string; resume: string; entretien: string }
  illustration: { teinte: Teinte; coiffure: Coiffure; fond: Fond; cheveux?: Cheveux; barbe?: boolean }
}

export const COIFFURES: CoiffureExemple[] = [
  {
    slug: "degrade-americain",
    nom: "Dégradé américain",
    univers: "homme",
    duree: 45,
    prixMin: 1500,
    prixMax: 2500,
    resume: "Côtés très courts qui s'allongent vers le dessus, contours nets.",
    entretien: "Retouche des contours toutes les deux semaines.",
    motsCles: ["fade", "taper", "degrade", "dégradé", "court", "barbier", "fade", "taper", "skin fade"],
    en: { nom: "Skin fade", resume: "Very short sides that blend into a longer top, with sharp edges.", entretien: "Edge-up every two weeks." },
    illustration: { teinte: "brune", coiffure: "degrade", fond: "sky", barbe: true },
  },
  {
    slug: "waves",
    nom: "Waves",
    univers: "homme",
    duree: 60,
    prixMin: 2000,
    prixMax: 3000,
    resume: "Cheveux courts brossés en vagues régulières sur tout le crâne.",
    entretien: "Brossage quotidien et durag la nuit.",
    motsCles: ["waves", "vagues", "360", "brosse", "waves", "360"],
    en: { nom: "Waves", resume: "Short hair brushed into regular waves all over the head.", entretien: "Daily brushing and a durag at night." },
    illustration: { teinte: "caramel", coiffure: "waves", fond: "mint" },
  },
  {
    slug: "twists-homme",
    nom: "Twists courts",
    univers: "homme",
    duree: 90,
    prixMin: 3000,
    prixMax: 5000,
    resume: "Petites vanilles sur le dessus, côtés plus courts.",
    entretien: "Hydratation deux fois par semaine, à refaire après trois semaines.",
    motsCles: ["twists", "vanilles", "torsades", "sponge", "twists", "sponge twists"],
    en: { nom: "Short twists", resume: "Small twists on top, shorter sides.", entretien: "Moisturise twice a week, redo after three weeks." },
    illustration: { teinte: "ebene", coiffure: "twists-homme", fond: "rose-soft" },
  },
  {
    slug: "locks-homme",
    nom: "Locks",
    univers: "homme",
    duree: 240,
    prixMin: 8000,
    prixMax: 15000,
    resume: "Mèches nouées qui se forment avec le temps, départ ou entretien.",
    entretien: "Resserrage des racines toutes les quatre à six semaines.",
    motsCles: ["locks", "dreads", "dreadlocks", "locs", "locs", "dreads", "dreadlocks"],
    en: { nom: "Locs", resume: "Knotted strands that form over time, starter or maintenance.", entretien: "Root retwist every four to six weeks." },
    illustration: { teinte: "brune", coiffure: "locks-homme", fond: "primary" },
  },
  {
    slug: "tresses-plaquees-homme",
    nom: "Tresses plaquées",
    univers: "homme",
    duree: 90,
    prixMin: 3000,
    prixMax: 5000,
    resume: "Nattes collées au crâne, de l'avant vers l'arrière.",
    entretien: "Foulard la nuit, tient environ deux semaines.",
    motsCles: ["cornrows", "nattes", "tresses", "plaquées", "collées", "cornrows", "braids"],
    en: { nom: "Cornrows", resume: "Braids close to the scalp, from front to back.", entretien: "Scarf at night, lasts about two weeks." },
    illustration: { teinte: "miel", coiffure: "tresses-plaquees", fond: "mint" },
  },
  {
    slug: "afro-court",
    nom: "Afro court",
    univers: "homme",
    duree: 30,
    prixMin: 1000,
    prixMax: 2000,
    resume: "Volume naturel taillé de façon régulière, contours propres.",
    entretien: "Taille toutes les trois à quatre semaines.",
    motsCles: ["afro", "naturel", "court", "coupe", "afro", "natural", "short", "haircut"],
    en: { nom: "Short afro", resume: "Natural volume trimmed evenly, with clean edges.", entretien: "Trim every three to four weeks." },
    illustration: { teinte: "ebene", coiffure: "afro-court", fond: "rose" },
  },
  {
    slug: "box-braids",
    nom: "Box braids",
    univers: "femme",
    duree: 300,
    prixMin: 8000,
    prixMax: 15000,
    resume: "Tresses individuelles avec mèches, de taille moyenne.",
    entretien: "Tient six à huit semaines. Mèches non comprises.",
    motsCles: ["box braids", "tresses", "nattes", "mèches", "braids", "box braids", "braids", "extensions"],
    en: { nom: "Box braids", resume: "Individual braids with extensions, medium size.", entretien: "Lasts six to eight weeks. Extensions not included." },
    illustration: { teinte: "caramel", coiffure: "box-braids", fond: "rose-soft" },
  },
  {
    slug: "vanilles",
    nom: "Vanilles",
    univers: "femme",
    duree: 240,
    prixMin: 6000,
    prixMax: 12000,
    resume: "Mèches torsadées à deux brins, souples et légères.",
    entretien: "Tient quatre à six semaines, hydratation des racines.",
    motsCles: ["vanilles", "twists", "torsades", "senegalese", "twists", "senegalese", "two-strand"],
    en: { nom: "Senegalese twists", resume: "Two-strand twisted extensions, soft and light.", entretien: "Lasts four to six weeks, moisturise the roots." },
    illustration: { teinte: "ebene", coiffure: "vanilles", fond: "mint" },
  },
  {
    slug: "afro-volume",
    nom: "Afro naturel",
    univers: "femme",
    duree: 60,
    prixMin: 2500,
    prixMax: 4000,
    resume: "Cheveux naturels démêlés, mis en forme pour un grand volume.",
    entretien: "Hydratation régulière, coiffage à l'eau et au beurre de karité.",
    motsCles: ["afro", "naturel", "volume", "crépus", "afro", "natural", "volume", "kinky"],
    en: { nom: "Natural afro", resume: "Natural hair detangled and shaped for big volume.", entretien: "Regular moisturising, styling with water and shea butter." },
    illustration: { teinte: "brune", coiffure: "afro-volume", fond: "sky" },
  },
  {
    slug: "chignon-haut",
    nom: "Chignon haut",
    univers: "femme",
    duree: 60,
    prixMin: 3000,
    prixMax: 6000,
    resume: "Cheveux tirés et rassemblés en chignon sur le haut de la tête.",
    entretien: "Idéal pour un événement, se défait le soir même.",
    motsCles: ["chignon", "bun", "attaché", "mariage", "cérémonie", "bun", "updo", "wedding", "ceremony"],
    en: { nom: "High bun", resume: "Hair pulled up and gathered into a bun on top of the head.", entretien: "Ideal for an event, taken down the same evening." },
    illustration: { teinte: "miel", coiffure: "chignon", fond: "primary" },
  },
  {
    slug: "tissage-lisse",
    nom: "Tissage lisse",
    univers: "femme",
    duree: 180,
    prixMin: 5000,
    prixMax: 10000,
    resume: "Mèches lisses cousues sur une base de nattes, raie de côté.",
    entretien: "Tient quatre à six semaines. Mèches non comprises.",
    motsCles: ["tissage", "lisse", "weave", "mèches", "weave", "straight", "sew-in", "extensions"],
    en: { nom: "Straight weave", resume: "Straight extensions sewn onto braided base, side part.", entretien: "Lasts four to six weeks. Extensions not included." },
    illustration: { teinte: "caramel", coiffure: "tissage-lisse", fond: "sky" },
  },
  {
    slug: "nattes-collees",
    nom: "Nattes collées",
    univers: "femme",
    duree: 120,
    prixMin: 4000,
    prixMax: 8000,
    resume: "Nattes plaquées terminées par deux longues tresses.",
    entretien: "Tient deux à trois semaines, foulard la nuit.",
    motsCles: ["nattes", "collées", "cornrows", "tresses", "feed-in", "cornrows", "feed-in", "braids"],
    en: { nom: "Feed-in braids", resume: "Cornrows finished with two long braids.", entretien: "Lasts two to three weeks, scarf at night." },
    illustration: { teinte: "brune", coiffure: "nattes-collees", fond: "rose" },
  },
  {
    slug: "coupe-courte-femme",
    nom: "Coupe courte",
    univers: "femme",
    duree: 45,
    prixMin: 2000,
    prixMax: 3500,
    resume: "Cheveux naturels courts, taillés pour dessiner le visage.",
    entretien: "Taille toutes les quatre semaines.",
    motsCles: ["court", "coupe", "twa", "naturel", "short", "haircut", "twa", "natural"],
    en: { nom: "Short cut", resume: "Short natural hair, shaped to frame the face.", entretien: "Trim every four weeks." },
    illustration: { teinte: "ebene", coiffure: "coupe-courte", fond: "mint" },
  },
]

/** Coiffures avec leurs textes dans la langue demandée. */
export function coiffuresEn(langue: Langue): CoiffureExemple[] {
  if (langue === "fr") return COIFFURES
  return COIFFURES.map((c) => ({ ...c, nom: c.en.nom, resume: c.en.resume, entretien: c.en.entretien }))
}

export function trouverCoiffure(slug: string, langue: Langue = "fr") {
  return coiffuresEn(langue).find((c) => c.slug === slug)
}

function normaliser(texte: string) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
}

/** Recherche tolérante : sans accents, sur le nom, les mots-clés et le résumé. */
export function rechercherCoiffures(liste: CoiffureExemple[], requete: string) {
  const mots = normaliser(requete).split(/\s+/).filter(Boolean)
  if (mots.length === 0) return liste
  return liste.filter((c) => {
    const texte = normaliser([c.nom, c.resume, ...c.motsCles].join(" "))
    return mots.every((m) => texte.includes(m))
  })
}

export function formaterDuree(minutes: number) {
  if (minutes < 60) return `${minutes}\u00a0min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}\u00a0h\u00a0${m}` : `${h}\u00a0h`
}
