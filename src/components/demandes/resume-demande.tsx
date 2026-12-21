"use client"

import Image from "next/image"
import { CalendarIcon, HouseIcon, MessageSquareTextIcon, StoreIcon, WalletIcon } from "lucide-react"

import type { Service, Specialite } from "@/data/services"
import { useLangue } from "@/i18n/client"
import type { DemandeFil } from "@/lib/demandes"
import { fcfa } from "@/lib/site"
import { cn } from "@/lib/utils"

export const COULEUR_STATUT: Record<DemandeFil["statut"], string> = {
  nouvelle: "bg-rose-soft",
  en_discussion: "bg-sky",
  confirmee: "bg-mint",
  refusee: "bg-muted text-muted-foreground",
  annulee: "bg-muted text-muted-foreground",
}

export function PastilleStatut({ statut }: { statut: DemandeFil["statut"] }) {
  const { t } = useLangue()
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold", COULEUR_STATUT[statut])}>{t.demande.statuts[statut]}</span>
}

/** Le contenu d'une demande : prestation, jour, lieu, budget, message et photo. */
export function ResumeDemande({ demande: d, photo = true }: { demande: DemandeFil; photo?: boolean }) {
  const { langue, t } = useLangue()
  const dm = t.demande
  const jour = new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Douala" }).format(new Date(d.jour))
  return (
    <div className="space-y-2 text-[0.9375rem]">
      <p className="font-bold">
        {t.services.noms[d.prestation as Service] ?? d.prestation}
        {d.specialite && <span className="font-medium text-muted-foreground"> · {t.specialites.noms[d.specialite as Specialite] ?? d.specialite}</span>}
      </p>
      {d.coiffure && <p className="text-muted-foreground">{dm.coiffure} : <span className="font-medium text-foreground">{d.coiffure}</span></p>}
      <ul className="space-y-1.5">
        <li className="flex items-start gap-2">
          <CalendarIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <span className="first-letter:uppercase">
            {jour} · {dm.moments[d.moment]}
          </span>
        </li>
        <li className="flex items-start gap-2">
          {d.lieu === "salon" ? <StoreIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> : <HouseIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
          <span>
            {dm.lieux[d.lieu]}
            {d.quartier ? ` · ${d.quartier}` : ""}
          </span>
        </li>
        {d.budget !== null && (
          <li className="flex items-start gap-2">
            <WalletIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span>{dm.budgetDe.replace("{montant}", fcfa(d.budget, langue))}</span>
          </li>
        )}
        {d.message && (
          <li className="flex items-start gap-2">
            <MessageSquareTextIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 break-words whitespace-pre-line">{d.message}</span>
          </li>
        )}
      </ul>
      {photo && d.photo && (
        <a href={d.photo} target="_blank" rel="noopener" className="block w-fit" aria-label={dm.photo}>
          <span className="relative block size-24 overflow-hidden rounded-xl border border-border bg-muted">
            <Image src={d.photo} alt={dm.photo} fill unoptimized sizes="96px" className="object-cover" />
          </span>
        </a>
      )}
    </div>
  )
}
