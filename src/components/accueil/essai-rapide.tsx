"use client"

import { useState } from "react"
import Link from "next/link"
import { CameraIcon, CheckIcon, InfoIcon } from "lucide-react"

import { Portrait, type Coiffure, type Fond, type Teinte } from "@/components/illustrations/portrait"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { AvantApres } from "./avant-apres"

type ModeleDemo = {
  id: string
  label: string
  teinte: Teinte
  depart: Coiffure
  barbe?: boolean
  propositions: { coiffure: Coiffure; nom: string; fond: Fond }[]
}

/* Portraits illustrés de démonstration : aucune photo réelle n'est utilisée. */
const MODELES: ModeleDemo[] = [
  {
    id: "a",
    label: "Portrait 1",
    teinte: "caramel",
    depart: "naturel-attache",
    propositions: [
      { coiffure: "box-braids", nom: "Box braids", fond: "rose-soft" },
      { coiffure: "vanilles", nom: "Vanilles", fond: "mint" },
      { coiffure: "afro-volume", nom: "Afro naturel", fond: "sky" },
      { coiffure: "chignon", nom: "Chignon haut", fond: "primary" },
    ],
  },
  {
    id: "b",
    label: "Portrait 2",
    teinte: "brune",
    depart: "ras",
    barbe: true,
    propositions: [
      { coiffure: "degrade", nom: "Dégradé", fond: "sky" },
      { coiffure: "waves", nom: "Waves", fond: "mint" },
      { coiffure: "twists-homme", nom: "Twists courts", fond: "rose-soft" },
      { coiffure: "locks-homme", nom: "Locks", fond: "primary" },
    ],
  },
  {
    id: "c",
    label: "Portrait 3",
    teinte: "ebene",
    depart: "coupe-courte",
    propositions: [
      { coiffure: "nattes-collees", nom: "Nattes collées", fond: "rose" },
      { coiffure: "tissage-lisse", nom: "Tissage lisse", fond: "sky" },
      { coiffure: "afro-volume", nom: "Afro naturel", fond: "mint" },
      { coiffure: "box-braids", nom: "Box braids", fond: "primary" },
    ],
  },
]

export function EssaiRapide() {
  const [modeleId, setModeleId] = useState(MODELES[0].id)
  const [choix, setChoix] = useState(0)
  const modele = MODELES.find((m) => m.id === modeleId) ?? MODELES[0]
  const proposition = modele.propositions[choix]

  return (
    <section id="essai" aria-labelledby="titre-essai" className="bg-sky/60 py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div className="lg:sticky lg:top-28">
          <div className="flex flex-wrap gap-2">
            <Badge variant="exemple">Démonstration</Badge>
            <Badge variant="simulation">Simulation</Badge>
          </div>
          <h2 id="titre-essai" className="titre-section mt-3">
            Essai rapide, sans compte
          </h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            Choisissez un portrait d&apos;exemple, puis une coiffure. Faites glisser le curseur pour comparer l&apos;avant et l&apos;après.
          </p>

          <fieldset className="mt-7">
            <legend className="text-sm font-bold">1. Choisissez un portrait</legend>
            <div className="mt-3 flex gap-3">
              {MODELES.map((m) => {
                const actif = m.id === modele.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={actif}
                    aria-label={m.label}
                    onClick={() => {
                      setModeleId(m.id)
                      setChoix(0)
                    }}
                    className={cn(
                      "relative size-20 overflow-hidden rounded-2xl border-2 bg-card transition-[border-color,box-shadow] sm:size-24",
                      actif ? "border-accent-strong shadow-lift" : "border-transparent shadow-soft hover:border-input"
                    )}
                  >
                    <Portrait teinte={m.teinte} coiffure={m.depart} barbe={m.barbe} fond="sky" className="h-full w-full" />
                    {actif && (
                      <span className="absolute right-1.5 bottom-1.5 flex size-6 items-center justify-center rounded-full bg-accent-strong text-card">
                        <CheckIcon aria-hidden="true" className="size-4" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-sm font-bold">2. Choisissez une coiffure</legend>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {modele.propositions.map((p, i) => {
                const actif = i === choix
                return (
                  <button
                    key={p.coiffure + i}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => setChoix(i)}
                    className={cn(
                      "flex min-h-12 items-center gap-2 rounded-xl border px-3 text-left text-[0.9375rem] font-semibold transition-colors",
                      actif ? "border-accent-strong bg-card shadow-soft" : "border-border bg-card/70 hover:bg-card"
                    )}
                  >
                    <span className="size-8 shrink-0 overflow-hidden rounded-lg">
                      <Portrait teinte={modele.teinte} coiffure={p.coiffure} fond={p.fond} className="h-full w-full" />
                    </span>
                    {p.nom}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <Link href="/essai">
                <CameraIcon aria-hidden="true" />
                Essayer avec ma photo
              </Link>
            </Button>
            <p className="text-sm text-muted-foreground">Bientôt disponible, avec votre accord.</p>
          </div>
        </div>

        <div>
          <AvantApres
            key={modele.id + choix}
            libelle={`Comparer le portrait avant et la coiffure ${proposition.nom}`}
            className="mx-auto aspect-[6/7] w-full max-w-lg shadow-lift"
            avant={<Portrait teinte={modele.teinte} coiffure={modele.depart} barbe={modele.barbe} fond="sky" className="h-full w-full" />}
            apres={<Portrait teinte={modele.teinte} coiffure={proposition.coiffure} barbe={modele.barbe} fond={proposition.fond} className="h-full w-full" />}
          />
          <p className="mx-auto mt-4 flex max-w-lg items-start gap-2 text-sm text-muted-foreground">
            <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Démonstration avec des illustrations. Le vrai essai sera une simulation : le résultat réel dépend de vos cheveux et du savoir-faire du professionnel.
          </p>
        </div>
      </div>
    </section>
  )
}
