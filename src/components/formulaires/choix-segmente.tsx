"use client"

import type { CSSProperties } from "react"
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
 * Choix unique, fin et léger : un contour fin, un curseur coloré qui glisse sous l'option
 * choisie, et la description de cette option en dessous.
 * - 2 options : une ligne, partout.
 * - 3 options ou plus : une liste verticale sur mobile (le texte respire), une ligne dès 640 px.
 * Boutons radio natifs (clavier et lecteurs d'écran). Animations coupées si l'utilisateur les a réduites.
 */
export function ChoixSegmente<T extends string>({ name, legende, options, valeur, onChange, legendeMasquee }: Props<T>) {
  const index = Math.max(0, options.findIndex((o) => o.valeur === valeur))
  const description = options[index]?.description
  const empile = options.length > 2
  const vars = { "--n": options.length, "--i": index } as CSSProperties
  return (
    <fieldset>
      <legend className={cn("mb-2 text-[0.9375rem] font-semibold", legendeMasquee && "sr-only")}>{legende}</legend>
      <div
        style={vars}
        className={cn(
          "relative grid border border-border bg-card p-1 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
          empile ? "grid-cols-1 rounded-2xl sm:grid-cols-[repeat(var(--n),minmax(0,1fr))] sm:rounded-full" : "grid-cols-[repeat(var(--n),minmax(0,1fr))] rounded-full",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1 left-1 bg-primary shadow-soft transition-transform duration-300 ease-(--ease-douce)",
            empile
              ? "h-[calc((100%-0.5rem)/var(--n))] w-[calc(100%-0.5rem)] translate-y-[calc(var(--i)*100%)] rounded-xl sm:h-[calc(100%-0.5rem)] sm:w-[calc((100%-0.5rem)/var(--n))] sm:translate-x-[calc(var(--i)*100%)] sm:translate-y-0 sm:rounded-full"
              : "h-[calc(100%-0.5rem)] w-[calc((100%-0.5rem)/var(--n))] translate-x-[calc(var(--i)*100%)] rounded-full",
          )}
        />
        {options.map((o) => {
          const choisi = o.valeur === valeur
          return (
            <label
              key={o.valeur}
              className={cn(
                "relative z-10 flex min-h-12 cursor-pointer items-center gap-2 px-4 text-[0.9375rem] font-semibold transition-colors duration-200",
                empile ? "justify-start sm:justify-center sm:px-3" : "justify-center px-3",
                choisi ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <input type="radio" name={name} value={o.valeur} checked={choisi} onChange={() => onChange(o.valeur)} className="sr-only" />
              {o.icone && <o.icone aria-hidden="true" className="size-[1.125rem] shrink-0" />}
              <span className="whitespace-nowrap">{o.label}</span>
            </label>
          )
        })}
      </div>
      {description && (
        <p key={valeur} className="mt-2 animate-in px-1 text-[0.875rem] text-muted-foreground duration-300 fade-in-0 slide-in-from-top-1">
          {description}
        </p>
      )}
    </fieldset>
  )
}
