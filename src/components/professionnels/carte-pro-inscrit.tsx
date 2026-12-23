import Image from "next/image"
import Link from "next/link"
import { HouseIcon, ImagesIcon, MapPinIcon, NavigationIcon, StoreIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { texteDistance } from "@/data/quartiers"
import { recoitAuSalon, seDeplace, specialitesOrdonnees, type Deplacement, type Service } from "@/data/services"
import { lien, type Langue } from "@/i18n/config"
import { fcfa } from "@/lib/site"
import type { Dictionnaire } from "@/i18n/dictionnaires/fr"

type Pro = {
  userId: string
  nom: string
  services: string[]
  specialites?: string[]
  deplacement: string
  ville: string
  quartier: string
  presentation: string | null
  nbRealisations: number
  photo: string | null
  prixDepart?: number | null
  misEnAvant?: boolean
}

/* Carte d'un professionnel inscrit (compte réel), qui mène à sa page publique. */
export function CarteProInscrit({ pro, langue, t, distance }: { pro: Pro; langue: Langue; t: Dictionnaire; distance?: number }) {
  const d = pro.deplacement as Deplacement
  const specialites = specialitesOrdonnees(pro.specialites ?? [])
  return (
    <Link
      href={lien(langue, `/pro/${pro.userId}`)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
    >
      {pro.photo && (
        <div className="relative aspect-[16/10] bg-muted">
          <Image src={pro.photo} alt="" fill unoptimized sizes="(min-width: 1024px) 360px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-3">
          {!pro.photo && (
            <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-sky text-accent-strong text-lg font-bold">
              {pro.nom.slice(0, 1)}
            </span>
          )}
          <h3 className="min-w-0 text-lg leading-snug font-bold">{pro.nom}</h3>
        </div>
        {pro.misEnAvant && (
          <Badge variant="fixe" className="self-start">
            {t.paiements.badge}
          </Badge>
        )}
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
          {pro.quartier}, {pro.ville}
        </p>
        {distance !== undefined && (
          <p className="flex items-center gap-1 text-sm font-semibold">
            <NavigationIcon aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
            {texteDistance(distance, langue, t.pros)}
          </p>
        )}
        {pro.prixDepart != null && (
          <p className="text-[0.9375rem]">
            <span className="text-muted-foreground">{t.profilPro.aPartirDe} </span>
            <span className="font-bold">{fcfa(pro.prixDepart, langue)}</span>
          </p>
        )}
        <ul className="flex flex-wrap gap-1.5">
          {pro.services.map((s) => (
            <li key={s} className="rounded-full bg-sky px-2.5 py-0.5 text-[0.8125rem] font-medium">
              {t.services.noms[s as Service] ?? s}
            </li>
          ))}
        </ul>
        {specialites.length > 0 && (
          <p className="text-[0.875rem] text-muted-foreground">
            {specialites.slice(0, 3).map((s) => t.specialites.noms[s]).join(" · ")}
            {specialites.length > 3 ? ` · +${specialites.length - 3}` : ""}
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2 text-[0.8125rem] font-semibold text-muted-foreground">
          {recoitAuSalon(d) && (
            <span className="inline-flex items-center gap-1">
              <StoreIcon aria-hidden="true" className="size-4" />
              {t.pros.recoitSalon}
            </span>
          )}
          {seDeplace(d) && (
            <span className="inline-flex items-center gap-1">
              <HouseIcon aria-hidden="true" className="size-4" />
              {t.pros.seDeplace}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <ImagesIcon aria-hidden="true" className="size-4" />
            {pro.nbRealisations} {t.espace.nbRealisations}
          </span>
        </div>
      </div>
    </Link>
  )
}
