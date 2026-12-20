"use client"

import { InfoIcon } from "lucide-react"

import { LienLocal, useLangue } from "@/i18n/client"

/*
 * Sous le résultat : ce qui n'a pas pu être reproduit (cheveux et barbe, ou ongles),
 * et pour la coiffure, des coiffures réalisables à essayer à la place.
 */
export function ExplicationRendu({
  statut,
  message,
  suggestions,
  domaine = "coiffure",
}: {
  /** Coiffure ou ongles : les messages parlent de ce qui a été essayé. */
  domaine?: string
  statut: string
  message: string | null
  suggestions: { slug: string; nom: string }[]
}) {
  const { t } = useLangue()
  const e = t.essaiPhoto
  const o = t.essaiOngles
  const ongles = domaine === "ongles"
  const texte =
    statut === "echec"
      ? e.echecRendu
      : statut === "infidele"
        ? ongles
          ? o.infidele
          : e.infideleRendu
        : statut === "impossible" && ongles
          ? o.mainInvisible
          : message
  if (!texte && suggestions.length === 0) return null
  return (
    <div role="status" className="space-y-3 rounded-xl border border-border bg-secondary/60 px-4 py-3.5">
      {statut === "impossible" && !ongles && <p className="font-bold">{e.impossibleTitre}</p>}
      {statut === "pret" && message && <p className="font-bold">{e.adapteTitre}</p>}
      {texte && (
        <p className="flex gap-2 text-[0.9375rem]">
          <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-strong" />
          {texte}
        </p>
      )}
      {suggestions.length > 0 && (
        <div>
          <p className="text-[0.875rem] font-semibold">{e.suggestionsTitre}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <li key={s.slug}>
                <LienLocal
                  href={`/essai?coiffure=${s.slug}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-[0.875rem] font-semibold transition-colors hover:border-accent-strong/40 hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
                >
                  {s.nom}
                </LienLocal>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
