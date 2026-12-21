/*
 * Prestations proposées sur Mostyle. Un professionnel peut en cocher plusieurs.
 * Les noms et descriptions sont dans les dictionnaires (t.services), pour le français et l'anglais.
 */

export const SERVICES = [
  "coiffure",
  "barbier",
  "manucure",
  "pedicure",
  "ongles",
  "maquillage",
  "microblading",
  "cils",
  "soins-visage",
  "epilation",
  "massage",
] as const

export type Service = (typeof SERVICES)[number]

/**
 * Essai par simulation, prestation par prestation :
 * - « demonstration » : visible aujourd'hui avec des illustrations ;
 * - « a-venir » : prévu, pas encore disponible ;
 * - absent : pas d'essai prévu.
 */
export const ESSAI_SERVICE: Partial<Record<Service, "demonstration" | "a-venir">> = {
  coiffure: "demonstration",
  barbier: "demonstration",
  ongles: "demonstration",
  manucure: "demonstration",
  maquillage: "a-venir",
  microblading: "a-venir",
  cils: "a-venir",
}

/** Où le professionnel travaille. */
export type Deplacement = "salon" | "domicile" | "les-deux"

export const DEPLACEMENTS: Deplacement[] = ["salon", "domicile", "les-deux"]

export const estService = (v: string | null | undefined): v is Service => !!v && (SERVICES as readonly string[]).includes(v)

/** Le professionnel reçoit-il au salon ? Se déplace-t-il chez le client ? */
export const recoitAuSalon = (d: Deplacement) => d !== "domicile"
export const seDeplace = (d: Deplacement) => d !== "salon"

/** Vues d'une photo de réalisation ou d'un essai. */
export const VUES = ["face", "profil-gauche", "profil-droit", "dos", "dessus", "main", "pied"] as const
export type Vue = (typeof VUES)[number]
export const estVue = (v: string): v is Vue => (VUES as readonly string[]).includes(v)

/**
 * Vues attendues selon la prestation :
 * - coiffure et barbier : 5 vues (face, deux profils, dos, dessus) pour bien apprécier le volume ;
 * - ongles et manucure : une main ; pédicure : un pied ;
 * - maquillage, sourcils, cils, soins : le visage de face.
 * La première vue est obligatoire (photo principale).
 */
export function vuesPour(service: Service): Vue[] {
  if (service === "coiffure" || service === "barbier") return ["face", "profil-gauche", "profil-droit", "dos", "dessus"]
  if (service === "manucure" || service === "ongles") return ["main"]
  if (service === "pedicure") return ["pied"]
  return ["face"]
}

/**
 * Spécialités, prestation par prestation (facultatives, plusieurs possibles).
 * Elles servent à montrer d'abord les bonnes personnes : une demande de tresses va d'abord à qui fait des tresses.
 * Chaque clé est unique sur tout le site ; les noms sont dans les dictionnaires (t.specialites).
 */
export const SPECIALITES = {
  coiffure: ["tresses", "vanilles-twists", "locks", "tissages-perruques", "cheveux-naturels", "lissage-defrisage", "coupes-femme", "coiffure-evenement"],
  barbier: ["degrades", "contours-motifs", "barbe", "rasage", "coupe-enfant"],
  manucure: ["vernis-classique", "semi-permanent", "soin-mains"],
  pedicure: ["soin-pieds", "vernis-pieds", "pieds-abimes"],
  ongles: ["gel", "capsules", "resine-acrylique", "nail-art", "french"],
  maquillage: ["maquillage-jour", "maquillage-soiree", "maquillage-mariee", "maquillage-shooting"],
  microblading: ["microblading", "microshading", "sourcils-fil", "teinture-sourcils", "restructuration-sourcils"],
  cils: ["extensions-cil-a-cil", "volume-russe", "rehaussement-cils", "teinture-cils"],
  "soins-visage": ["nettoyage-visage", "anti-taches", "hydratation", "soin-acne"],
  epilation: ["epilation-cire", "epilation-fil", "epilation-sucre"],
  massage: ["massage-relaxant", "massage-sportif", "massage-prenatal", "gommage-corps"],
} as const satisfies Record<Service, readonly string[]>

export type Specialite = (typeof SPECIALITES)[Service][number]

const TOUTES_SPECIALITES = new Set<string>(Object.values(SPECIALITES).flat())
export const estSpecialite = (v: string | null | undefined): v is Specialite => !!v && TOUTES_SPECIALITES.has(v)

/** Garde seulement les spécialités connues qui appartiennent aux prestations choisies. */
export function specialitesValides(choix: string[], services: readonly string[]): Specialite[] {
  const permises = new Set<string>(services.filter(estService).flatMap((s) => SPECIALITES[s]))
  return [...new Set(choix)].filter((s): s is Specialite => estSpecialite(s) && permises.has(s))
}

/** Spécialités connues, dans l'ordre de la liste (pour un affichage stable). */
export function specialitesOrdonnees(liste: readonly string[]): Specialite[] {
  return (Object.values(SPECIALITES).flat() as Specialite[]).filter((s) => liste.includes(s))
}

/** La prestation à laquelle une spécialité appartient. */
export function serviceDeSpecialite(s: Specialite): Service {
  return SERVICES.find((service) => (SPECIALITES[service] as readonly string[]).includes(s))!
}
