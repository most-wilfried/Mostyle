/*
 * Coiffures d'exemple. Les prix sont des montants fictifs de main-d'œuvre,
 * affichés comme « indicatifs » et signalés comme exemples.
 */

import type { Cheveux, Coiffure, Fond, Teinte } from "@/components/illustrations/portrait"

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
  /** Mots tapés par les gens pour la trouver, noms locaux compris. */
  motsCles: string[]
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
    motsCles: ["fade", "taper", "degrade", "dégradé", "court", "barbier"],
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
    motsCles: ["waves", "vagues", "360", "brosse"],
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
    motsCles: ["twists", "vanilles", "torsades", "sponge"],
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
    motsCles: ["locks", "dreads", "dreadlocks", "locs"],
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
    motsCles: ["cornrows", "nattes", "tresses", "plaquées", "collées"],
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
    motsCles: ["afro", "naturel", "court", "coupe"],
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
    motsCles: ["box braids", "tresses", "nattes", "mèches", "braids"],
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
    motsCles: ["vanilles", "twists", "torsades", "senegalese"],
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
    motsCles: ["afro", "naturel", "volume", "crépus"],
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
    motsCles: ["chignon", "bun", "attaché", "mariage", "cérémonie"],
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
    motsCles: ["tissage", "lisse", "weave", "mèches"],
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
    motsCles: ["nattes", "collées", "cornrows", "tresses", "feed-in"],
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
    motsCles: ["court", "coupe", "twa", "naturel"],
    illustration: { teinte: "ebene", coiffure: "coupe-courte", fond: "mint" },
  },
]

export function trouverCoiffure(slug: string) {
  return COIFFURES.find((c) => c.slug === slug)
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
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} h ${m}` : `${h} h`
}

export const LIBELLE_UNIVERS: Record<Univers, string> = { homme: "Homme", femme: "Femme" }
