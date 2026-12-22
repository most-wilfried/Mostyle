"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { MessageCircleIcon, SendIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { professionnelsEn } from "@/data/professionnels"
import { distanceKm, lireLieu, origineDepuisParams, RAYON_RECHERCHE_KM } from "@/data/quartiers"
import { estService, recoitAuSalon, seDeplace } from "@/data/services"
import { useLangue } from "@/i18n/client"

import { CarteProfessionnel } from "./carte-professionnel"

/*
 * Profils d'exemple (fictifs), filtrés et triés avec les mêmes critères que la recherche.
 * À retirer avant l'ouverture au public, avec src/data/professionnels.ts.
 */
export function ExemplesProfessionnels() {
  const params = useSearchParams()
  const { langue, t } = useLangue()
  const p = t.pages.professionnels
  const [demande, setDemande] = useState<string | null>(null)

  const service = estService(params.get("service")) ? params.get("service")! : null
  const lieu = lireLieu(params.get("lieu"))
  const origine = origineDepuisParams((c) => params.get(c))?.point ?? null
  const cleOrigine = origine ? `${origine.lat},${origine.lng}` : ""

  const resultats = useMemo(() => {
    let liste = professionnelsEn(langue)
    if (service) liste = liste.filter((pro) => (pro.services as string[]).includes(service))
    if (lieu === "salon") liste = liste.filter((pro) => recoitAuSalon(pro.deplacement))
    if (lieu === "domicile") liste = liste.filter((pro) => seDeplace(pro.deplacement))
    let avecDistance = liste.map((pro) => ({ pro, distance: origine ? distanceKm(origine, pro.position) : undefined }))
    if (origine) avecDistance = avecDistance.filter((x) => x.distance! <= RAYON_RECHERCHE_KM).sort((a, b) => a.distance! - b.distance!)
    return avecDistance
    // cleOrigine résume « origine » : évite de recalculer à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [langue, service, lieu, cleOrigine])

  return (
    <section aria-labelledby="titre-exemples" className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <h2 id="titre-exemples" className="titre-section">
        {p.exemplesTitre}
      </h2>
      <p className="mt-1 text-muted-foreground">{p.exemplesTexte}</p>
      <p aria-live="polite" className="mt-4 text-[0.9375rem] text-muted-foreground">
        {resultats.length} {resultats.length > 1 ? p.resultats : p.resultat}
      </p>

      {resultats.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-border bg-card p-6 text-center">{p.aucun}</p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {resultats.map(({ pro, distance }) => (
            <li key={pro.id}>
              <CarteProfessionnel
                pro={pro}
                langue={langue}
                t={t}
                distance={distance}
                action={
                  demande === pro.id ? (
                    <div role="status" className="rounded-xl border border-mint bg-mint/50 p-3.5 text-[0.9375rem]">
                      <p className="flex items-center gap-2 font-bold">
                        <MessageCircleIcon aria-hidden="true" className="size-4" />
                        {p.demandeTitre}
                      </p>
                      <p className="mt-1">{p.demandeTexte.replace("{nom}", pro.nom)}</p>
                      <button type="button" onClick={() => setDemande(null)} className="mt-2 min-h-11 font-semibold text-accent-strong underline underline-offset-4">
                        {t.site.fermer}
                      </button>
                    </div>
                  ) : (
                    <Button type="button" className="w-full" onClick={() => setDemande(pro.id)}>
                      <SendIcon aria-hidden="true" />
                      {p.demander}
                    </Button>
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
