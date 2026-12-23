import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { FormulaireOngles, type ModeleOnglesChoix } from "@/components/essai/formulaire-ongles"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { MODELES_ONGLES } from "@/data/ongles"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { essaisDe, modeleDeRealisation } from "@/lib/essais"
import { utilisateurCourant } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).essaiOngles.titreMeta }
}

/* Essai d'ongles : un modèle posé sur la photo de la main, prise en direct. */
type Props = { searchParams: Promise<{ modele?: string; realisation?: string }> }

export default async function PageEssaiOngles({ searchParams }: Props) {
  const t = await getDictionnaire()
  const o = t.essaiOngles
  return (
    <>
      <EnTetePage titre={o.titre} intro={o.intro} />
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <section aria-label={o.formulaireTitre} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden="true" />}>
            <Essai searchParams={searchParams} />
          </Suspense>
        </section>
      </div>
    </>
  )
}

async function Essai({ searchParams }: Props) {
  const [langue, t, u, { modele, realisation }] = await Promise.all([getLangue(), getDictionnaire(), utilisateurCourant(), searchParams])
  const e = t.essaiPhoto
  if (!u) {
    const suite = encodeURIComponent(realisation ? `/essai/ongles?realisation=${realisation}` : modele ? `/essai/ongles?modele=${modele}` : "/essai/ongles")
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold">{e.connexionTitre}</h2>
        <p className="text-muted-foreground">{e.connexionTexte}</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="lg">
            <Link href={`${lien(langue, "/connexion")}?suite=${suite}`}>{e.seConnecter}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={lien(langue, "/inscription")}>{e.creerCompte}</Link>
          </Button>
        </div>
      </div>
    )
  }
  const { gratuitsRestants, test, solde } = await essaisDe(u.id, u.email)
  const modeles: ModeleOnglesChoix[] = MODELES_ONGLES.map((m) => ({
    slug: m.slug,
    nom: langue === "fr" ? m.nom : m.en.nom,
    resume: langue === "fr" ? m.resume : m.en.resume,
    photo: { src: `/ongles/${m.photo.fichier}`, largeur: m.photo.largeur, hauteur: m.photo.hauteur, auteur: m.photo.auteur, source: m.photo.source },
  }))
  // « Essayer sur moi » depuis une réalisation : sa photo (main) sert de modèle importé.
  const depuis = await modeleDeRealisation(realisation, "ongles")
  const modeleDepart = depuis?.photo ?? null
  const initiale = modeleDepart ? "perso" : modele === "perso" || (modele && modeles.some((m) => m.slug === modele)) ? modele : null
  return (
    <FormulaireOngles
      key={(initiale ?? "") + (modeleDepart ?? "")}
      modeles={modeles}
      initiale={initiale}
      modeleDepart={modeleDepart}
      gratuitsRestants={gratuitsRestants.ongles}
      test={test}
      solde={solde}
    />
  )
}
