"use client"

import { useState, type FormEvent } from "react"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { useLangue } from "@/i18n/client"

import { definirRecherche } from "./recherche"

/*
 * Recherche de la première section. Sans JavaScript, elle mène au catalogue.
 * Avec JavaScript, elle filtre la grille « Coiffures à découvrir » et y conduit.
 */
export function RechercheHero() {
  const [valeur, setValeur] = useState("")
  const { langue, t } = useLangue()

  function chercher(texte: string) {
    definirRecherche(texte)
    const cible = document.getElementById("coiffures")
    cible?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
    document.getElementById("titre-coiffures")?.focus({ preventScroll: true })
  }

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    chercher(valeur)
  }

  return (
    <div>
      <form action={lien(langue, "/coiffures")} method="get" role="search" onSubmit={envoyer} className="relative flex items-center rounded-2xl border border-input bg-card p-1.5 shadow-soft focus-within:ring-4 focus-within:ring-ring/20">
        <label htmlFor="recherche-coiffure" className="sr-only">
          {t.hero.rechercheLabel}
        </label>
        <SearchIcon aria-hidden="true" className="ml-3 size-5 shrink-0 text-muted-foreground" />
        <input
          id="recherche-coiffure"
          name="q"
          type="search"
          value={valeur}
          onChange={(e) => setValeur(e.target.value)}
          placeholder={t.hero.recherchePlaceholder}
          autoComplete="off"
          enterKeyHint="search"
          className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" className="shrink-0">
          {t.hero.rechercher}
        </Button>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1 text-[0.875rem] text-muted-foreground">
        <span className="mr-1">{t.hero.populaires}</span>
        {t.hero.suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setValeur(s)
              chercher(s)
            }}
            className="inline-flex min-h-11 items-center rounded-full px-2.5 font-medium text-accent-strong underline-offset-4 hover:bg-secondary hover:underline"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
