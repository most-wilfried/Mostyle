import Link from "next/link"
import { ImagesIcon, InboxIcon, TagIcon } from "lucide-react"

import { Portrait } from "@/components/illustrations/portrait"
import { Button } from "@/components/ui/button"

const AVANTAGES = [
  { icone: ImagesIcon, titre: "Montrez vos travaux", texte: "Une vitrine avec vos réalisations, vos spécialités et votre quartier." },
  { icone: TagIcon, titre: "Fixez vos prix", texte: "Prix fixe ou discutable, selon les critères que vous choisissez." },
  { icone: InboxIcon, titre: "Recevez des demandes", texte: "Des clients qui ont déjà vu la coiffure sur eux et savent ce qu'ils veulent." },
]

export function EspacePro() {
  return (
    <section aria-labelledby="titre-pro" className="px-4 py-8 sm:px-6 sm:py-12">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-sky via-rose-soft to-mint p-6 sm:p-10 lg:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -bottom-10 hidden gap-3 opacity-90 lg:flex">
          <Portrait teinte="ebene" coiffure="twists-homme" fond="primary" className="size-40 rotate-[-6deg] rounded-3xl shadow-lift" />
          <Portrait teinte="caramel" coiffure="chignon" fond="rose" className="mt-10 size-40 rotate-[5deg] rounded-3xl shadow-lift" />
        </div>
        <div className="relative max-w-2xl">
          <p className="surtitre">Vous êtes professionnel ?</p>
          <h2 id="titre-pro" className="titre-section mt-2">
            Faites-vous connaître des clients qui vous cherchent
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
          <Button asChild size="lg" className="mt-7">
            <Link href="/inscription?role=professionnel">Créer mon profil professionnel</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
