"use client"

import { useSyncExternalStore } from "react"

/*
 * Petite mémoire partagée entre la recherche de la première section
 * et la grille des coiffures, sur la page d'accueil.
 */
let requete = ""
const abonnes = new Set<() => void>()

export function definirRecherche(valeur: string) {
  requete = valeur
  abonnes.forEach((f) => f())
}

function sAbonner(f: () => void) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

export function useRecherche() {
  return useSyncExternalStore(
    sAbonner,
    () => requete,
    () => ""
  )
}
