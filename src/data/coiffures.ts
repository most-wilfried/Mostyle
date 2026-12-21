/*
 * Coiffures d'exemple. Les prix sont des montants fictifs de main-d'œuvre,
 * affichés comme « indicatifs » et signalés comme exemples.
 */

import type { Specialite } from "@/data/services"
import type { Langue } from "@/i18n/config"

import PHOTOS from "./photos-coiffures.json"

export type Univers = "homme" | "femme"

/** Types de cheveux pour lesquels la coiffure convient. */
export type TypeCheveux = "crepus" | "frises" | "boucles" | "ondules" | "lisses"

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
  typesCheveux: TypeCheveux[]
  /** Mots tapés par les gens pour la trouver, noms locaux et anglais compris. */
  motsCles: string[]
  /** Textes en anglais (le français est dans nom, resume et entretien). */
  en: { nom: string; resume: string; entretien: string }
  /**
   * Photo sous licence, quand elle existe (sinon un cadre « photo à venir » est affiché).
   * Fichier dans public/coiffures/. Source, auteur et licence aussi notés dans docs/images.md.
   */
  photo?: PhotoCoiffure & { autres?: PhotoCoiffure[] }
  /** La coiffure comprend un travail de la barbe : la question sur la barbe est posée aussi aux coiffures pour femmes. */
  barbe?: boolean
}

export type PhotoCoiffure = { fichier: string; largeur: number; hauteur: number; auteur: string; source: string; lien: string; licence: string }

const LISTE: CoiffureExemple[] = [
  {
    slug: "degrade-americain",
    nom: "Dégradé américain",
    univers: "homme",
    duree: 45,
    prixMin: 1500,
    prixMax: 2500,
    typesCheveux: ["crepus", "frises", "ondules", "lisses"],
    resume: "Côtés très courts qui s'allongent vers le dessus, contours nets.",
    entretien: "Retouche des contours toutes les deux semaines.",
    motsCles: ["fade", "taper", "degrade", "dégradé", "court", "barbier", "fade", "taper", "skin fade"],
    en: { nom: "Skin fade", resume: "Very short sides that blend into a longer top, with sharp edges.", entretien: "Edge-up every two weeks." },
  },
  {
    slug: "waves",
    nom: "Waves",
    univers: "homme",
    duree: 60,
    prixMin: 2000,
    prixMax: 3000,
    typesCheveux: ["crepus", "frises"],
    resume: "Cheveux courts brossés en vagues régulières sur tout le crâne.",
    entretien: "Brossage quotidien et durag la nuit.",
    motsCles: ["waves", "vagues", "360", "brosse", "waves", "360"],
    en: { nom: "Waves", resume: "Short hair brushed into regular waves all over the head.", entretien: "Daily brushing and a durag at night." },
  },
  {
    slug: "twists-homme",
    nom: "Twists courts",
    univers: "homme",
    duree: 90,
    prixMin: 3000,
    prixMax: 5000,
    typesCheveux: ["crepus", "frises"],
    resume: "Petites vanilles sur le dessus, côtés plus courts.",
    entretien: "Hydratation deux fois par semaine, à refaire après trois semaines.",
    motsCles: ["twists", "vanilles", "torsades", "sponge", "twists", "sponge twists"],
    en: { nom: "Short twists", resume: "Small twists on top, shorter sides.", entretien: "Moisturise twice a week, redo after three weeks." },
  },
  {
    slug: "locks-homme",
    nom: "Locks",
    univers: "homme",
    duree: 240,
    prixMin: 8000,
    prixMax: 15000,
    typesCheveux: ["crepus", "frises"],
    resume: "Mèches nouées qui se forment avec le temps, départ ou entretien.",
    entretien: "Resserrage des racines toutes les quatre à six semaines.",
    motsCles: ["locks", "dreads", "dreadlocks", "locs", "locs", "dreads", "dreadlocks"],
    en: { nom: "Locs", resume: "Knotted strands that form over time, starter or maintenance.", entretien: "Root retwist every four to six weeks." },
  },
  {
    slug: "tresses-plaquees-homme",
    nom: "Tresses plaquées",
    univers: "homme",
    duree: 90,
    prixMin: 3000,
    prixMax: 5000,
    typesCheveux: ["crepus", "frises", "boucles"],
    resume: "Nattes collées au crâne, de l'avant vers l'arrière.",
    entretien: "Foulard la nuit, tient environ deux semaines.",
    motsCles: ["cornrows", "nattes", "tresses", "plaquées", "collées", "cornrows", "braids"],
    en: { nom: "Cornrows", resume: "Braids close to the scalp, from front to back.", entretien: "Scarf at night, lasts about two weeks." },
  },
  {
    slug: "afro-court",
    nom: "Afro court",
    univers: "homme",
    duree: 30,
    prixMin: 1000,
    prixMax: 2000,
    typesCheveux: ["crepus", "frises"],
    resume: "Volume naturel taillé de façon régulière, contours propres.",
    entretien: "Taille toutes les trois à quatre semaines.",
    motsCles: ["afro", "naturel", "court", "coupe", "afro", "natural", "short", "haircut"],
    en: { nom: "Short afro", resume: "Natural volume trimmed evenly, with clean edges.", entretien: "Trim every three to four weeks." },
  },
  {
    slug: "box-braids",
    nom: "Box braids",
    univers: "femme",
    duree: 300,
    prixMin: 8000,
    prixMax: 15000,
    typesCheveux: ["crepus", "frises", "boucles", "ondules", "lisses"],
    resume: "Tresses individuelles avec mèches, de taille moyenne.",
    entretien: "Tient six à huit semaines. Mèches non comprises.",
    motsCles: ["box braids", "tresses", "nattes", "mèches", "braids", "box braids", "braids", "extensions"],
    en: { nom: "Box braids", resume: "Individual braids with extensions, medium size.", entretien: "Lasts six to eight weeks. Extensions not included." },
  },
  {
    slug: "vanilles",
    nom: "Vanilles",
    univers: "femme",
    duree: 240,
    prixMin: 6000,
    prixMax: 12000,
    typesCheveux: ["crepus", "frises", "boucles"],
    resume: "Mèches torsadées à deux brins, souples et légères.",
    entretien: "Tient quatre à six semaines, hydratation des racines.",
    motsCles: ["vanilles", "twists", "torsades", "senegalese", "twists", "senegalese", "two-strand"],
    en: { nom: "Senegalese twists", resume: "Two-strand twisted extensions, soft and light.", entretien: "Lasts four to six weeks, moisturise the roots." },
  },
  {
    slug: "afro-volume",
    nom: "Afro naturel",
    univers: "femme",
    duree: 60,
    prixMin: 2500,
    prixMax: 4000,
    typesCheveux: ["crepus", "frises"],
    resume: "Cheveux naturels démêlés, mis en forme pour un grand volume.",
    entretien: "Hydratation régulière, coiffage à l'eau et au beurre de karité.",
    motsCles: ["afro", "naturel", "volume", "crépus", "afro", "natural", "volume", "kinky"],
    en: { nom: "Natural afro", resume: "Natural hair detangled and shaped for big volume.", entretien: "Regular moisturising, styling with water and shea butter." },
  },
  {
    slug: "chignon-haut",
    nom: "Chignon haut",
    univers: "femme",
    duree: 60,
    prixMin: 3000,
    prixMax: 6000,
    typesCheveux: ["crepus", "frises", "boucles", "ondules", "lisses"],
    resume: "Cheveux tirés et rassemblés en chignon sur le haut de la tête.",
    entretien: "Idéal pour un événement, se défait le soir même.",
    motsCles: ["chignon", "bun", "attaché", "mariage", "cérémonie", "bun", "updo", "wedding", "ceremony"],
    en: { nom: "High bun", resume: "Hair pulled up and gathered into a bun on top of the head.", entretien: "Ideal for an event, taken down the same evening." },
  },
  {
    slug: "tissage-lisse",
    nom: "Tissage lisse",
    univers: "femme",
    duree: 180,
    prixMin: 5000,
    prixMax: 10000,
    typesCheveux: ["crepus", "frises", "boucles"],
    resume: "Mèches lisses cousues sur une base de nattes, raie de côté.",
    entretien: "Tient quatre à six semaines. Mèches non comprises.",
    motsCles: ["tissage", "lisse", "weave", "mèches", "weave", "straight", "sew-in", "extensions"],
    en: { nom: "Straight weave", resume: "Straight extensions sewn onto braided base, side part.", entretien: "Lasts four to six weeks. Extensions not included." },
  },
  {
    slug: "nattes-collees",
    nom: "Nattes collées",
    univers: "femme",
    duree: 120,
    prixMin: 4000,
    prixMax: 8000,
    typesCheveux: ["crepus", "frises", "boucles"],
    resume: "Nattes plaquées terminées par deux longues tresses.",
    entretien: "Tient deux à trois semaines, foulard la nuit.",
    motsCles: ["nattes", "collées", "cornrows", "tresses", "feed-in", "cornrows", "feed-in", "braids"],
    en: { nom: "Feed-in braids", resume: "Cornrows finished with two long braids.", entretien: "Lasts two to three weeks, scarf at night." },
  },
  {
    slug: "coupe-courte-femme",
    nom: "Coupe courte",
    univers: "femme",
    duree: 45,
    prixMin: 2000,
    prixMax: 3500,
    typesCheveux: ["crepus", "frises"],
    resume: "Cheveux naturels courts, taillés pour dessiner le visage.",
    entretien: "Taille toutes les quatre semaines.",
    motsCles: ["court", "coupe", "twa", "naturel", "short", "haircut", "twa", "natural"],
    en: { nom: "Short cut", resume: "Short natural hair, shaped to frame the face.", entretien: "Trim every four weeks." },
  },
  {
    slug: "coupe-classique-raie",
    nom: "Coupe classique avec raie",
    univers: "homme",
    duree: 40,
    prixMin: 1500,
    prixMax: 3000,
    typesCheveux: ["ondules", "lisses"],
    resume: "Côtés courts, dessus plus long coiffé sur le côté, raie nette.",
    entretien: "Coupe toutes les trois à quatre semaines, un peu de cire le matin.",
    motsCles: ["classique", "raie", "side part", "gentleman"],
    en: { nom: "Classic side part", resume: "Short sides, longer top combed to the side, with a sharp part.", entretien: "Cut every three to four weeks, a little wax in the morning." },
  },
  {
    slug: "undercut",
    nom: "Undercut",
    univers: "homme",
    duree: 45,
    prixMin: 2000,
    prixMax: 3500,
    typesCheveux: ["ondules", "lisses"],
    resume: "Côtés et nuque très courts, dessus long ramené vers l'arrière.",
    entretien: "Retouche des côtés toutes les deux à trois semaines.",
    motsCles: ["undercut", "coiffé en arrière", "slick back"],
    en: { nom: "Undercut", resume: "Very short sides and back, long top swept back.", entretien: "Touch up the sides every two to three weeks." },
  },
  {
    slug: "quiff",
    nom: "Quiff",
    univers: "homme",
    duree: 45,
    prixMin: 2000,
    prixMax: 3500,
    typesCheveux: ["ondules", "lisses", "boucles"],
    resume: "Dégradé sur les côtés, volume relevé sur le devant.",
    entretien: "Séchage brosse et produit coiffant chaque matin.",
    motsCles: ["quiff", "pompadour", "volume", "banane"],
    en: { nom: "Quiff", resume: "Faded sides, lifted volume at the front.", entretien: "Blow-dry and styling product every morning." },
  },
  {
    slug: "coupe-texturee",
    nom: "Coupe courte texturée",
    univers: "homme",
    duree: 35,
    prixMin: 1500,
    prixMax: 2500,
    typesCheveux: ["ondules", "lisses", "boucles"],
    resume: "Coupe courte effilée avec une frange irrégulière.",
    entretien: "Coupe toutes les trois semaines, peu d'entretien.",
    motsCles: ["crop", "french crop", "texturée", "frange"],
    en: { nom: "Textured crop", resume: "Short layered cut with an uneven fringe.", entretien: "Cut every three weeks, low maintenance." },
  },
  {
    slug: "mi-longs-ondules-homme",
    nom: "Cheveux mi-longs ondulés",
    univers: "homme",
    duree: 40,
    prixMin: 2000,
    prixMax: 3500,
    typesCheveux: ["ondules", "boucles"],
    resume: "Longueurs jusqu'au menton, ondulations naturelles, raie au milieu.",
    entretien: "Soin hydratant, coupe des pointes toutes les six semaines.",
    motsCles: ["mi-longs", "ondulés", "surfeur", "flow"],
    en: { nom: "Medium-length wavy hair", resume: "Chin-length hair, natural waves, middle part.", entretien: "Moisturising care, trim the ends every six weeks." },
  },
  {
    slug: "barbe-taillee",
    nom: "Coupe courte et barbe taillée",
    univers: "homme",
    duree: 50,
    prixMin: 2500,
    prixMax: 4000,
    typesCheveux: ["crepus", "frises", "ondules", "lisses"],
    resume: "Coupe classique courte avec une barbe dessinée et taillée.",
    entretien: "Taille de la barbe chaque semaine.",
    motsCles: ["barbe", "taille de barbe", "contours", "beard"],
    barbe: true,
    en: { nom: "Short cut and trimmed beard", resume: "Short classic cut with a shaped, trimmed beard.", entretien: "Beard trim every week." },
  },
  {
    slug: "coupe-tondeuse",
    nom: "Coupe à la tondeuse",
    univers: "homme",
    duree: 20,
    prixMin: 1000,
    prixMax: 1500,
    typesCheveux: ["crepus", "frises", "ondules", "lisses"],
    resume: "Cheveux coupés très court et réguliers, à la tondeuse.",
    entretien: "Repasser la tondeuse toutes les deux semaines.",
    motsCles: ["tondeuse", "buzz cut", "ras", "court"],
    en: { nom: "Buzz cut", resume: "Hair clipped very short and even.", entretien: "Clip again every two weeks." },
  },
  {
    slug: "chignon-homme",
    nom: "Chignon homme",
    univers: "homme",
    duree: 20,
    prixMin: 1000,
    prixMax: 2000,
    typesCheveux: ["ondules", "lisses", "boucles", "frises"],
    resume: "Cheveux longs rassemblés en chignon sur le haut de la tête.",
    entretien: "Cheveux longs à entretenir, pointes coupées tous les deux mois.",
    motsCles: ["man bun", "chignon", "cheveux longs"],
    en: { nom: "Man bun", resume: "Long hair gathered into a bun on top of the head.", entretien: "Long hair to care for, ends trimmed every two months." },
  },
  {
    slug: "degrade-motif",
    nom: "Dégradé avec motif",
    univers: "homme",
    duree: 60,
    prixMin: 2500,
    prixMax: 4000,
    typesCheveux: ["crepus", "frises"],
    resume: "Dégradé net avec un motif dessiné à la tondeuse sur le côté.",
    entretien: "Motif à redessiner toutes les deux semaines.",
    motsCles: ["motif", "design", "dessin", "hair tattoo", "fade"],
    en: { nom: "Fade with design", resume: "Sharp fade with a pattern clipped on the side.", entretien: "Redraw the design every two weeks." },
  },
  {
    slug: "coupe-brosse",
    nom: "Coupe en brosse",
    univers: "homme",
    duree: 30,
    prixMin: 1500,
    prixMax: 2500,
    typesCheveux: ["crepus", "frises", "lisses"],
    resume: "Cheveux courts dressés sur le dessus, côtés courts.",
    entretien: "Coupe toutes les trois semaines, gel ou cire.",
    motsCles: ["brosse", "flat top", "courte"],
    en: { nom: "Brush cut", resume: "Short hair standing up on top, short sides.", entretien: "Cut every three weeks, gel or wax." },
  },
  {
    slug: "boucles-courtes-homme",
    nom: "Boucles courtes",
    univers: "homme",
    duree: 35,
    prixMin: 1500,
    prixMax: 3000,
    typesCheveux: ["boucles", "frises"],
    resume: "Boucles naturelles gardées courtes et régulières.",
    entretien: "Crème pour boucles, coupe toutes les quatre semaines.",
    motsCles: ["boucles", "curly", "frisé", "court"],
    en: { nom: "Short curls", resume: "Natural curls kept short and even.", entretien: "Curl cream, cut every four weeks." },
  },
  {
    slug: "carre",
    nom: "Carré",
    univers: "femme",
    duree: 45,
    prixMin: 3000,
    prixMax: 5000,
    typesCheveux: ["lisses", "ondules"],
    resume: "Coupe droite au niveau du menton, raie sur le côté.",
    entretien: "Coupe des pointes toutes les six semaines.",
    motsCles: ["carré", "bob", "coupe courte"],
    en: { nom: "Bob", resume: "Straight cut at chin level, side part.", entretien: "Trim the ends every six weeks." },
  },
  {
    slug: "longs-lisses",
    nom: "Cheveux longs lisses",
    univers: "femme",
    duree: 60,
    prixMin: 3000,
    prixMax: 6000,
    typesCheveux: ["lisses", "ondules"],
    resume: "Longueurs lisses et brillantes, raie au milieu.",
    entretien: "Soin nourrissant, coupe des pointes tous les deux mois.",
    motsCles: ["longs", "lisses", "straight", "brushing"],
    en: { nom: "Long straight hair", resume: "Sleek, shiny lengths with a middle part.", entretien: "Nourishing care, trim the ends every two months." },
  },
  {
    slug: "boucles-naturelles",
    nom: "Boucles naturelles",
    univers: "femme",
    duree: 60,
    prixMin: 3000,
    prixMax: 6000,
    typesCheveux: ["boucles", "frises"],
    resume: "Boucles définies et volumineuses, coupées pour garder leur forme.",
    entretien: "Méthode sans sulfate, crème coiffante, diffuseur.",
    motsCles: ["boucles", "curly", "frisés", "volume"],
    en: { nom: "Natural curls", resume: "Defined, voluminous curls, cut to keep their shape.", entretien: "Sulfate-free routine, styling cream, diffuser." },
  },
  {
    slug: "queue-de-cheval",
    nom: "Queue-de-cheval haute",
    univers: "femme",
    duree: 30,
    prixMin: 1500,
    prixMax: 3000,
    typesCheveux: ["lisses", "ondules", "boucles", "frises"],
    resume: "Cheveux tirés en queue-de-cheval haute et lisse.",
    entretien: "Se défait le soir, élastique sans métal.",
    motsCles: ["queue de cheval", "ponytail", "attaché"],
    en: { nom: "High ponytail", resume: "Hair pulled into a sleek high ponytail.", entretien: "Taken down in the evening, metal-free hair tie." },
  },
  {
    slug: "tresse-classique",
    nom: "Tresse classique",
    univers: "femme",
    duree: 30,
    prixMin: 1500,
    prixMax: 3000,
    typesCheveux: ["lisses", "ondules", "boucles", "frises"],
    resume: "Une tresse à trois brins posée sur l'épaule.",
    entretien: "Tient un à deux jours.",
    motsCles: ["tresse", "natte", "braid", "épaule"],
    en: { nom: "Classic braid", resume: "A three-strand braid resting on the shoulder.", entretien: "Lasts one to two days." },
  },
  {
    slug: "pixie",
    nom: "Coupe pixie",
    univers: "femme",
    duree: 45,
    prixMin: 2500,
    prixMax: 4500,
    typesCheveux: ["lisses", "ondules"],
    resume: "Coupe très courte avec une mèche longue sur le côté.",
    entretien: "Coupe toutes les quatre à cinq semaines.",
    motsCles: ["pixie", "courte", "garçonne"],
    en: { nom: "Pixie cut", resume: "Very short cut with a long side-swept fringe.", entretien: "Cut every four to five weeks." },
  },
  {
    slug: "frange",
    nom: "Cheveux longs avec frange",
    univers: "femme",
    duree: 45,
    prixMin: 3000,
    prixMax: 5000,
    typesCheveux: ["lisses", "ondules"],
    resume: "Longueurs droites et frange épaisse au-dessus des sourcils.",
    entretien: "Recouper la frange toutes les trois semaines.",
    motsCles: ["frange", "bangs", "longs"],
    en: { nom: "Long hair with bangs", resume: "Straight lengths and a thick fringe above the eyebrows.", entretien: "Trim the fringe every three weeks." },
  },
  {
    slug: "knotless-braids",
    nom: "Knotless braids",
    univers: "femme",
    duree: 360,
    prixMin: 10000,
    prixMax: 18000,
    typesCheveux: ["crepus", "frises", "boucles"],
    resume: "Tresses sans nœud à la racine, plus légères et moins tirées.",
    entretien: "Tient six à huit semaines. Mèches non comprises.",
    motsCles: ["knotless", "tresses", "sans noeud", "braids"],
    en: { nom: "Knotless braids", resume: "Braids without a knot at the root, lighter and less tight.", entretien: "Lasts six to eight weeks. Extensions not included." },
  },
  {
    slug: "tresses-fulani",
    nom: "Tresses Fulani",
    univers: "femme",
    duree: 240,
    prixMin: 8000,
    prixMax: 14000,
    typesCheveux: ["crepus", "frises", "boucles"],
    resume: "Nattes collées vers l'arrière et longues tresses sur les côtés.",
    entretien: "Tient quatre à six semaines. Mèches non comprises.",
    motsCles: ["fulani", "tresses", "nattes", "perles"],
    en: { nom: "Fulani braids", resume: "Cornrows going back with long braids on the sides.", entretien: "Lasts four to six weeks. Extensions not included." },
  },
  {
    slug: "locks-femme",
    nom: "Locks",
    univers: "femme",
    duree: 240,
    prixMin: 8000,
    prixMax: 15000,
    typesCheveux: ["crepus", "frises"],
    resume: "Locks longues, départ ou entretien, coiffées libres ou attachées.",
    entretien: "Resserrage des racines toutes les quatre à six semaines.",
    motsCles: ["locks", "locs", "dreads"],
    en: { nom: "Locs", resume: "Long locs, starter or maintenance, worn loose or tied.", entretien: "Root retwist every four to six weeks." },
  },
  {
    slug: "ondulations",
    nom: "Ondulations mi-longues",
    univers: "femme",
    duree: 60,
    prixMin: 3000,
    prixMax: 5000,
    typesCheveux: ["ondules", "lisses"],
    resume: "Cheveux mi-longs ondulés, effet naturel et léger.",
    entretien: "Spray texturisant, coupe toutes les six semaines.",
    motsCles: ["ondulations", "waves", "beach waves", "mi-longs"],
    en: { nom: "Medium-length waves", resume: "Wavy medium-length hair, light and natural.", entretien: "Texturising spray, cut every six weeks." },
  },
  {
    slug: "brushing",
    nom: "Brushing lissé",
    univers: "femme",
    duree: 60,
    prixMin: 2500,
    prixMax: 5000,
    typesCheveux: ["crepus", "frises", "boucles", "ondules"],
    resume: "Cheveux lissés au sèche-cheveux et à la brosse, effet brillant.",
    entretien: "Tient jusqu'au prochain lavage.",
    motsCles: ["brushing", "lissage", "blow out", "silk press"],
    en: { nom: "Blow-out", resume: "Hair straightened with a dryer and brush, glossy finish.", entretien: "Lasts until the next wash." },
  },
  {
    slug: "chignon-bas",
    nom: "Chignon bas",
    univers: "femme",
    duree: 45,
    prixMin: 2500,
    prixMax: 5000,
    typesCheveux: ["crepus", "frises", "boucles", "ondules", "lisses"],
    resume: "Chignon élégant posé sur la nuque.",
    entretien: "Idéal pour un mariage ou un entretien.",
    motsCles: ["chignon bas", "mariage", "élégant", "low bun"],
    en: { nom: "Low bun", resume: "An elegant bun resting at the nape.", entretien: "Ideal for a wedding or a job interview." },
  },
  {
    slug: "queue-cheveux-crepus",
    nom: "Queue-de-cheval sur cheveux crépus",
    univers: "femme",
    duree: 40,
    prixMin: 2000,
    prixMax: 4000,
    typesCheveux: ["crepus", "frises"],
    resume: "Cheveux naturels lissés vers l'arrière et attachés en queue-de-cheval.",
    entretien: "Gel et foulard pour garder les bords nets.",
    motsCles: ["queue de cheval", "puff", "naturel", "ponytail"],
    en: { nom: "Ponytail on kinky hair", resume: "Natural hair smoothed back into a ponytail.", entretien: "Gel and a scarf to keep edges neat." },
  },
  {
    slug: "twist-out",
    nom: "Twist-out",
    univers: "femme",
    duree: 90,
    prixMin: 3000,
    prixMax: 5000,
    typesCheveux: ["crepus", "frises"],
    resume: "Vanilles défaites pour obtenir des boucles définies et du volume.",
    entretien: "Refaire les vanilles le soir pour garder la définition.",
    motsCles: ["twist out", "boucles", "naturel", "définition"],
    en: { nom: "Twist-out", resume: "Unravelled twists for defined curls and volume.", entretien: "Retwist at night to keep the definition." },
  },
  {
    slug: "couronne-tresses",
    nom: "Couronne de tresses",
    univers: "femme",
    duree: 60,
    prixMin: 3000,
    prixMax: 6000,
    typesCheveux: ["crepus", "frises", "boucles", "ondules", "lisses"],
    resume: "Tresses relevées autour de la tête comme une couronne.",
    entretien: "Tient deux à trois jours, idéal pour une cérémonie.",
    motsCles: ["couronne", "tresses", "cérémonie", "crown braid"],
    en: { nom: "Crown braid", resume: "Braids pinned up around the head like a crown.", entretien: "Lasts two to three days, ideal for a ceremony." },
  },
  {
    slug: "bantu-knots",
    nom: "Bantu knots",
    univers: "femme",
    duree: 90,
    prixMin: 3000,
    prixMax: 6000,
    typesCheveux: ["crepus", "frises", "boucles"],
    resume: "Petits chignons enroulés sur tout le crâne, avec des raies nettes.",
    entretien: "Tient une à deux semaines ; une fois défaits, ils donnent de belles boucles.",
    motsCles: ["bantu knots", "chignons", "nœuds", "zulu knots"],
    en: { nom: "Bantu knots", resume: "Small coiled knots all over the head, with sharp parts.", entretien: "Lasts one to two weeks; once undone, they leave defined curls." },
  },
  {
    slug: "tresses-perles",
    nom: "Tresses courtes avec perles",
    univers: "femme",
    duree: 240,
    prixMin: 7000,
    prixMax: 12000,
    typesCheveux: ["crepus", "frises", "boucles"],
    resume: "Tresses mi-courtes décorées de perles et de cauris.",
    entretien: "Tient quatre à six semaines. Perles et mèches non comprises.",
    motsCles: ["perles", "cauris", "tresses", "beads", "bob braids"],
    en: { nom: "Short braids with beads", resume: "Medium-short braids decorated with beads and cowrie shells.", entretien: "Lasts four to six weeks. Beads and extensions not included." },
  },
]

/*
 * Ordre d'affichage : chaque univers commence par des cheveux variés,
 * avec photo, pour que la page d'accueil montre des peaux et des cheveux variés.
 */
const EN_TETE = ["degrade-americain", "boucles-courtes-homme", "twists-homme", "waves", "box-braids", "boucles-naturelles", "afro-volume", "knotless-braids"]
const avecPhoto = (c: CoiffureExemple): CoiffureExemple => {
  const photo = (PHOTOS as Record<string, CoiffureExemple["photo"]>)[c.slug]
  return photo ? { ...c, photo } : c
}
export const COIFFURES: CoiffureExemple[] = [
  ...EN_TETE.map((slug) => LISTE.find((c) => c.slug === slug)!),
  ...LISTE.filter((c) => !EN_TETE.includes(c.slug)),
].map(avecPhoto)

export const LIBELLES_TYPES_CHEVEUX: Record<TypeCheveux, { fr: string; en: string }> = {
  crepus: { fr: "Crépus", en: "Kinky" },
  frises: { fr: "Frisés", en: "Coily" },
  boucles: { fr: "Bouclés", en: "Curly" },
  ondules: { fr: "Ondulés", en: "Wavy" },
  lisses: { fr: "Lisses", en: "Straight" },
}

/** Coiffures avec leurs textes dans la langue demandée. */
export function coiffuresEn(langue: Langue): CoiffureExemple[] {
  if (langue === "fr") return COIFFURES
  return COIFFURES.map((c) => ({ ...c, nom: c.en.nom, resume: c.en.resume, entretien: c.en.entretien }))
}

/**
 * Spécialité à chercher chez les professionnel(le)s pour chaque coiffure :
 * « Trouver un(e) professionnel(le) » montre d'abord les personnes qui la pratiquent.
 */
const SPECIALITE_COIFFURE: Partial<Record<string, Specialite>> = {
  "box-braids": "tresses",
  "tresses-plaquees-homme": "tresses",
  "nattes-collees": "tresses",
  "tresse-classique": "tresses",
  "knotless-braids": "tresses",
  "tresses-fulani": "tresses",
  "couronne-tresses": "tresses",
  "tresses-perles": "tresses",
  "twists-homme": "vanilles-twists",
  vanilles: "vanilles-twists",
  "twist-out": "vanilles-twists",
  "bantu-knots": "vanilles-twists",
  "locks-homme": "locks",
  "locks-femme": "locks",
  "tissage-lisse": "tissages-perruques",
  "afro-volume": "cheveux-naturels",
  "boucles-naturelles": "cheveux-naturels",
  "queue-cheveux-crepus": "cheveux-naturels",
  "longs-lisses": "lissage-defrisage",
  brushing: "lissage-defrisage",
  "coupe-courte-femme": "coupes-femme",
  carre: "coupes-femme",
  pixie: "coupes-femme",
  frange: "coupes-femme",
  "chignon-haut": "coiffure-evenement",
  "chignon-bas": "coiffure-evenement",
  "degrade-americain": "degrades",
  waves: "degrades",
  "coupe-tondeuse": "degrades",
  "degrade-motif": "contours-motifs",
  "barbe-taillee": "barbe",
}

export const specialiteDeCoiffure = (slug: string): Specialite | null => SPECIALITE_COIFFURE[slug] ?? null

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
