import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound, redirect } from "next/navigation"

import { FormulaireDemande } from "@/components/demandes/formulaire-demande"
import { Chargement } from "@/components/espace/blocs"
import { coiffuresEn } from "@/data/coiffures"
import { estService, estSpecialite, SPECIALITES, type Deplacement, type Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { absencesAVenir } from "@/lib/disponibilites"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).demande.titreMeta, robots: { index: false } }
}

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function PageDemande({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu params={params} searchParams={searchParams} />
    </Suspense>
  )
}

const premier = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ""

async function Contenu({ params, searchParams }: Props) {
  const { id } = await params
  const q = await searchParams
  const langue = await getLangue()
  const suite = `/pro/${id}/demande${q.prestation || q.coiffure ? `?${new URLSearchParams({ ...(q.prestation ? { prestation: premier(q.prestation) } : {}), ...(q.coiffure ? { coiffure: premier(q.coiffure) } : {}) })}` : ""}`
  const u = await exigerUtilisateur(langue, suite)
  const pro = await prisma.professionnel.findUnique({ where: { userId: id }, include: { user: { select: { prenom: true, nom: true } } } })
  if (!pro || pro.statut !== "actif") notFound()
  if (u.id === id) redirect(lien(langue, `/pro/${id}`))

  const services = pro.services.filter(estService) as Service[]
  // Pour chaque prestation : les spécialités du ou de la pro, ou toutes celles de la prestation s'il ou elle n'en a pas choisi.
  const specialites = Object.fromEntries(
    services.map((s) => {
      const siennes = (SPECIALITES[s] as readonly string[]).filter((x) => pro.specialites.includes(x))
      return [s, siennes.length ? siennes : [...SPECIALITES[s]]]
    }),
  ) as Record<Service, string[]>
  const coiffures = coiffuresEn(langue)
    .map((c) => ({ slug: c.slug, nom: c.nom }))
    .sort((a, b) => a.nom.localeCompare(b.nom, langue))
  const coiffureInitiale = coiffures.some((c) => c.slug === premier(q.coiffure)) ? premier(q.coiffure) : ""
  const prestationDemandee = premier(q.prestation)
  const prestationInitiale: Service =
    estService(prestationDemandee) && services.includes(prestationDemandee) ? prestationDemandee : coiffureInitiale && services.includes("coiffure") ? "coiffure" : services[0]
  const specialiteDemandee = premier(q.specialite)

  return (
    <FormulaireDemande
      pro={{ id, nom: pro.nomSalon ?? `${pro.user.prenom} ${pro.user.nom}`, deplacement: pro.deplacement as Deplacement }}
      services={services}
      specialites={specialites}
      coiffures={coiffures}
      absences={(await absencesAVenir(pro.id)).map(({ debut, fin }) => ({ debut, fin }))}
      initial={{
        prestation: prestationInitiale,
        coiffure: coiffureInitiale,
        specialite: estSpecialite(specialiteDemandee) ? specialiteDemandee : "",
      }}
    />
  )
}
