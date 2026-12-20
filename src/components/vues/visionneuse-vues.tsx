"use client"

import { useState, type ReactNode } from "react"
import Image from "next/image"
import { ScanFaceIcon } from "lucide-react"

import type { Vue } from "@/data/services"
import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

export type PhotoVue = { vue: Vue; src?: string; largeur?: number; hauteur?: number }

type Props = {
  /** Vues dans l'ordre. Celles sans photo sont cachées, sauf avec `toutes`. */
  vues: PhotoVue[]
  /** Montre aussi les vues sans photo (« Vue à venir ») : utile au ou à la professionnel(le) qui complète. */
  toutes?: boolean
  alt: string
  className?: string
  /** Image prioritaire (au-dessus de la ligne de flottaison). */
  prioritaire?: boolean
  /** Contenu déjà prêt pour certaines vues (photo avec crédit, illustration…). */
  rendu?: Partial<Record<Vue, ReactNode>>
}

/*
 * Visionneuse multi-vues : une coiffure se regarde de face, de profil, de dos et de dessus.
 * Ongles : une seule vue (la main). Maquillage : une seule vue (le visage de face).
 * Les vues sans photo restent cachées aux visiteurs : pas de case vide.
 */
export function VisionneuseVues({ vues: attendues, alt, className, prioritaire, rendu, toutes = false }: Props) {
  const { t } = useLangue()
  const avecPhoto = attendues.filter((x) => x.src || rendu?.[x.vue])
  const vues = toutes || avecPhoto.length === 0 ? attendues : avecPhoto
  const [actuelle, setActuelle] = useState(0)
  const v = vues[actuelle] ?? vues[0]
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <div className="relative aspect-[4/5] bg-muted">
        {v && rendu?.[v.vue] ? (
          <div key={v.vue} className="h-full animate-in duration-300 fade-in-0 [&>*]:h-full [&>*]:w-full">
            {rendu[v.vue]}
          </div>
        ) : v?.src ? (
          <Image
            key={v.src}
            src={v.src}
            alt={`${alt} — ${t.vues[v.vue]}`}
            width={v.largeur ?? 1200}
            height={v.hauteur ?? 1500}
            unoptimized={v.src.startsWith("/medias/")}
            priority={prioritaire && actuelle === 0}
            sizes="(min-width: 1024px) 480px, 100vw"
            className="h-full w-full animate-in object-cover duration-300 fade-in-0"
          />
        ) : (
          <div key={v?.vue} className="flex h-full animate-in flex-col items-center justify-center gap-2 p-6 text-center duration-300 fade-in-0">
            <ScanFaceIcon aria-hidden="true" className="size-10 text-muted-foreground" />
            <p className="font-semibold">{t.vues.aVenir}</p>
            <p className="max-w-56 text-[0.875rem] text-muted-foreground">{t.vues.aVenirTexte}</p>
          </div>
        )}
        {v && vues.length > 1 && (
          <span className="absolute top-3 left-3 rounded-full bg-card/90 px-2.5 py-1 text-[0.8125rem] font-semibold shadow-soft backdrop-blur">
            {t.vues[v.vue]}
          </span>
        )}
      </div>
      {vues.length > 1 && (
        <div role="group" aria-label={t.vues.choisir} className="flex gap-1.5 overflow-x-auto p-2 [scrollbar-width:none]">
          {vues.map((x, i) => (
            <button
              key={x.vue}
              type="button"
              aria-pressed={i === actuelle}
              onClick={() => setActuelle(i)}
              className={cn(
                "min-h-11 shrink-0 rounded-full border px-3.5 text-[0.875rem] font-medium whitespace-nowrap transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none",
                i === actuelle ? "border-accent-strong bg-sky" : "border-border text-muted-foreground hover:text-foreground",
                !x.src && !rendu?.[x.vue] && "border-dashed",
              )}
            >
              {t.vues[x.vue]}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
