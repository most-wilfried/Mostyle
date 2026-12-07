import { HomeIcon, MapPinIcon } from "lucide-react"

import { Portrait } from "@/components/illustrations/portrait"
import { Badge } from "@/components/ui/badge"
import type { ProfessionnelExemple } from "@/data/professionnels"
import type { Langue } from "@/i18n/config"
import type { Dictionnaire } from "@/i18n/dictionnaires/fr"
import { fcfa } from "@/lib/site"

export function CarteProfessionnel({ pro, langue, t }: { pro: ProfessionnelExemple; langue: Langue; t: Dictionnaire }) {
  return (
    <article id={pro.id} className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-start gap-4">
        <Portrait {...pro.avatar} className="size-16 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold">{pro.nom}</h3>
          <p className="text-[0.9375rem] font-semibold text-accent-strong">{t.pros.metiers[pro.metier]}</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
            {pro.quartier}, {pro.ville}
          </p>
        </div>
      </div>
      <p className="mt-4 text-[0.9375rem] text-muted-foreground">{pro.specialite}</p>
      <div className="mt-4 rounded-xl bg-muted p-3.5">
        <p className="text-sm text-muted-foreground">{pro.prestation}</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-bold">
            {fcfa(pro.mainOeuvre, langue)}
            <span className="ml-1 text-[0.8125rem] font-medium text-muted-foreground">{t.pros.mainOeuvre}</span>
          </p>
          <Badge variant={pro.prix === "fixe" ? "fixe" : "discutable"}>{pro.prix === "fixe" ? t.pros.prixFixe : t.pros.discutable}</Badge>
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        {pro.domicile && (
          <span className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-muted-foreground">
            <HomeIcon aria-hidden="true" className="size-4" />
            {t.pros.seDeplace}
          </span>
        )}
        <Badge variant="exemple" className="ml-auto">
          {t.pros.profilExemple}
        </Badge>
      </div>
    </article>
  )
}
