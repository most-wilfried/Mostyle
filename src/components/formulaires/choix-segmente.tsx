"use client"

import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type Option<T extends string> = { valeur: T; label: string; icone?: LucideIcon; description?: string }

type Props<T extends string> = {
  name: string
  legende: string
  options: Option<T>[]
  valeur: T
  onChange: (valeur: T) => void
  /** Masque la légende (elle reste lue par les lecteurs d'écran). */
  legendeMasquee?: boolean
}

/*
 * Choix unique, fin et léger : une pilule fine, un curseur coloré qui glisse sous l'option
 * choisie, et la description de cette option en dessous. Boutons radio natifs (clavier
 * et lecteurs d'écran). L'animation est coupée si l'utilisateur a réduit les animations.
 */
export function ChoixSegmente<T extends string>({ name, legende, options, valeur, onChange, legendeMasquee }: Props<T>) {
  const index = Math.max(0, options.findIndex((o) => o.valeur === valeur))
  const description = options[index]?.description
  return (
    <fieldset>
      <legend className={cn("mb-2 text-[0.9375rem] font-semibold", legendeMasquee && "sr-only")}>{legende}</legend>
      <div
        className="relative grid rounded-full border border-border bg-card p-0.5 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-0.5 left-0.5 rounded-full bg-primary shadow-soft transition-transform duration-300 ease-(--ease-douce)"
          style={{ width: `calc((100% - 0.25rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
        />
        {options.map((o) => {
          const choisi = o.valeur === valeur
          return (
            <label
              key={o.valeur}
              className={cn(
                "relative z-10 flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-center text-[0.875rem] font-semibold transition-colors duration-200",
                choisi ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <input type="radio" name={name} value={o.valeur} checked={choisi} onChange={() => onChange(o.valeur)} className="sr-only" />
              {o.icone && <o.icone aria-hidden="true" className="hidden size-4 shrink-0 min-[400px]:block" />}
              <span className="truncate whitespace-nowrap">{o.label}</span>
            </label>
          )
        })}
      </div>
      {description && (
        <p key={valeur} className="mt-2 animate-in text-[0.875rem] text-muted-foreground duration-300 fade-in-0 slide-in-from-top-1">
          {description}
        </p>
      )}
    </fieldset>
  )
}
