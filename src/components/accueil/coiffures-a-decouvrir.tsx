"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRightIcon, XIcon } from "lucide-react"

import { CarteCoiffure } from "@/components/coiffures/carte-coiffure"
import { Button } from "@/components/ui/button"
import { COIFFURES, rechercherCoiffures, type Univers } from "@/data/coiffures"
import { cn } from "@/lib/utils"

import { definirRecherche, useRecherche } from "./recherche"

const FILTRES: { valeur: Univers | "toutes"; label: string }[] = [
  { valeur: "toutes", label: "Toutes" },
  { valeur: "homme", label: "Homme" },
  { valeur: "femme", label: "Femme" },
]

export function CoiffuresADecouvrir() {
  const [filtre, setFiltre] = useState<Univers | "toutes">("toutes")
  const requete = useRecherche()

  const resultats = useMemo(() => {
    const parUnivers = filtre === "toutes" ? COIFFURES : COIFFURES.filter((c) => c.univers === filtre)
    const trouvees = rechercherCoiffures(parUnivers, requete)
    // Sans recherche, la page d'accueil montre une sélection : 4 par univers, en alternance.
    if (requete || filtre !== "toutes") return trouvees.slice(0, 8)
    const hommes = trouvees.filter((c) => c.univers === "homme").slice(0, 4)
    const femmes = trouvees.filter((c) => c.univers === "femme").slice(0, 4)
    return hommes.flatMap((h, i) => (femmes[i] ? [femmes[i], h] : [h]))
  }, [filtre, requete])

  return (
    <section id="coiffures" aria-labelledby="titre-coiffures" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="surtitre">Coiffures à découvrir</p>
            <h2 id="titre-coiffures" tabIndex={-1} className="titre-section mt-2 outline-none">
              Trouvez le modèle qui vous ressemble
            </h2>
          </div>
          <div role="group" aria-label="Filtrer par univers" className="flex gap-1 self-start rounded-2xl border border-border bg-card p-1 shadow-soft sm:self-auto">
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
              {resultats.length} résultat{resultats.length > 1 ? "s" : ""} pour « {requete} »
              <button
                type="button"
                onClick={() => definirRecherche("")}
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-card px-3 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <XIcon aria-hidden="true" className="size-4" />
                Effacer la recherche
              </button>
            </p>
          ) : (
            <p>Prix indicatifs de main-d&apos;œuvre, donnés à titre d&apos;exemple.</p>
          )}
        </div>

        {resultats.length > 0 ? (
          <ul className="rangee-defilante -mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
            {resultats.map((c) => (
              <li key={c.slug} className="w-[78%] shrink-0 sm:w-auto">
                <CarteCoiffure coiffure={c} className="h-full" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-input bg-card p-8 text-center">
            <p className="text-lg font-bold">Aucune coiffure ne correspond pour l&apos;instant.</p>
            <p className="mt-1 text-muted-foreground">Essayez un autre nom, ou laissez l&apos;essai vous proposer des modèles.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => definirRecherche("")}>
                Voir toutes les coiffures
              </Button>
              <Button asChild>
                <Link href="/#essai">Essayer la démonstration</Link>
              </Button>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-center sm:justify-start">
          <Button asChild variant="link">
            <Link href="/coiffures">
              Voir tout le catalogue
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
