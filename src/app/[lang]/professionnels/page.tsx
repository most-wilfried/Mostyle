import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"

import { CarteProInscrit } from "@/components/professionnels/carte-pro-inscrit"
import { ExemplesProfessionnels } from "@/components/professionnels/exemples-professionnels"
import { RechercheProfessionnels } from "@/components/professionnels/recherche-professionnels"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { lireLieu, origineDepuisParams } from "@/data/quartiers"
import { estService, estSpecialite, recoitAuSalon, seDeplace, type Deplacement, type Specialite } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prosActifs } from "@/lib/pros"
import { distancesDepuis } from "@/lib/proximite"
import { utilisateurCourant } from "@/lib/session"
import { trierPourGenre } from "@/lib/suggestions"

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getDictionnaire()).pages.professionnels
  return { title: p.titreMeta, description: p.descriptionMeta }
}

export default async function PageProfessionnels({ searchParams }: PageProps<"/[lang]/professionnels">) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.pages.professionnels
  return (
    <>
      <EnTetePage titre={p.titre} intro={p.intro} />
      <Suspense>
        <RechercheProfessionnels />
      </Suspense>
      <Suspense>
        <ProsInscrits searchParams={searchParams} />
      </Suspense>
      <Suspense>
        <ExemplesProfessionnels />
      </Suspense>
      <div className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
          <p className="text-lg font-bold">{p.encartTitre}</p>
          <p className="mt-1 text-muted-foreground">{p.encartTexte}</p>
          <Button asChild className="mt-4">
            <Link href={lien(langue, "/inscription?role=professionnel")}>{t.espacePro.bouton}</Link>
          </Button>
        </div>
      </div>
    </>
  )
}

/*
 * Professionnels inscrits et actifs ; pour un client connecté, triés selon son genre.
 * ?service= garde ceux et celles qui proposent la prestation ; ?lieu= garde le salon ou le domicile.
 * Avec un point de départ (?pres=, ?ville=, ?quartier=), PostGIS garde les profils à moins de 50 km,
 * du plus proche au plus loin ; à domicile, seulement ceux et celles dont la zone couvre ce point.
 * ?specialite= montre d'abord les spécialistes.
 */
async function ProsInscrits({ searchParams }: { searchParams: PageProps<"/[lang]/professionnels">["searchParams"] }) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const params = await searchParams
  const brut = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  const service = estService(brut(params.service)) ? brut(params.service)! : null
  const specialite = estSpecialite(brut(params.specialite)) ? (brut(params.specialite) as Specialite) : null
  const lieu = lireLieu(brut(params.lieu))
  const origine = origineDepuisParams((c) => brut(params[c]))
  const [moi, pros, distances] = await Promise.all([utilisateurCourant(), prosActifs(), origine ? distancesDepuis(origine.point) : null])
  let liste = trierPourGenre(pros, moi?.genre ?? null).filter((p) => p.userId !== moi?.id)
  const aucunInscrit = liste.length === 0
  if (service) liste = liste.filter((p) => p.services.includes(service))
  if (lieu === "salon") liste = liste.filter((p) => recoitAuSalon(p.deplacement as Deplacement))
  if (lieu === "domicile") liste = liste.filter((p) => seDeplace(p.deplacement as Deplacement))
  if (distances) {
    liste = liste.filter((p) => {
      const d = distances.get(p.userId)
      return d && (lieu !== "domicile" || d.km <= d.rayonKm)
    })
    liste.sort((a, b) => distances.get(a.userId)!.km - distances.get(b.userId)!.km)
  }
  // Mise en avant payée : ces profils passent devant (mention « Mis en avant » sur la carte).
  liste = [...liste.filter((p) => p.misEnAvant), ...liste.filter((p) => !p.misEnAvant)]
  // Tri stable : les spécialistes passent devant, l'ordre (par distance) reste le même entre eux.
  if (specialite) liste = [...liste.filter((p) => p.specialites.includes(specialite)), ...liste.filter((p) => !p.specialites.includes(specialite))]
  if (aucunInscrit) return null
  const p = t.pages.professionnels
  const sp = t.specialites
  // Retirer la spécialité garde les autres critères (prestation, lieu, quartier…).
  const sansSpecialite = new URLSearchParams(
    Object.entries(params).flatMap(([cle, v]) => (cle !== "specialite" && brut(v) ? [[cle, brut(v)!]] : [])),
  ).toString()
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6">
      <h2 className="titre-section">{t.pagePro.surMostyle}</h2>
      {moi?.genre === "homme" && <p className="mt-1 text-muted-foreground">{t.espace.suggestionsTexte.homme}</p>}
      {specialite && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-[0.9375rem]">
            <span className="font-semibold">{sp.filtre.replace("{specialite}", sp.noms[specialite])}</span>
            <span className="text-muted-foreground"> · {sp.filtreTexte}</span>
          </p>
          <Link
            href={lien(langue, sansSpecialite ? `/professionnels?${sansSpecialite}` : "/professionnels")}
            scroll={false}
            className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-accent-strong underline-offset-4 hover:underline"
          >
            {sp.retirerFiltre}
          </Link>
        </div>
      )}
      <p aria-live="polite" className="mt-4 text-[0.9375rem] text-muted-foreground">
        {liste.length} {liste.length > 1 ? p.resultats : p.resultat}
      </p>
      {liste.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-border bg-card p-6 text-center">{lieu === "domicile" && origine ? p.aucunDomicile : p.aucunInscrit}</p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {liste.map((pro) => (
            <li key={pro.userId}>
              <CarteProInscrit pro={pro} langue={langue} t={t} distance={distances?.get(pro.userId)?.km} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
