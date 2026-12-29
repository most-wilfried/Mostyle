import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ScanFaceIcon, ShieldCheckIcon, TrashIcon } from "lucide-react"

import { FormulaireEssai, type CoiffureChoix } from "@/components/essai/formulaire-essai"
import { ICONES_SERVICES } from "@/components/services/icone-service"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { coiffuresEn } from "@/data/coiffures"
import { ESSAI_SERVICE, estService, type Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { essaisDe, modeleDeRealisation } from "@/lib/essais"
import { utilisateurCourant } from "@/lib/session"

/** Essais à venir qui ont déjà un catalogue de modèles en photo. */
const CATALOGUE_SERVICE: Partial<Record<Service, string>> = { maquillage: "/maquillage", microblading: "/sourcils", cils: "/cils" }

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.essai.titreMeta }
}

const ICONES = [ShieldCheckIcon, ScanFaceIcon, TrashIcon]

type Props = { searchParams: Promise<{ coiffure?: string; realisation?: string }> }

export default async function PageEssai({ searchParams }: Props) {
  const [t, langue] = await Promise.all([getDictionnaire(), getLangue()])
  const p = t.pages.essai
  return (
    <>
      <EnTetePage titre={p.titre} intro={p.intro} />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-10 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section aria-label={t.essaiPhoto.formulaireTitre} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden="true" />}>
            <Essai searchParams={searchParams} />
          </Suspense>
        </section>
        <div>
          <h2 className="titre-section">{p.comment}</h2>
          <ol className="mt-5 space-y-3">
            {p.etapes.map((texte, i) => (
              <li key={texte} className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                <span className="pt-1">{texte}</span>
              </li>
            ))}
          </ol>
          <ul className="mt-7 space-y-2.5 border-t border-border pt-6">
            {p.engagements.map((texte, i) => {
              const Icone = ICONES[i]
              return (
                <li key={texte} className="flex gap-3 text-[0.9375rem]">
                  <Icone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-mint-strong" />
                  {texte}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <section aria-labelledby="titre-types" className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <h2 id="titre-types" className="titre-section">
          {p.typesTitre}
        </h2>
        <ul className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {p.types.map(({ service, texte }) => {
            if (!estService(service)) return null
            const Icone = ICONES_SERVICES[service]
            const dispo = ESSAI_SERVICE[service] === "demonstration"
            return (
              <li key={service} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
                <Badge variant={dispo ? "simulation" : "bientot"} className="self-start">
                  {dispo ? p.demonstration : p.aVenir}
                </Badge>
                <span>
                  <span className="flex items-center gap-2 font-bold">
                    <Icone aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                    {t.services.noms[service]}
                  </span>
                  <span className="mt-0.5 block text-[0.875rem] text-muted-foreground">{texte}</span>
                </span>
                {dispo && (service === "ongles" || service === "manucure") && (
                  <Button asChild variant="outline" className="mt-auto self-start">
                    <Link href={lien(langue, "/essai/ongles")}>{t.essaiOngles.essayer}</Link>
                  </Button>
                )}
                {!dispo && CATALOGUE_SERVICE[service] && (
                  <Button asChild variant="outline" className="mt-auto self-start">
                    <Link href={lien(langue, CATALOGUE_SERVICE[service])}>{t.services.voirModeles}</Link>
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}

/** Formulaire pour une personne connectée, sinon invitation à se connecter. */
async function Essai({ searchParams }: Props) {
  const [langue, t, u, { coiffure, realisation }] = await Promise.all([getLangue(), getDictionnaire(), utilisateurCourant(), searchParams])
  const e = t.essaiPhoto
  if (!u) {
    const suite = encodeURIComponent(realisation ? `/essai?realisation=${realisation}` : coiffure ? `/essai?coiffure=${coiffure}` : "/essai")
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold">{e.connexionTitre}</h2>
        <p className="text-muted-foreground">{e.connexionTexte}</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="lg">
            <Link href={lien(langue, `/connexion?suite=${suite}`)}>{e.seConnecter}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={lien(langue, "/inscription")}>{e.creerCompte}</Link>
          </Button>
        </div>
      </div>
    )
  }
  const { gratuitsRestants, test, solde } = await essaisDe(u.id, u.email)
  const coiffures: CoiffureChoix[] = coiffuresEn(langue)
    .map((c) => ({
      slug: c.slug,
      nom: c.nom,
      photo: c.photo ? { src: `/coiffures/${c.photo.fichier}`, largeur: c.photo.largeur, hauteur: c.photo.hauteur } : null,
      barbe: c.univers === "homme" || c.barbe === true,
    }))
    .sort((a, b) => a.nom.localeCompare(b.nom, langue))
  // « Essayer sur moi » depuis une réalisation : sa coiffure du catalogue, sinon sa photo comme modèle.
  const depuis = await modeleDeRealisation(realisation, "coiffure")
  const demandee = depuis?.coiffure ?? coiffure
  const catalogue = demandee && coiffures.some((c) => c.slug === demandee) ? demandee : null
  const modeleDepart = !catalogue && depuis?.photo ? depuis.photo : null
  const initiale = catalogue ?? (modeleDepart || demandee === "perso" ? "perso" : null)
  return (
    <FormulaireEssai
      key={(initiale ?? "") + (modeleDepart ?? "")}
      coiffures={coiffures}
      initiale={initiale}
      modeleDepart={modeleDepart}
      gratuitsRestants={gratuitsRestants.coiffure}
      test={test}
      solde={solde}
    />
  )
}
