"use client"

import { useId, useState, type ReactNode } from "react"

import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

type AvantApresProps = {
  avant: ReactNode
  apres: ReactNode
  libelle: string
  className?: string
  initial?: number
}

/*
 * Curseur de comparaison avant / après.
 * Le curseur est un vrai champ « range » : il fonctionne au doigt, à la souris et au clavier.
 */
export function AvantApres({ avant, apres, libelle, className, initial = 50 }: AvantApresProps) {
  const [position, setPosition] = useState(initial)
  const { t } = useLangue()
  const id = useId()

  return (
    <div className={cn("relative isolate overflow-hidden rounded-2xl bg-sky select-none", className)}>
      <div className="absolute inset-0">{avant}</div>
      <div
        className="absolute inset-0 transition-[clip-path] duration-75"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        {apres}
      </div>

      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-card/90 px-2.5 py-1 text-[0.8125rem] font-semibold shadow-soft">
        {t.avantApres.avant}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-card/90 px-2.5 py-1 text-[0.8125rem] font-semibold shadow-soft">
        {t.avantApres.apres}
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-card shadow-[0_0_0_1px_rgb(47_66_88/0.08)]"
        style={{ left: `${position}%` }}
      >
        <span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-card text-foreground shadow-lift">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </span>
      </div>

      <label htmlFor={id} className="sr-only">
        {libelle}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-valuetext={`${position} ${t.avantApres.position}`}
        className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
      />
      <span className="pointer-events-none absolute inset-0 rounded-2xl ring-ring/60 peer-focus-visible:ring-4" />
    </div>
  )
}
