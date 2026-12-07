"use client"

import { useState } from "react"
import { CameraIcon, CheckIcon, InfoIcon } from "lucide-react"

import { Portrait, type Cheveux, type Coiffure, type Fond, type Teinte } from "@/components/illustrations/portrait"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LienLocal, useLangue } from "@/i18n/client"
import { coiffuresEn } from "@/data/coiffures"
import { cn } from "@/lib/utils"

import { AvantApres } from "./avant-apres"

type ModeleDemo = {
  id: string
  label: string
  teinte: Teinte
  cheveux?: Cheveux
  depart: Coiffure
  barbe?: boolean
  propositions: { coiffure: Coiffure; nom: string; fond: Fond }[]
}

/* Portraits illustrés de démonstration : aucune photo réelle n'est utilisée. */
const MODELES: ModeleDemo[] = [
  {
    id: "a",
    label: "1",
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
    label: "2",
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
    label: "3",
    teinte: "ebene",
    depart: "coupe-courte",
    propositions: [
      { coiffure: "nattes-collees", nom: "Nattes collées", fond: "rose" },
      { coiffure: "tissage-lisse", nom: "Tissage lisse", fond: "sky" },
      { coiffure: "afro-volume", nom: "Afro naturel", fond: "mint" },
      { coiffure: "box-braids", nom: "Box braids", fond: "primary" },
    ],
  },
  {
    id: "d",
    label: "4",
    teinte: "claire",
    cheveux: "chatain",
    depart: "longs-lisses",
    propositions: [
      { coiffure: "carre", nom: "Carré", fond: "sky" },
      { coiffure: "frange", nom: "Cheveux longs avec frange", fond: "rose-soft" },
      { coiffure: "queue-de-cheval", nom: "Queue-de-cheval haute", fond: "mint" },
      { coiffure: "boucles", nom: "Boucles naturelles", fond: "primary" },
    ],
  },
]

/* Nom de la coiffure dans la langue choisie (repris du catalogue quand il existe). */
const SLUG_PAR_DESSIN: Partial<Record<Coiffure, string>> = {
  "box-braids": "box-braids",
  vanilles: "vanilles",
  "afro-volume": "afro-volume",
  chignon: "chignon-haut",
  degrade: "degrade-americain",
  waves: "waves",
  "twists-homme": "twists-homme",
  "locks-homme": "locks-homme",
  "nattes-collees": "nattes-collees",
  "tissage-lisse": "tissage-lisse",
  carre: "carre",
  frange: "frange",
  "queue-de-cheval": "queue-de-cheval",
  boucles: "boucles-naturelles",
}

export function EssaiRapide() {
  const { langue, t } = useLangue()
  const catalogue = coiffuresEn(langue)
  const nomDe = (p: { coiffure: Coiffure; nom: string }) => catalogue.find((c) => c.slug === SLUG_PAR_DESSIN[p.coiffure])?.nom ?? p.nom
  const [modeleId, setModeleId] = useState(MODELES[0].id)
  const [choix, setChoix] = useState(0)
  const modele = MODELES.find((m) => m.id === modeleId) ?? MODELES[0]
  const proposition = modele.propositions[choix]

  return (
    <section id="essai" aria-labelledby="titre-essai" className="bg-sky/60 py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div className="lg:sticky lg:top-28">
          <div className="flex flex-wrap gap-2">
            <Badge variant="exemple">{t.essai.demonstration}</Badge>
            <Badge variant="simulation">{t.essai.simulation}</Badge>
          </div>
          <h2 id="titre-essai" className="titre-section mt-3">
            {t.essai.titre}
          </h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            {t.essai.texte}
          </p>

          <fieldset className="mt-7">
            <legend className="text-sm font-bold">{t.essai.etape1}</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {MODELES.map((m) => {
                const actif = m.id === modele.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={actif}
                    aria-label={`${t.essai.portrait} ${m.label}`}
                    onClick={() => {
                      setModeleId(m.id)
                      setChoix(0)
                    }}
                    className={cn(
                      "relative size-[4.5rem] overflow-hidden rounded-2xl border-2 bg-card transition-[border-color,box-shadow] sm:size-24",
                      actif ? "border-accent-strong shadow-lift" : "border-transparent shadow-soft hover:border-input"
                    )}
                  >
                    <Portrait teinte={m.teinte} cheveux={m.cheveux} coiffure={m.depart} barbe={m.barbe} fond="sky" className="h-full w-full" />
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
            <legend className="text-sm font-bold">{t.essai.etape2}</legend>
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
                      <Portrait teinte={modele.teinte} cheveux={modele.cheveux} coiffure={p.coiffure} fond={p.fond} className="h-full w-full" />
                    </span>
                    {nomDe(p)}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <LienLocal href="/essai">
                <CameraIcon aria-hidden="true" />
                {t.essai.avecMaPhoto}
              </LienLocal>
            </Button>
            <p className="text-sm text-muted-foreground">{t.essai.bientot}</p>
          </div>
        </div>

        <div>
          <AvantApres
            key={modele.id + choix}
            libelle={`${t.essai.comparer} ${nomDe(proposition)}`}
            className="mx-auto aspect-[6/7] w-full max-w-lg shadow-lift"
            avant={<Portrait teinte={modele.teinte} cheveux={modele.cheveux} coiffure={modele.depart} barbe={modele.barbe} fond="sky" className="h-full w-full" />}
            apres={<Portrait teinte={modele.teinte} cheveux={modele.cheveux} coiffure={proposition.coiffure} barbe={modele.barbe} fond={proposition.fond} className="h-full w-full" />}
          />
          <p className="mx-auto mt-4 flex max-w-lg items-start gap-2 text-sm text-muted-foreground">
            <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {t.essai.note}
          </p>
        </div>
      </div>
    </section>
  )
}
