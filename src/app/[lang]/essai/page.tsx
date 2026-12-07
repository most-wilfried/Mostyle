import type { Metadata } from "next"
import Link from "next/link"
import { CameraIcon, ShieldCheckIcon, SparklesIcon, TrashIcon } from "lucide-react"

import { Portrait } from "@/components/illustrations/portrait"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.essai.titreMeta }
}

const ICONES = [ShieldCheckIcon, SparklesIcon, TrashIcon]

export default async function PageEssai() {
  const langue = await getLangue()
  const p = (await getDictionnaire()).pages.essai
  return (
    <>
      <EnTetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro}>
        <Badge variant="bientot" className="mt-4">
          {p.bientot}
        </Badge>
      </EnTetePage>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 md:grid-cols-2">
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
          <ul className="mt-7 space-y-2.5 rounded-2xl border border-border bg-card p-5">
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
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href={lien(langue, "/#essai")}>
                <CameraIcon aria-hidden="true" />
                {p.voirDemo}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={lien(langue, "/coiffures")}>{p.parcourir}</Link>
            </Button>
          </div>
        </div>
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
          <Portrait teinte="miel" coiffure="naturel-attache" fond="sky" className="aspect-[6/7] w-full rounded-2xl shadow-soft" />
          <Portrait teinte="miel" coiffure="vanilles" fond="rose-soft" className="mt-8 aspect-[6/7] w-full rounded-2xl shadow-lift" />
        </div>
      </div>
    </>
  )
}
