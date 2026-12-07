import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Portrait } from "@/components/illustrations/portrait"
import { Vetement } from "@/components/illustrations/vetement"
import { Badge } from "@/components/ui/badge"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

/*
 * Les trois univers. Les liens existent en HTML simple, sans dépendre d'aucune animation.
 * La galerie 3D prévue par le prompt n'est pas intégrée (voir docs/licences.md).
 */
export async function Univers() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const u = t.univers
  return (
    <section id="univers" aria-labelledby="titre-univers" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="surtitre">{u.surtitre}</p>
        <h2 id="titre-univers" className="titre-section mt-2 max-w-2xl">
          {u.titre}
        </h2>

        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          <li className="apparition">
            <Link
              href={lien(langue, "/coiffures?univers=homme")}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="grid h-52 grid-cols-3 gap-1.5 bg-rose-soft p-1.5">
                <Portrait teinte="brune" coiffure="degrade" fond="sky" barbe className="h-full w-full rounded-xl" />
                <Portrait teinte="ebene" coiffure="locks-homme" fond="rose" className="h-full w-full rounded-xl" />
                <Portrait teinte="claire" cheveux="chatain" coiffure="quiff" fond="mint" className="h-full w-full rounded-xl" />
              </div>
              <div className="flex flex-1 items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-xl font-bold">{u.homme}</h3>
                  <p className="text-[0.9375rem] text-muted-foreground">{u.hommeTexte}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRightIcon aria-hidden="true" className="size-5" />
                </span>
              </div>
            </Link>
          </li>
          <li className="apparition">
            <Link
              href={lien(langue, "/coiffures?univers=femme")}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="grid h-52 grid-cols-3 gap-1.5 bg-sky p-1.5">
                <Portrait teinte="caramel" coiffure="box-braids" fond="rose-soft" className="h-full w-full rounded-xl" />
                <Portrait teinte="claire" cheveux="blond" coiffure="longs-lisses" fond="primary" className="h-full w-full rounded-xl" />
                <Portrait teinte="ebene" coiffure="vanilles" fond="mint" className="h-full w-full rounded-xl" />
              </div>
              <div className="flex flex-1 items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-xl font-bold">{u.femme}</h3>
                  <p className="text-[0.9375rem] text-muted-foreground">{u.femmeTexte}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rose transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRightIcon aria-hidden="true" className="size-5" />
                </span>
              </div>
            </Link>
          </li>
          <li className="apparition">
            <Link
              href={lien(langue, "/vetements")}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative grid h-52 grid-cols-3 items-center gap-1.5 bg-mint/60 p-4">
                <Vetement type="chemise" className="h-full w-full" />
                <Vetement type="robe" className="h-full w-full" />
                <Vetement type="tshirt" className="h-full w-full" />
                <Badge variant="bientot" className="absolute top-3 right-3">
                  {u.bientot}
                </Badge>
              </div>
              <div className="flex flex-1 items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-xl font-bold">{u.vetements}</h3>
                  <p className="text-[0.9375rem] text-muted-foreground">{u.vetementsTexte}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mint transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRightIcon aria-hidden="true" className="size-5" />
                </span>
              </div>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  )
}
