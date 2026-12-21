"use client"

import { useState } from "react"
import { CheckIcon } from "lucide-react"

import { ICONES_SERVICES } from "@/components/services/icone-service"
import { SERVICES, SPECIALITES, type Service } from "@/data/services"
import { useLangue } from "@/i18n/client"

const PILULE =
  "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[0.875rem] font-medium transition-colors duration-200 hover:border-input has-[:checked]:border-accent-strong has-[:checked]:bg-sky has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20"

/*
 * Prestations proposées (champ « prestations »), puis, pour chaque prestation cochée,
 * ses spécialités facultatives (champ « specialites »). Une spécialité décochée avec sa prestation n'est pas envoyée.
 */
export function ChoixPrestations({
  services: servicesInitiaux = [],
  specialites: specialitesInitiales = [],
  aide,
  erreur,
  modification = false,
}: {
  services?: Service[]
  specialites?: string[]
  aide?: string
  erreur?: string
  /** Dans le profil : rappelle qu'on peut ajouter ou retirer une spécialité à tout moment. */
  modification?: boolean
}) {
  const { t } = useLangue()
  const fi = t.formulaires.inscription
  const sp = t.specialites
  const [choisis, setChoisis] = useState<Service[]>(servicesInitiaux)
  const [specialites, setSpecialites] = useState<string[]>(specialitesInitiales)

  const basculer = (s: Service, coche: boolean) => setChoisis((l) => (coche ? [...l, s] : l.filter((x) => x !== s)))
  const basculerSpecialite = (s: string, coche: boolean) => setSpecialites((l) => (coche ? [...l, s] : l.filter((x) => x !== s)))
  // Dans l'ordre de la liste générale, pas dans l'ordre des clics.
  const avecSpecialites = SERVICES.filter((s) => choisis.includes(s))

  return (
    <div className="space-y-5">
      <fieldset aria-describedby={erreur ? "prestations-erreur" : aide ? "prestations-aide" : undefined}>
        <legend className="text-[0.9375rem] font-semibold">{fi.prestations}</legend>
        {aide && (
          <p id="prestations-aide" className="text-[0.8125rem] text-muted-foreground">
            {aide}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap gap-2">
          {SERVICES.map((service) => {
            const Icone = ICONES_SERVICES[service]
            return (
              <label key={service} className={PILULE}>
                <input
                  type="checkbox"
                  name="prestations"
                  value={service}
                  checked={choisis.includes(service)}
                  onChange={(e) => basculer(service, e.target.checked)}
                  className="peer sr-only"
                />
                <Icone aria-hidden="true" className="size-4 shrink-0 text-muted-foreground peer-checked:hidden" />
                <CheckIcon aria-hidden="true" className="hidden size-4 shrink-0 animate-in text-accent-strong duration-200 zoom-in-50 peer-checked:block" />
                {t.services.noms[service]}
              </label>
            )
          })}
        </div>
        {erreur && (
          <p id="prestations-erreur" className="mt-1.5 text-[0.875rem] font-medium text-destructive">
            {erreur}
          </p>
        )}
      </fieldset>

      {avecSpecialites.length > 0 && (
        <div className="animate-in space-y-4 border-l-2 border-sky pl-4 duration-300 fade-in-0 motion-reduce:animate-none">
          <div>
            <p className="text-[0.9375rem] font-semibold">{sp.legende}</p>
            <p className="text-[0.8125rem] text-muted-foreground">{modification ? sp.aideProfil : sp.aide}</p>
          </div>
          {avecSpecialites.map((service) => (
            <fieldset key={service} className="animate-in duration-300 fade-in-0 motion-reduce:animate-none">
              <legend className="text-[0.875rem] font-semibold text-muted-foreground">
                {sp.pour.replace("{prestation}", t.services.noms[service].toLowerCase())}
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {SPECIALITES[service].map((s) => (
                  <label key={s} className={PILULE}>
                    <input
                      type="checkbox"
                      name="specialites"
                      value={s}
                      checked={specialites.includes(s)}
                      onChange={(e) => basculerSpecialite(s, e.target.checked)}
                      className="peer sr-only"
                    />
                    <CheckIcon aria-hidden="true" className="hidden size-4 shrink-0 animate-in text-accent-strong duration-200 zoom-in-50 peer-checked:block" />
                    {sp.noms[s]}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      )}
    </div>
  )
}
