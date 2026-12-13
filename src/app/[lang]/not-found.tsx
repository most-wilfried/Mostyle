import Link from "next/link"

import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export default async function PageIntrouvable() {
  const langue = await getLangue()
  const p = (await getDictionnaire()).pages.introuvable
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <p aria-hidden="true" className="text-6xl font-bold text-accent-strong tabular-nums">404</p>
      <h1 className="titre-section mt-4">{p.titre}</h1>
      <p className="mt-2 text-muted-foreground">{p.texte}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href={lien(langue, "/")}>{p.accueil}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={lien(langue, "/coiffures")}>{p.coiffures}</Link>
        </Button>
      </div>
    </div>
  )
}
