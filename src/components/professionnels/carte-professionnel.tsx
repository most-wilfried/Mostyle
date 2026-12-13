import type { ReactNode } from "react"
import { HouseIcon, MapPinIcon, NavigationIcon, StoreIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { ProfessionnelExemple } from "@/data/professionnels"
import { recoitAuSalon, seDeplace } from "@/data/services"
import type { Langue } from "@/i18n/config"
import type { Dictionnaire } from "@/i18n/dictionnaires/fr"
import { fcfa } from "@/lib/site"

type Props = {
  pro: ProfessionnelExemple
  langue: Langue
  t: Dictionnaire
  /** Distance en kilomètres, quand la liste est triée par proximité. */
  distance?: number
  /** Bouton ou zone d'action affichée en bas de la carte. */
  action?: ReactNode
}

/* Initiales du nom, à la place d'une photo de profil. */
function initiales(nom: string) {
  return nom
    .split(/\s+/)
    .filter((m) => /^\p{L}/u.test(m))
    .slice(0, 2)
    .map((m) => m[0].toUpperCase())
    .join("")
}

export function CarteProfessionnel({ pro, langue, t, distance, action }: Props) {
  const [principal, ...autres] = pro.services
  return (
    <article id={pro.id} className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-start gap-4">
        <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-sky text-lg font-bold text-accent-strong">
          {initiales(pro.nom)}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold">{pro.nom}</h3>
          <p className="text-[0.9375rem] font-semibold text-accent-strong">{t.services.noms[principal]}</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
            {pro.quartier}, {pro.ville}
          </p>
          {distance !== undefined && (
            <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold">
              <NavigationIcon aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
              {t.pros.aKm.replace("{km}", distance.toLocaleString(langue === "fr" ? "fr-FR" : "en-GB", { maximumFractionDigits: distance < 10 ? 1 : 0 }))}
            </p>
          )}
        </div>
      </div>
      {autres.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {autres.map((s) => (
            <li key={s} className="rounded-full bg-sky px-2.5 py-0.5 text-[0.8125rem] font-medium">
              {t.services.noms[s]}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-[0.9375rem] text-muted-foreground">{pro.specialite}</p>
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
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4">
        {recoitAuSalon(pro.deplacement) && (
          <span className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-muted-foreground">
            <StoreIcon aria-hidden="true" className="size-4" />
            {t.pros.recoitSalon}
          </span>
        )}
        {seDeplace(pro.deplacement) && (
          <span className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-muted-foreground">
            <HouseIcon aria-hidden="true" className="size-4" />
            {t.pros.seDeplace}
          </span>
        )}
        <Badge variant="exemple" className="ml-auto">
          {t.pros.profilExemple}
        </Badge>
      </div>
      {action && <div className="pt-4">{action}</div>}
    </article>
  )
}
