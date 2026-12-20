"use client"

import { useEffect, useRef, useState } from "react"
import { CheckIcon } from "lucide-react"

import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

/*
 * Écran d'attente pendant la préparation d'un essai.
 * En haut : un anneau lumineux qui tourne, avec un mot dont les lettres s'allument l'une après l'autre
 * (d'après le composant « ai-loader » de 21st.dev, refait aux couleurs du thème, sans fond sombre).
 * En bas : les étapes et une barre d'avancement qui ralentit sans jamais se remplir avant le résultat.
 * Couleurs et animations déclarées une seule fois dans globals.css (.attente-anneau, .attente-lettre),
 * coupées si l'appareil a réduit les animations.
 */

/** Secondes avant de passer à l'étape suivante (la dernière ne sert que pour plusieurs vues). */
const ETAPES_SECONDES = [0, 10, 30, 50]

export function AttenteEssai({
  coiffure,
  plusieursVues = false,
  etapes: autresEtapes,
  duree,
}: {
  /** Nom du modèle essayé (coiffure ou ongles). */
  coiffure: string
  plusieursVues?: boolean
  /** Étapes et durée propres à un autre essai (ongles) ; sinon celles de la coiffure. */
  etapes?: readonly string[]
  duree?: string
}) {
  const { t } = useLangue()
  const a = t.essaiPhoto.attente
  const bloc = useRef<HTMLDivElement>(null)
  const [secondes, setSecondes] = useState(0)

  // Le bouton d'envoi est en bas du formulaire : l'écran d'attente est ramené en vue.
  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    bloc.current?.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" })
  }, [])

  // Temps écoulé, pour la barre et l'étape affichée (le serveur ne donne pas d'avancement).
  useEffect(() => {
    const debut = Date.now()
    const id = window.setInterval(() => setSecondes((Date.now() - debut) / 1000), 250)
    return () => window.clearInterval(id)
  }, [])

  const etapes = autresEtapes ?? (plusieursVues ? [...a.etapes, a.etapeVues] : a.etapes)
  const etape = ETAPES_SECONDES.slice(0, etapes.length).reduce((n, s, i) => (secondes >= s ? i : n), 0)
  const avance = Math.min(0.95, 1 - Math.exp(-secondes / (plusieursVues ? 45 : 25)))
  const lettres = Array.from(a.anneau)

  return (
    <div ref={bloc} className="scroll-mt-24 space-y-6 py-2">
      <h2 className="text-center text-lg font-bold text-balance">{a.titre.replace("{coiffure}", coiffure)}</h2>

      <div aria-hidden="true" className="relative mx-auto flex size-44 items-center justify-center select-none sm:size-48">
        <span className="text-[1.0625rem] font-semibold tracking-wide text-foreground">
          {lettres.map((l, i) => (
            <span key={i} className="attente-lettre inline-block" style={{ animationDelay: `${i * 0.1}s` }}>
              {l === " " ? "\u00a0" : l}
            </span>
          ))}
        </span>
        <span className="attente-anneau absolute inset-0 rounded-full" />
      </div>

      <div role="status" aria-live="polite" className="mx-auto w-full max-w-sm space-y-3">
        <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-primary/40">
          <div className="h-full rounded-full bg-accent-strong transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${avance * 100}%` }} />
        </div>
        <ol className="space-y-1.5">
          {etapes.map((texte, i) => (
            <li key={texte} className={cn("flex items-center gap-2 text-[0.9375rem]", i > etape && "text-muted-foreground", i === etape && "font-semibold")}>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border",
                  i < etape ? "border-accent-strong bg-accent-strong text-background" : i === etape ? "border-accent-strong" : "border-input",
                )}
              >
                {i < etape && <CheckIcon className="size-3" strokeWidth={3} />}
                {i === etape && <span className="size-2 rounded-full bg-accent-strong" />}
              </span>
              {texte}
            </li>
          ))}
        </ol>
        <p className="text-[0.875rem] text-muted-foreground">{duree ?? (plusieursVues ? a.dureeVues : a.duree)}</p>
      </div>
    </div>
  )
}
