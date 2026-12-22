"use client"

import { useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { HouseIcon, LoaderCircleIcon, LocateFixedIcon, StoreIcon, UsersIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { arrondir, estVille, lireLieu, origineDepuisParams, QUARTIERS, VILLES, type Lieu, type Ville } from "@/data/quartiers"
import { estService, SERVICES } from "@/data/services"
import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

import { ChoixSegmente } from "@/components/formulaires/choix-segmente"

const LIEUX: { valeur: Lieu; icone: typeof StoreIcon }[] = [
  { valeur: "salon", icone: StoreIcon },
  { valeur: "domicile", icone: HouseIcon },
  { valeur: "partout", icone: UsersIcon },
]

const CHAMP = "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"

/*
 * Critères de recherche : prestation, lieu (salon ou domicile) et point de départ.
 * Tout est gardé dans l'adresse (?service=, ?lieu=, ?ville=, ?quartier=, ?pres=) : la page
 * cherche ensuite dans la base, du plus proche au plus loin. La position du téléphone est
 * arrondie à environ 1 km avant de quitter l'appareil, et n'est jamais enregistrée.
 */
export function RechercheProfessionnels() {
  const params = useSearchParams()
  const router = useRouter()
  const chemin = usePathname()
  const { t } = useLangue()
  const p = t.pages.professionnels

  const service = estService(params.get("service")) ? params.get("service")! : null
  const lieu = lireLieu(params.get("lieu"))
  const origine = origineDepuisParams((c) => params.get(c))
  const ville: Ville | null = origine?.ville ?? null
  const [recherche, setRecherche] = useState<"inconnue" | "en-cours" | "refusee">("inconnue")

  function changer(maj: Record<string, string | null>) {
    const suivants = new URLSearchParams(params.toString())
    for (const [cle, valeur] of Object.entries(maj)) {
      if (!valeur || valeur === "partout") suivants.delete(cle)
      else suivants.set(cle, valeur)
    }
    const texte = suivants.toString()
    router.replace(texte ? `${chemin}?${texte}` : chemin, { scroll: false })
  }

  function localiser() {
    if (!("geolocation" in navigator)) {
      setRecherche("refusee")
      return
    }
    setRecherche("en-cours")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const a = arrondir({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setRecherche("inconnue")
        changer({ pres: `${a.lat},${a.lng}`, ville: null, quartier: null })
      },
      () => setRecherche("refusee"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  let message: string | null = null
  if (origine?.source === "position") message = p.positionOk
  else if (origine?.source === "quartier") message = p.triQuartier.replace("{quartier}", origine.quartier!.nom).replace("{ville}", VILLES[origine.ville!].nom)
  else if (origine?.source === "ville") message = p.triVille.replace("{ville}", VILLES[origine.ville!].nom)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6">
      <div className="space-y-6">
        <ChoixSegmente<Lieu>
          name="lieu"
          legende={p.ouQuestion}
          valeur={lieu}
          onChange={(v) => changer({ lieu: v })}
          options={LIEUX.map(({ valeur, icone }) => ({ valeur, icone, label: p.lieux[valeur].titre, description: p.lieux[valeur].texte }))}
        />

        <fieldset>
          <legend className="text-[0.9375rem] font-semibold">{p.depuisOu}</legend>
          <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-end">
            {origine?.source === "position" ? (
              <Button type="button" variant="outline" onClick={() => changer({ pres: null })} className="w-full md:w-auto">
                <XIcon aria-hidden="true" />
                {p.oublierPosition}
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={localiser} disabled={recherche === "en-cours"} className="w-full md:w-auto">
                {recherche === "en-cours" ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <LocateFixedIcon aria-hidden="true" />}
                {recherche === "en-cours" ? p.positionEnCours : p.maPosition}
              </Button>
            )}
            <span className="text-center text-sm text-muted-foreground md:pb-3">{p.ou}</span>
            <div className="grid grid-cols-2 gap-3 md:w-[26rem]">
              <div className="min-w-0">
                <label htmlFor="ville" className="text-sm font-semibold">
                  {p.ville}
                </label>
                <select
                  id="ville"
                  value={origine?.source === "position" ? "" : (ville ?? "")}
                  onChange={(e) => changer({ ville: estVille(e.target.value) ? e.target.value : null, quartier: null, pres: null })}
                  className={cn(CHAMP, "mt-1")}
                >
                  <option value="">—</option>
                  {(Object.keys(VILLES) as Ville[]).map((v) => (
                    <option key={v} value={v}>
                      {VILLES[v].nom}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label htmlFor="quartier" className="text-sm font-semibold">
                  {p.quartier}
                </label>
                <select
                  id="quartier"
                  value={origine?.quartier?.id ?? ""}
                  disabled={!ville || origine?.source === "position"}
                  onChange={(e) => changer({ quartier: e.target.value || null })}
                  className={cn(CHAMP, "mt-1 disabled:opacity-60")}
                >
                  <option value="">{p.toutLaVille}</option>
                  {ville &&
                    QUARTIERS[ville].map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.nom}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>
        </fieldset>
        <div aria-live="polite" className="space-y-1 text-sm">
          {recherche === "refusee" && <p className="font-semibold text-destructive">{p.positionRefusee}</p>}
          {message && <p className="font-semibold text-accent-strong">{message}</p>}
          {lieu === "domicile" && origine && <p className="text-muted-foreground">{p.domicileNote}</p>}
          <p className="text-muted-foreground">{p.positionNote}</p>
        </div>

        <div>
          <p id="titre-prestation" className="text-[0.9375rem] font-semibold">
            {p.prestation}
          </p>
          <div role="group" aria-labelledby="titre-prestation" className="mt-2 flex flex-wrap gap-2">
            {[null, ...SERVICES].map((s) => (
              <button
                key={s ?? "toutes"}
                type="button"
                aria-pressed={service === s}
                onClick={() => changer({ service: s, specialite: null })}
                className={cn(
                  "min-h-11 rounded-full border px-3.5 text-[0.875rem] font-medium transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none",
                  service === s ? "border-accent-strong bg-sky" : "border-border bg-card text-muted-foreground hover:border-input hover:text-foreground",
                )}
              >
                {s ? t.services.noms[s] : p.toutes}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
