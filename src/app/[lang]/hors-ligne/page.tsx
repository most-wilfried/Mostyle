import type { Metadata } from "next"
import { WifiOffIcon } from "lucide-react"

import { BoutonReessayer } from "@/components/pwa/bouton-reessayer"
import { getDictionnaire } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).horsLigne.titreMeta, robots: { index: false } }
}

/* Page montrée par l'application installée quand le réseau ne répond pas (gardée par le service worker). */
export default async function HorsLigne() {
  const h = (await getDictionnaire()).horsLigne
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-2xl bg-sky">
        <WifiOffIcon className="size-7" />
      </span>
      <h1 className="mt-5 text-2xl font-bold">{h.titre}</h1>
      <p className="mt-2 text-muted-foreground">{h.texte}</p>
      <BoutonReessayer libelle={h.reessayer} />
    </div>
  )
}
