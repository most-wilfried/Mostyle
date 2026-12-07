import type { Metadata } from "next"
import Link from "next/link"

import { CarteProfessionnel } from "@/components/professionnels/carte-professionnel"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { professionnelsEn } from "@/data/professionnels"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getDictionnaire()).pages.professionnels
  return { title: p.titreMeta, description: p.descriptionMeta }
}

export default async function PageProfessionnels() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.pages.professionnels
  return (
    <>
      <EnTetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {professionnelsEn(langue).map((pro) => (
            <li key={pro.id}>
              <CarteProfessionnel pro={pro} langue={langue} t={t} />
            </li>
          ))}
        </ul>
        <div className="mt-10 rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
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
