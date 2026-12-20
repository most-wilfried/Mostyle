"use client"

import { useEffect, type ChangeEvent } from "react"
import { ImageUpIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"
import { reduirePhoto } from "@/lib/image-navigateur"
import { cn } from "@/lib/utils"

export type PhotoLocale = { fichier: File; apercu: string }

/*
 * Import de la photo d'un modèle qui n'est pas sur la plateforme (coiffure, ongles).
 * Ici la galerie est permise : c'est la photo du modèle, pas celle de la personne.
 * Elle sert seulement à l'essai de la personne et n'est jamais publiée.
 * Le formulaire parent libère l'aperçu (il sert encore à l'écran du résultat).
 */
export function ImportModele({ photo, onChange }: { photo: PhotoLocale | null; onChange: (p: PhotoLocale | null) => void }) {
  const { t } = useLangue()
  const m = t.essaiPhoto.importModele

  async function choisir(ev: ChangeEvent<HTMLInputElement>) {
    const f = ev.target.files?.[0]
    ev.target.value = ""
    if (!f) return
    const r = await reduirePhoto(f, 1280)
    onChange({ fichier: r, apercu: URL.createObjectURL(r) })
  }

  return (
    <div className="space-y-2 rounded-xl border border-border bg-muted/50 p-3">
      <p className="text-[0.9375rem] font-semibold">{m.titre}</p>
      <p className="text-[0.875rem] text-muted-foreground">{m.aide}</p>
      <label className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30")}>
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(ev) => void choisir(ev)} />
        <ImageUpIcon aria-hidden="true" />
        {photo ? m.changer : m.choisir}
      </label>
    </div>
  )
}

/**
 * Modèle de départ venu d'une autre page (réalisation d'un(e) professionnel(le)) :
 * la photo est chargée une fois et posée comme modèle importé.
 */
export function useModeleDepart(src: string | null | undefined, onChange: (p: PhotoLocale) => void) {
  useEffect(() => {
    if (!src) return
    let annule = false
    void (async () => {
      try {
        const r = await fetch(src)
        if (!r.ok) return
        const b = await r.blob()
        const f = await reduirePhoto(new File([b], "modele.jpg", { type: b.type || "image/jpeg" }), 1280)
        if (!annule) onChange({ fichier: f, apercu: URL.createObjectURL(f) })
      } catch {
        // Photo indisponible : la personne peut toujours importer la sienne.
      }
    })()
    return () => {
      annule = true
    }
  }, [src, onChange])
}
