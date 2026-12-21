import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"

import { Chargement } from "@/components/espace/blocs"
import { VerificationEmail } from "@/components/comptes-codes/verification-email"
import { EnTetePage } from "@/components/site/en-tete-page"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { CHEMIN_ESPACE, suiteSure, utilisateurCourant } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).codesEmail.verification.titreMeta, robots: { index: false } }
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function PageVerifierEmail({ searchParams }: Props) {
  const v = (await getDictionnaire()).codesEmail.verification
  return (
    <>
      <EnTetePage titre={v.titre} intro={v.intro} />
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
  const { suite, envoye } = await searchParams
  const u = await utilisateurCourant()
  const chemin = suiteSure(suite)
  if (!u) redirect(lien(langue, `/connexion${chemin ? `?suite=${encodeURIComponent(chemin)}` : ""}`))
  if (u.emailVerifie) redirect(lien(langue, chemin ?? CHEMIN_ESPACE[u.espace]))
  return <VerificationEmail email={u.email} suite={chemin} dejaEnvoye={envoye === "1"} />
}
