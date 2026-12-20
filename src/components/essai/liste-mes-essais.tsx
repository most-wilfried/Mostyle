"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { ChoixPresentation } from "@/components/essai/choix-presentation"
import { ExplicationRendu } from "@/components/essai/explication-rendu"
import { Badge } from "@/components/ui/badge"
import { useLangue } from "@/i18n/client"

export type EssaiAffiche = { id: string; photo: string; resultat: string | null; vues: { nom: string; src: string }[]; statut: string; message: string | null; suggestions: { slug: string; nom: string }[]; coiffure: string; fait: string; accord: boolean | null; suppressionLe: string | null }

/* Liste des essais d'une personne : changer d'avis sur la présentation, ou supprimer. */
export function ListeMesEssais({ essais }: { essais: EssaiAffiche[] }) {
  const { t } = useLangue()
  const e = t.essaiPhoto
  const router = useRouter()
  const [supprimes, setSupprimes] = useState<string[]>([])
  const visibles = essais.filter((x) => !supprimes.includes(x.id))
  if (visibles.length === 0) return <p className="text-muted-foreground">{e.aucunEssai}</p>
  return (
    <ul className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {visibles.map((x) => (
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
          <ExplicationRendu statut={x.statut} message={x.message} suggestions={x.suggestions} />
          <div>
            <p className="mb-2 text-[0.875rem] font-semibold">{e.changerAvis}</p>
            <ChoixPresentation essaiId={x.id} accord={x.accord} compact onChange={() => router.refresh()} onSupprime={() => setSupprimes((s) => [...s, x.id])} />
          </div>
        </li>
      ))}
    </ul>
  )
}
