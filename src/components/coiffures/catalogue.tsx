"use client"

import { useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { coiffuresEn, rechercherCoiffures, type Univers } from "@/data/coiffures"

import { useJaimes } from "./jaimes"
import { LienLocal, useLangue } from "@/i18n/client"
import { lien } from "@/i18n/config"
import { cn } from "@/lib/utils"

import { CarteCoiffure } from "./carte-coiffure"

/* Catalogue : la recherche et le filtre sont gardés dans l'adresse (partageable). */
export function Catalogue() {
  const params = useSearchParams()
  const router = useRouter()
  const chemin = usePathname()
  const { langue, t } = useLangue()
  const p = t.pages.coiffures
  const FILTRES: { valeur: Univers | "toutes"; label: string }[] = [
    { valeur: "toutes", label: t.coiffures.toutes },
    { valeur: "homme", label: t.coiffures.homme },
    { valeur: "femme", label: t.coiffures.femme },
  ]
  const q = params.get("q") ?? ""
  const univers = (params.get("univers") === "homme" || params.get("univers") === "femme" ? params.get("univers") : "toutes") as Univers | "toutes"

  const trier = useJaimes()?.trier
  const resultats = useMemo(() => {
    const toutes = coiffuresEn(langue)
    const base = univers === "toutes" ? toutes : toutes.filter((c) => c.univers === univers)
    const trouvees = rechercherCoiffures(base, q)
    // Sans recherche : les plus aimées d'abord.
    return !q && trier ? trier(trouvees) : trouvees
  }, [q, univers, langue, trier])

  function changer(cle: "q" | "univers", valeur: string) {
    const suivants = new URLSearchParams(params.toString())
    if (!valeur || valeur === "toutes") suivants.delete(cle)
    else suivants.set(cle, valeur)
    const texte = suivants.toString()
    router.replace(texte ? `${chemin}?${texte}` : chemin, { scroll: false })
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <form
          role="search"
          action={lien(langue, "/coiffures")}
          onSubmit={(e) => {
            e.preventDefault()
            changer("q", String(new FormData(e.currentTarget).get("q") ?? "").trim())
          }}
          className="flex w-full max-w-lg items-center rounded-2xl border border-input bg-card p-1.5 shadow-soft focus-within:ring-4 focus-within:ring-ring/20"
        >
          <label htmlFor="catalogue-q" className="sr-only">
            {t.hero.rechercheLabel}
          </label>
          <SearchIcon aria-hidden="true" className="ml-3 size-5 shrink-0 text-muted-foreground" />
          <input key={q} id="catalogue-q" name="q" type="search" defaultValue={q} placeholder={p.placeholder} className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground" />
          <Button type="submit" className="max-[380px]:px-3">
            {t.hero.rechercher}
          </Button>
        </form>
        <div role="group" aria-label={t.coiffures.filtrer} className="flex gap-1 self-start rounded-2xl border border-border bg-card p-1 shadow-soft">
          {FILTRES.map((f) => (
            <button
              key={f.valeur}
              type="button"
              aria-pressed={univers === f.valeur}
              onClick={() => changer("univers", f.valeur)}
              className={cn(
                "min-h-11 rounded-xl px-4 text-[0.9375rem] font-semibold transition-colors",
                univers === f.valeur ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="mt-5 text-[0.9375rem] text-muted-foreground">
        {resultats.length} {resultats.length > 1 ? p.coiffuresPluriel : p.coiffure}
        {q ? ` ${t.coiffures.pour} « ${q} »` : ""} · {p.prixExemple}
      </p>

      {resultats.length > 0 ? (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {resultats.map((c) => (
            <li key={c.slug}>
              <CarteCoiffure coiffure={c} className="h-full" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-input bg-card p-8 text-center">
          <p className="text-lg font-bold">{p.aucun}</p>
          <p className="mt-1 text-muted-foreground">{t.coiffures.aucunTexte}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => router.replace(chemin, { scroll: false })}>
              {t.coiffures.voirToutes}
            </Button>
            <Button asChild>
              <LienLocal href="/essai?coiffure=perso">{t.coiffures.essayerDemo}</LienLocal>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

/* Version affichée avant le chargement : toutes les coiffures, sans filtre. */
export function CatalogueStatique() {
  const { langue } = useLangue()
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <ul className="mt-[7.5rem] grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {coiffuresEn(langue).map((c) => (
          <li key={c.slug}>
            <CarteCoiffure coiffure={c} className="h-full" />
          </li>
        ))}
      </ul>
    </div>
  )
}
