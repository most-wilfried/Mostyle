"use client"

import { PaletteIcon } from "lucide-react"

import type { Couleur } from "@/data/couleurs"
import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

/*
 * « Changer de couleur » : garder les couleurs du modèle, une couleur populaire, ou une couleur
 * de la palette du téléphone (« Personnaliser », sélecteur natif : cercle ou nuancier selon l'appareil).
 * La valeur envoyée (champ `nom`) : vide, le slug d'une couleur, ou #rrggbb.
 * Les pastilles montrent la couleur du produit (donnée), pas une couleur du site.
 */
export function ChoixCouleur({ nom, couleurs, valeur, onChange }: { nom: string; couleurs: Couleur[]; valeur: string; onChange: (v: string) => void }) {
  const { langue, t } = useLangue()
  const c = t.essaiPhoto.couleur
  const perso = valeur.startsWith("#")
  const pilule = (actif: boolean) =>
    cn(
      "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[0.875rem] font-semibold transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30",
      actif ? "border-accent-strong bg-secondary" : "border-border bg-card hover:border-accent-strong/40",
    )
  return (
    <fieldset>
      <legend className="mb-1 text-[0.9375rem] font-semibold">{c.titre}</legend>
      <p className="mb-2 text-[0.875rem] text-muted-foreground">{c.aide}</p>
      <input type="hidden" name={nom} value={valeur} />
      <div className="flex flex-wrap gap-2">
        <label className={pilule(valeur === "")}>
          <input type="radio" name={`${nom}-choix`} checked={valeur === ""} onChange={() => onChange("")} className="sr-only" />
          {c.modele}
        </label>
        {couleurs.map((x) => (
          <label key={x.slug} className={pilule(valeur === x.slug)}>
            <input type="radio" name={`${nom}-choix`} checked={valeur === x.slug} onChange={() => onChange(x.slug)} className="sr-only" />
            <span aria-hidden="true" className="size-5 shrink-0 rounded-full border border-border" style={{ backgroundColor: x.hex }} />
            {langue === "fr" ? x.nom : x.en}
          </label>
        ))}
        <label className={pilule(perso)}>
          <input type="radio" name={`${nom}-choix`} checked={perso} onChange={() => onChange(couleurs[0]?.hex ?? "")} className="sr-only" />
          <PaletteIcon aria-hidden="true" className="size-4 text-accent-strong" />
          {c.personnaliser}
        </label>
      </div>
      {perso && (
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
          <input
            type="color"
            value={valeur}
            onChange={(ev) => onChange(ev.target.value)}
            className="h-11 w-16 shrink-0 cursor-pointer rounded-lg border border-input bg-card p-1"
          />
          <span>
            <span className="block font-semibold">{c.palette}</span>
            <span className="block text-[0.875rem] text-muted-foreground">{c.paletteAide}</span>
          </span>
        </label>
      )}
    </fieldset>
  )
}
