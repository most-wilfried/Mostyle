import type { Metadata } from "next"
import Link from "next/link"

import { ShirtIcon } from "lucide-react"

import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.vetements.titreMeta }
}

const EXEMPLES = ["chemise", "robe", "tshirt"] as const

export default async function PageVetements() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.pages.vetements
  return (
    <>
      <EnTetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro}>
        <Badge variant="bientot" className="mt-4">
          {t.univers.bientot}
        </Badge>
      </EnTetePage>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="titre-section">{p.exemples}</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-3">
          {EXEMPLES.map((e) => (
            <li key={e} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex h-40 items-center justify-center bg-muted">
                <ShirtIcon aria-hidden="true" className="size-10 text-muted-foreground" strokeWidth={1.5} />
              </div>
              <p className="p-4 font-bold">{p.noms[e]}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[0.9375rem] text-muted-foreground">{p.aucunEssai}</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href={lien(langue, "/coiffures")}>{p.enAttendant}</Link>
        </Button>
      </div>
    </>
  )
}
