import type { Metadata } from "next"

import { FormulaireContact } from "@/components/formulaires/formulaire-contact"
import { EnTetePage } from "@/components/site/en-tete-page"
import { getDictionnaire } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.contact.titreMeta }
}

export default async function PageContact() {
  const p = (await getDictionnaire()).pages.contact
  return (
    <>
      <EnTetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
        <FormulaireContact />
      </div>
    </>
  )
}
