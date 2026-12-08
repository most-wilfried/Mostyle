"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

/* Page interne non traduite : le guide de style sert seulement à l'équipe. */
const EXEMPLES = [
  { libelle: "Essayer une coiffure", props: {} },
  { libelle: "Secondaire", props: { variant: "secondary" } },
  { libelle: "Rose", props: { variant: "rose" } },
  { libelle: "Contour", props: { variant: "outline" } },
  { libelle: "Discret", props: { variant: "ghost" } },
  { libelle: "Lien", props: { variant: "link" } },
  { libelle: "Grand bouton", props: { size: "lg" } },
] as const

/** Boutons d'exemple : un clic affiche quel style a été essayé, pour qu'aucun bouton ne reste sans effet. */
export function BoutonsExemple() {
  const [dernier, setDernier] = useState<string | null>(null)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {EXEMPLES.map(({ libelle, props }) => (
          <Button key={libelle} {...props} onClick={() => setDernier(libelle)}>
            {libelle}
          </Button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-6 text-[0.9375rem] text-muted-foreground">
        {dernier && `Bouton d'exemple « ${dernier} » : il ne déclenche aucune action.`}
      </p>
    </div>
  )
}
