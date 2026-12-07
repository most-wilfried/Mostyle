import type { Metadata } from "next"
import Link from "next/link"

import { Vetement, type TypeVetement } from "@/components/illustrations/vetement"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.vetements.titreMeta }
}

const EXEMPLES: { type: TypeVetement; fond: string }[] = [
  { type: "chemise", fond: "bg-sky" },
  { type: "robe", fond: "bg-rose-soft" },
  { type: "tshirt", fond: "bg-mint/60" },
]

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
            <li key={e.type} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
              <div className={`flex h-56 items-center justify-center p-6 ${e.fond}`}>
                <Vetement type={e.type} className="h-full" />
              </div>
              <p className="p-4 font-bold">{p.noms[e.type]}</p>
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
