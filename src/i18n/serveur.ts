import { notFound } from "next/navigation"
import { lang } from "next/root-params"

import { estLangue, type Langue } from "./config"
import { en } from "./dictionnaires/en"
import { fr } from "./dictionnaires/fr"

const DICTIONNAIRES = { fr, en }

/** Langue de la page en cours (lue dans l'adresse). */
export async function getLangue(): Promise<Langue> {
  const valeur = await lang()
  if (!estLangue(valeur)) notFound()
  return valeur
}

/** Textes de l'interface dans la langue de la page en cours. */
export async function getDictionnaire() {
  return DICTIONNAIRES[await getLangue()]
}

export function dictionnaire(langue: Langue) {
  return DICTIONNAIRES[langue]
}
