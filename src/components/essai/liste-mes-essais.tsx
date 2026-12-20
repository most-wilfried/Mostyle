"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { ChoixPresentation } from "@/components/essai/choix-presentation"
import { ExplicationRendu } from "@/components/essai/explication-rendu"
import { Badge } from "@/components/ui/badge"
import { LienLocal, useLangue } from "@/i18n/client"

export type EssaiAffiche = { id: string; domaine: string; photo: string; resultat: string | null; vues: { nom: string; src: string }[]; statut: string; message: string | null; suggestions: { slug: string; nom: string }[]; coiffure: string; fait: string; accord: boolean | null; suppressionLe: string | null }

const SECTIONS = ["coiffure", "ongles", "maquillage"] as const

/* Essais d'une personne, rangés par section (coiffure, ongles, maquillage) : changer d'avis sur la présentation, ou supprimer. */
export function ListeMesEssais({ essais }: { essais: EssaiAffiche[] }) {
  const { t } = useLangue()
  const e = t.essaiPhoto
  const [supprimes, setSupprimes] = useState<string[]>([])
  const visibles = essais.filter((x) => !supprimes.includes(x.id))
  return (
    <div className="space-y-12">
      {SECTIONS.map((s) => {
        const liste = visibles.filter((x) => x.domaine === s)
        return (
          <section key={s} aria-labelledby={`essais-${s}`} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 id={`essais-${s}`} className="titre-section">
                {e.sections[s]}
              </h2>
              {s !== "maquillage" && (
                <LienLocal href={s === "coiffure" ? "/essai" : "/essai/ongles"} className="inline-flex min-h-11 items-center font-semibold text-accent-strong underline-offset-4 hover:underline">
                  {e.faireEssai}
                </LienLocal>
              )}
            </div>
            {s === "maquillage" ? (
              <p className="text-muted-foreground">{e.sectionBientot}</p>
            ) : liste.length === 0 ? (
              <p className="text-muted-foreground">{e.aucunEssai}</p>
            ) : (
              <Grille essais={liste} onSupprime={(id) => setSupprimes((x) => [...x, id])} />
            )}
          </section>
        )
      })}
    </div>
  )
}

function Grille({ essais, onSupprime }: { essais: EssaiAffiche[]; onSupprime: (id: string) => void }) {
  const { t } = useLangue()
  const e = t.essaiPhoto
  const router = useRouter()
  return (
    <ul className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {essais.map((x) => (
        <li key={x.id} className="flex flex-col gap-3">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session */}
            <img src={x.resultat ?? x.photo} alt={`${x.resultat ? e.resultatTitre.replace("{coiffure}", x.coiffure) : e.photo} · ${x.coiffure}`} loading="lazy" className="aspect-[4/5] w-full rounded-xl bg-muted object-cover" />
            <Badge variant="simulation" className="absolute top-2 left-2">
              {e.simulation}
            </Badge>
          </div>
          {x.vues.length > 0 && (
            <ul className="grid grid-cols-4 gap-2">
              {x.vues.map((v) => (
                <li key={v.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- rendu privé, servi avec le cookie de session */}
                  <img src={v.src} alt={`${e.resultatTitre.replace("{coiffure}", x.coiffure)} · ${v.nom}`} loading="lazy" className="aspect-[4/5] w-full rounded-lg bg-muted object-cover" />
                </li>
              ))}
            </ul>
          )}
          <div>
            <p className="font-bold">{x.coiffure}</p>
            <p className="text-[0.875rem] text-muted-foreground">{e.fait.replace("{date}", x.fait)}</p>
            <p className="mt-1 text-[0.875rem]">{x.suppressionLe ? e.suppressionLe.replace("{date}", x.suppressionLe) : e.garde}</p>
          </div>
          <ExplicationRendu domaine={x.domaine} statut={x.statut} message={x.message} suggestions={x.suggestions} />
          <div>
            <p className="mb-2 text-[0.875rem] font-semibold">{e.changerAvis}</p>
            <ChoixPresentation essaiId={x.id} accord={x.accord} compact onChange={() => router.refresh()} onSupprime={() => onSupprime(x.id)} />
          </div>
        </li>
      ))}
    </ul>
  )
}
