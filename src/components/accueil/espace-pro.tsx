import Link from "next/link"
import { ImagesIcon, InboxIcon, TagIcon } from "lucide-react"

import { Portrait } from "@/components/illustrations/portrait"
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
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-sky via-rose-soft to-mint p-6 sm:p-10 lg:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -bottom-10 hidden gap-3 opacity-90 lg:flex">
          <Portrait teinte="ebene" coiffure="twists-homme" fond="primary" className="size-40 rotate-[-6deg] rounded-3xl shadow-lift" />
          <Portrait teinte="caramel" coiffure="chignon" fond="rose" className="mt-10 size-40 rotate-[5deg] rounded-3xl shadow-lift" />
        </div>
        <div className="relative max-w-2xl">
          <p className="surtitre">{t.espacePro.surtitre}</p>
          <h2 id="titre-pro" className="titre-section mt-2">
            {t.espacePro.titre}
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {AVANTAGES.map((a) => (
              <li key={a.titre} className="rounded-2xl bg-card/80 p-4 backdrop-blur">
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
      </div>
    </section>
  )
}
