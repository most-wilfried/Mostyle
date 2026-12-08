import Link from "next/link"

import { FONDS_SERVICES, ICONES_SERVICES } from "@/components/services/icone-service"
import { Badge } from "@/components/ui/badge"
import { ESSAI_SERVICE, SERVICES } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

/* Toutes les prestations : chaque carte mène aux professionnels qui la proposent. */
export async function Prestations() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const s = t.services
  return (
    <section id="prestations" aria-labelledby="titre-prestations" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="surtitre">{s.surtitre}</p>
        <h2 id="titre-prestations" className="titre-section mt-2 max-w-2xl">
          {s.titre}
        </h2>
        <p className="mt-2 max-w-xl text-muted-foreground">{s.texte}</p>
        <ul className="mt-8 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {SERVICES.map((service) => {
            const Icone = ICONES_SERVICES[service]
            const essai = ESSAI_SERVICE[service]
            return (
              <li key={service} className="apparition">
                <Link
                  href={lien(langue, `/professionnels?service=${service}`)}
                  aria-label={`${s.noms[service]} : ${s.voir}`}
                  className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${FONDS_SERVICES[service]}`}>
                      <Icone aria-hidden="true" className="size-5" />
                    </span>
                    {essai && (
                      <Badge variant={essai === "demonstration" ? "simulation" : "bientot"}>
                        {essai === "demonstration" ? s.essaiDemo : s.essaiBientot}
                      </Badge>
                    )}
                  </span>
                  <span>
                    <span className="block font-bold">{s.noms[service]}</span>
                    <span className="mt-0.5 block text-[0.875rem] text-muted-foreground">{s.textes[service]}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
