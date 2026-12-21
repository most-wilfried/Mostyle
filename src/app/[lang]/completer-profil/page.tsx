import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"

import { Chargement } from "@/components/espace/blocs"
import { FormulaireCompleterProfil } from "@/components/formulaires/formulaire-completer-profil"
import { EnTetePage } from "@/components/site/en-tete-page"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { CHEMIN_ESPACE, suiteSure, utilisateurCourant } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).completerProfil.titreMeta, robots: { index: false } }
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function PageCompleterProfil({ searchParams }: Props) {
  const c = (await getDictionnaire()).completerProfil
  return (
    <>
      <EnTetePage titre={c.titre} intro={c.intro} />
      <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
        <Suspense fallback={<Chargement />}>
          <Contenu searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  )
}

async function Contenu({ searchParams }: Props) {
  const langue = await getLangue()
  const suite = suiteSure((await searchParams).suite)
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, "/connexion"))
  if (u.telephone) redirect(lien(langue, suite ?? CHEMIN_ESPACE[u.espace]))
  return <FormulaireCompleterProfil email={u.email} prenom={u.prenom} nom={u.nom} suite={suite} />
}
