/*
 * Photos de démonstration (accueil, essai rapide, page Essai, univers).
 * - public/demo/ : paires avant / après de la même personne, signalées « Photo d'exemple » sur le site, sans crédit affiché.
 * - public/coiffures/ : photos du catalogue (licence Unsplash).
 * Liste et format : docs/images-demo.md.
 */

import PHOTOS from "./photos-coiffures.json"

export type FichePhoto = { chemin: string; largeur: number; hauteur: number; auteur: string; source: string }

const CATALOGUE: FichePhoto[] = Object.values(PHOTOS)
  .flatMap((p) => [p, ...("autres" in p ? p.autres : [])])
  .map((p) => ({ chemin: `/coiffures/${p.fichier}`, largeur: p.largeur, hauteur: p.hauteur, auteur: p.auteur, source: p.source }))

/** Une photo de public/coiffures/ (« box-braids.jpg ») ou de public/demo/ (« demo/femme-afro.jpg »). */
export function fichePhoto(fichier: string): FichePhoto {
  if (fichier.startsWith("demo/")) return { chemin: `/${fichier}`, largeur: 1161, hauteur: 1355, auteur: "", source: "" }
  const photo = CATALOGUE.find((p) => p.chemin === `/coiffures/${fichier}`)
  if (!photo) throw new Error(`Photo inconnue : ${fichier}`)
  return photo
}

/** Crédits de plusieurs photos, sans répéter le même auteur. */
export function credits(...fichiers: string[]) {
  const fiches = fichiers.map(fichePhoto)
  const auteurs = [...new Set(fiches.map((f) => f.auteur).filter(Boolean))]
  const sources = [...new Set(fiches.map((f) => f.source).filter(Boolean))]
  return [...auteurs, ...sources].join(" · ")
}

/** Avant / après de l'accueil. */
export const HERO_DEMO = { avant: "demo/femme-avant.jpg", apres: "demo/femme-afro.jpg", coiffure: "afro-volume" }

/** Essai rapide : une personne de départ, puis quatre coiffures du catalogue. */
export const MODELES_DEMO = [
  {
    id: "femme",
    avant: "demo/femme-avant.jpg",
    depart: "chignon-bas",
    propositions: [
      { coiffure: "afro-volume", fichier: "demo/femme-afro.jpg" },
      { coiffure: "box-braids", fichier: "demo/femme-box-braids.jpg" },
      { coiffure: "knotless-braids", fichier: "demo/femme-knotless.jpg" },
      { coiffure: "chignon-haut", fichier: "demo/femme-chignon.jpg" },
    ],
  },
  {
    id: "homme",
    avant: "demo/homme-avant.jpg",
    depart: "boucles-courtes-homme",
    propositions: [
      { coiffure: "degrade-americain", fichier: "demo/homme-degrade.jpg" },
      { coiffure: "waves", fichier: "demo/homme-waves.jpg" },
      { coiffure: "twists-homme", fichier: "demo/homme-twists.jpg" },
      { coiffure: "barbe-taillee", fichier: "demo/homme-barbe.jpg" },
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
