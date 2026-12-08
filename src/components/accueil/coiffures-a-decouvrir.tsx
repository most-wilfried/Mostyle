"use client"

import { useMemo, useState } from "react"
import { ArrowRightIcon, XIcon } from "lucide-react"

import { CarteCoiffure } from "@/components/coiffures/carte-coiffure"
import { Button } from "@/components/ui/button"
import { useJaimes } from "@/components/coiffures/jaimes"
import { coiffuresEn, rechercherCoiffures, type Univers } from "@/data/coiffures"
import { LienLocal, useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

import { definirRecherche, useRecherche } from "./recherche"

export function CoiffuresADecouvrir() {
  const [filtre, setFiltre] = useState<Univers | "toutes">("toutes")
  const requete = useRecherche()
  const { langue, t } = useLangue()
  const c = t.coiffures
  const FILTRES: { valeur: Univers | "toutes"; label: string }[] = [
    { valeur: "toutes", label: c.toutes },
    { valeur: "homme", label: c.homme },
    { valeur: "femme", label: c.femme },
  ]

  const jaimes = useJaimes()
  const trier = jaimes?.trier
  const resultats = useMemo(() => {
    // Les coiffures les plus aimées passent en premier (sauf pendant une recherche).
    const toutes = !requete && trier ? trier(coiffuresEn(langue)) : coiffuresEn(langue)
    const parUnivers = filtre === "toutes" ? toutes : toutes.filter((x) => x.univers === filtre)
    const trouvees = rechercherCoiffures(parUnivers, requete)
    // Sans recherche, la page d'accueil montre une sélection : 4 par univers, en alternance.
    if (requete || filtre !== "toutes") return trouvees.slice(0, 8)
    const hommes = trouvees.filter((x) => x.univers === "homme").slice(0, 4)
    const femmes = trouvees.filter((x) => x.univers === "femme").slice(0, 4)
    return hommes.flatMap((h, i) => (femmes[i] ? [femmes[i], h] : [h]))
  }, [filtre, requete, langue, trier])

  return (
    <section id="coiffures" aria-labelledby="titre-coiffures" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="surtitre">{c.surtitre}</p>
            <h2 id="titre-coiffures" tabIndex={-1} className="titre-section mt-2 outline-none">
              {c.titre}
            </h2>
          </div>
          <div role="group" aria-label={c.filtrer} className="flex gap-1 self-start rounded-2xl border border-border bg-card p-1 shadow-soft sm:self-auto">
            {FILTRES.map((f) => (
              <button
                key={f.valeur}
                type="button"
                aria-pressed={filtre === f.valeur}
                onClick={() => setFiltre(f.valeur)}
                className={cn(
                  "min-h-11 rounded-xl px-4 text-[0.9375rem] font-semibold transition-colors",
                  filtre === f.valeur ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite" className="mt-4 min-h-6 text-[0.9375rem] text-muted-foreground">
          {requete ? (
            <p className="flex flex-wrap items-center gap-2">
              {resultats.length} {resultats.length > 1 ? c.resultats : c.resultat} {c.pour} « {requete} »
              <button
                type="button"
                onClick={() => definirRecherche("")}
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-card px-3 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <XIcon aria-hidden="true" className="size-4" />
                {c.effacer}
              </button>
            </p>
          ) : (
            <p>{c.prixExemple}</p>
          )}
        </div>

        {resultats.length > 0 ? (
          <ul className="rangee-defilante -mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
            {resultats.map((x) => (
              <li key={x.slug} className="w-[78%] shrink-0 sm:w-auto">
                <CarteCoiffure coiffure={x} className="h-full" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-input bg-card p-8 text-center">
            <p className="text-lg font-bold">{c.aucunTitre}</p>
            <p className="mt-1 text-muted-foreground">{c.aucunTexte}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => definirRecherche("")}>
                {c.voirToutes}
              </Button>
              <Button asChild>
                <LienLocal href="/#essai">{c.essayerDemo}</LienLocal>
              </Button>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-center sm:justify-start">
          <Button asChild variant="link">
            <LienLocal href="/coiffures">
              {c.catalogue}
              <ArrowRightIcon aria-hidden="true" />
            </LienLocal>
          </Button>
        </div>
      </div>
    </section>
  )
}
