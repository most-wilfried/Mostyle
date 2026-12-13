/*
 * Photos de démonstration (accueil, essai rapide, univers).
 * Pour l'instant, ce sont des photos du catalogue (licence Unsplash).
 * Elles seront remplacées par des paires avant / après de la même personne : voir docs/images-demo.md.
 */

import type { PhotoCoiffure } from "./coiffures"
import PHOTOS from "./photos-coiffures.json"

const TOUTES: PhotoCoiffure[] = Object.values(PHOTOS).flatMap((p) => [p, ...("autres" in p ? p.autres : [])])

/** Fiche (taille, auteur, source) d'une photo de public/coiffures/. */
export function fichePhoto(fichier: string): PhotoCoiffure {
  const photo = TOUTES.find((p) => p.fichier === fichier)
  if (!photo) throw new Error(`Photo inconnue : ${fichier}`)
  return photo
}

/** Avant / après de l'accueil. */
export const HERO_DEMO = { avant: "boucles-naturelles-2.jpg", apres: "afro-volume-2.jpg", coiffure: "afro-volume" }

/** Essai rapide : une personne de départ, puis quatre coiffures du catalogue. */
export const MODELES_DEMO = [
  {
    id: "femme",
    avant: "boucles-naturelles-2.jpg",
    depart: "boucles-naturelles",
    propositions: [
      { coiffure: "afro-volume", fichier: "afro-volume-2.jpg" },
      { coiffure: "box-braids", fichier: "box-braids.jpg" },
      { coiffure: "knotless-braids", fichier: "knotless-braids-3.jpg" },
      { coiffure: "chignon-haut", fichier: "chignon-haut-3.jpg" },
    ],
  },
  {
    id: "homme",
    avant: "boucles-courtes-homme.jpg",
    depart: "boucles-courtes-homme",
    propositions: [
      { coiffure: "degrade-americain", fichier: "degrade-americain.jpg" },
      { coiffure: "waves", fichier: "waves.jpg" },
      { coiffure: "twists-homme", fichier: "twists-homme.jpg" },
      { coiffure: "barbe-taillee", fichier: "barbe-taillee.jpg" },
    ],
  },
] as const

/** Trois photos par univers, sur l'accueil. */
export const UNIVERS_DEMO = {
  homme: [
    { coiffure: "degrade-americain", fichier: "degrade-americain.jpg" },
    { coiffure: "waves", fichier: "waves.jpg" },
    { coiffure: "boucles-courtes-homme", fichier: "boucles-courtes-homme-2.jpg" },
  ],
  femme: [
    { coiffure: "box-braids", fichier: "box-braids.jpg" },
    { coiffure: "chignon-haut", fichier: "chignon-haut-2.jpg" },
    { coiffure: "vanilles", fichier: "vanilles.jpg" },
  ],
} as const
