import type { Metadata } from "next"

import { MotDePasseOublie } from "@/components/comptes-codes/mot-de-passe-oublie"
import { EnTetePage } from "@/components/site/en-tete-page"
import { getDictionnaire } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).codesEmail.motDePasse.titreMeta, robots: { index: false } }
}

export default async function PageMotDePasseOublie() {
  const m = (await getDictionnaire()).codesEmail.motDePasse
  return (
    <>
      <EnTetePage titre={m.titre} intro={m.intro} />
      <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
        <MotDePasseOublie />
      </div>
    </>
  )
}
