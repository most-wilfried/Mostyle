import Link from "next/link"

import { ICONES_SERVICES } from "@/components/services/icone-service"
import { Badge } from "@/components/ui/badge"
import { ESSAI_SERVICE, SERVICES, type Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

/* Toutes les prestations : chaque carte mène aux professionnels qui la proposent. */
/** Prestations qui ont des modèles en photo : la carte mène aux modèles, les autres aux professionnel(le)s. */
const MODELES_SERVICE: Partial<Record<Service, string>> = {
  coiffure: "/coiffures",
  barbier: "/coiffures?univers=homme",
  ongles: "/ongles",
  manucure: "/ongles",
  maquillage: "/maquillage",
  microblading: "/sourcils",
  cils: "/cils",
}

export async function Prestations() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const s = t.services
  return (
    <section id="prestations" aria-labelledby="titre-prestations" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="titre-prestations" className="titre-section max-w-2xl">
          {s.titre}
        </h2>
        <p className="mt-2 max-w-xl text-muted-foreground">{s.texte}</p>
        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {SERVICES.map((service) => {
            const Icone = ICONES_SERVICES[service]
            const essai = ESSAI_SERVICE[service]
            return (
              <li key={service} className="apparition">
                <Link
                  href={lien(langue, MODELES_SERVICE[service] ?? `/professionnels?service=${service}`)}
                  aria-label={`${s.noms[service]} : ${MODELES_SERVICE[service] ? s.voirModeles : s.voir}`}
                  className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-3.5 sm:p-4 transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
                >
                  <span>
                    <span className="flex items-center gap-2 font-bold leading-snug">
                      <Icone aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                      {s.noms[service]}
                    </span>
                    <span className="mt-0.5 block text-[0.875rem] text-muted-foreground">{s.textes[service]}</span>
                  </span>
                  {essai && (
                    <Badge variant={essai === "demonstration" ? "simulation" : "bientot"} className="mt-auto max-w-full whitespace-normal">
                      {essai === "demonstration" ? s.essaiDemo : s.essaiBientot}
                    </Badge>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
