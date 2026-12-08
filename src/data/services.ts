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
  ongles: "a-venir",
  manucure: "a-venir",
  maquillage: "a-venir",
  microblading: "a-venir",
}

/** Où le professionnel travaille. */
export type Deplacement = "salon" | "domicile" | "les-deux"

export const DEPLACEMENTS: Deplacement[] = ["salon", "domicile", "les-deux"]

export const estService = (v: string | null | undefined): v is Service => !!v && (SERVICES as readonly string[]).includes(v)

/** Le professionnel reçoit-il au salon ? Se déplace-t-il chez le client ? */
export const recoitAuSalon = (d: Deplacement) => d !== "domicile"
export const seDeplace = (d: Deplacement) => d !== "salon"
