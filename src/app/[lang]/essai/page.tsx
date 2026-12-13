import type { Metadata } from "next"
import Link from "next/link"
import { CameraIcon, ScanFaceIcon, ShieldCheckIcon, TrashIcon } from "lucide-react"

import { PhotoDemo } from "@/components/photos/photo-demo"
import { HERO_DEMO } from "@/data/photos-demo"
import { ICONES_SERVICES } from "@/components/services/icone-service"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ESSAI_SERVICE, estService } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.essai.titreMeta }
}

const ICONES = [ShieldCheckIcon, ScanFaceIcon, TrashIcon]

export default async function PageEssai() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.pages.essai
  return (
    <>
      <EnTetePage titre={p.titre} intro={p.intro}>
        <Badge variant="bientot" className="mt-4">
          {p.bientot}
        </Badge>
      </EnTetePage>
      <section aria-labelledby="titre-types" className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6">
        <h2 id="titre-types" className="titre-section">
          {p.typesTitre}
        </h2>
        <ul className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {p.types.map(({ service, texte }) => {
            if (!estService(service)) return null
            const Icone = ICONES_SERVICES[service]
            const demo = ESSAI_SERVICE[service] === "demonstration"
            return (
              <li key={service} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
                <Badge variant={demo ? "simulation" : "bientot"} className="self-start">
                  {demo ? p.demonstration : p.aVenir}
                </Badge>
                <span>
                  <span className="flex items-center gap-2 font-bold">
                    <Icone aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                    {t.services.noms[service]}
                  </span>
                  <span className="mt-0.5 block text-[0.875rem] text-muted-foreground">{texte}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </section>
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
          <PhotoDemo fichier={HERO_DEMO.avant} alt="" sizes="14rem" credit={false} className="aspect-[6/7] w-full rounded-xl" />
          <PhotoDemo fichier={HERO_DEMO.apres} alt="" sizes="14rem" className="mt-8 aspect-[6/7] w-full rounded-xl" />
        </div>
      </div>
    </>
  )
}
