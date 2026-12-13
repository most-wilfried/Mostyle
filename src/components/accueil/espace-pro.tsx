import Link from "next/link"
import { ImagesIcon, InboxIcon, TagIcon } from "lucide-react"

import { PhotoDemo } from "@/components/photos/photo-demo"
import { Button } from "@/components/ui/button"

import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

const ICONES = [ImagesIcon, TagIcon, InboxIcon]

export async function EspacePro() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const AVANTAGES = t.espacePro.avantages.map((a, i) => ({ ...a, icone: ICONES[i] }))
  return (
    <section aria-labelledby="titre-pro" className="px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl border border-border bg-sky lg:grid-cols-[1fr_20rem]">
        <div className="p-6 sm:p-10 lg:p-12">
          <p className="surtitre">{t.espacePro.surtitre}</p>
          <h2 id="titre-pro" className="titre-section mt-2">
            {t.espacePro.titre}
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {AVANTAGES.map((a) => (
              <li key={a.titre}>
                <a.icone aria-hidden="true" className="size-6 text-accent-strong" />
                <h3 className="mt-2 font-bold">{a.titre}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{a.texte}</p>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-7 w-full sm:w-auto">
            <Link href={lien(langue, "/inscription?role=professionnel")}>{t.espacePro.bouton}</Link>
          </Button>
        </div>
        <PhotoDemo fichier="tresses-fulani.jpg" alt="" sizes="20rem" className="hidden h-full min-h-80 lg:block" />
      </div>
    </section>
  )
}
