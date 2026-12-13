"use client"

import { useState } from "react"
import { CameraIcon, CheckIcon, InfoIcon } from "lucide-react"

import { PhotoDemo } from "@/components/photos/photo-demo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LienLocal, useLangue } from "@/i18n/client"
import { coiffuresEn } from "@/data/coiffures"
import { MODELES_DEMO, fichePhoto } from "@/data/photos-demo"
import { cn } from "@/lib/utils"

import { AvantApres } from "./avant-apres"

export function EssaiRapide() {
  const { langue, t } = useLangue()
  const catalogue = coiffuresEn(langue)
  const nomDe = (slug: string) => catalogue.find((c) => c.slug === slug)?.nom ?? slug
  const [modeleId, setModeleId] = useState<string>(MODELES_DEMO[0].id)
  const [choix, setChoix] = useState(0)
  const modele = MODELES_DEMO.find((m) => m.id === modeleId) ?? MODELES_DEMO[0]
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
              {MODELES_DEMO.map((m, i) => {
                const actif = m.id === modele.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={actif}
                    aria-label={`${t.essai.portrait} ${i + 1} : ${nomDe(m.depart)}`}
                    onClick={() => {
                      setModeleId(m.id)
                      setChoix(0)
                    }}
                    className={cn(
                      "relative size-[4.5rem] overflow-hidden rounded-xl border-2 bg-card transition-[border-color,box-shadow] sm:size-24",
                      actif ? "border-accent-strong" : "border-border hover:border-input"
                    )}
                  >
                    <PhotoDemo fichier={m.avant} alt="" sizes="96px" credit={false} className="h-full w-full" />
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
                    key={p.coiffure}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => setChoix(i)}
                    className={cn(
                      "flex min-h-12 items-center gap-2 rounded-lg border px-3 text-left text-[0.9375rem] font-semibold transition-colors",
                      actif ? "border-accent-strong bg-card" : "border-border bg-card/70 hover:bg-card"
                    )}
                  >
                    <PhotoDemo fichier={p.fichier} alt="" sizes="32px" credit={false} className="size-8 shrink-0 rounded-md" />
                    {nomDe(p.coiffure)}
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
            libelle={`${t.essai.comparer} ${nomDe(proposition.coiffure)}`}
            className="mx-auto aspect-[6/7] w-full max-w-lg"
            avant={<PhotoDemo fichier={modele.avant} alt={nomDe(modele.depart)} sizes="(min-width: 1024px) 32rem, 90vw" credit={false} className="h-full w-full" />}
            apres={<PhotoDemo fichier={proposition.fichier} alt={nomDe(proposition.coiffure)} sizes="(min-width: 1024px) 32rem, 90vw" credit={false} className="h-full w-full" />}
          />
          <p className="mx-auto mt-4 flex max-w-lg items-start gap-2 text-sm text-muted-foreground">
            <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              {t.essai.note}
              <span className="mt-1 block text-[0.8125rem]">
                {fichePhoto(modele.avant).auteur} · {fichePhoto(proposition.fichier).auteur} · {fichePhoto(proposition.fichier).source}
              </span>
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
