"use client"

import { createContext, useContext, type ComponentProps, type ReactNode } from "react"
import Link from "next/link"

import { lien, type Langue } from "./config"
import type { Dictionnaire } from "./dictionnaires/fr"

const ContexteLangue = createContext<{ langue: Langue; t: Dictionnaire } | null>(null)

/* Donne la langue et les textes aux composants qui tournent dans le navigateur. */
export function FournisseurLangue({ langue, t, children }: { langue: Langue; t: Dictionnaire; children: ReactNode }) {
  return <ContexteLangue.Provider value={{ langue, t }}>{children}</ContexteLangue.Provider>
}

export function useLangue() {
  const valeur = useContext(ContexteLangue)
  if (!valeur) throw new Error("useLangue doit être utilisé dans <FournisseurLangue>.")
  return valeur
}

/** Lien interne qui garde la langue : `/coiffures` devient `/en/coiffures` en anglais. */
export function LienLocal({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const { langue } = useLangue()
  return <Link href={lien(langue, href)} {...props} />
}
