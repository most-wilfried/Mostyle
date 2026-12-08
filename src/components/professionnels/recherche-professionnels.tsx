"use client"

import { useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { HouseIcon, LoaderCircleIcon, LocateFixedIcon, MessageCircleIcon, SendIcon, StoreIcon, UsersIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { distanceKm, professionnelsEn, VILLES, type Ville } from "@/data/professionnels"
import { estService, recoitAuSalon, seDeplace, SERVICES } from "@/data/services"
import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

import { CarteProfessionnel } from "./carte-professionnel"

type Lieu = "salon" | "domicile" | "partout"
type Position = { lat: number; lng: number }
type EtatPosition = "inconnue" | "en-cours" | "ok" | "refusee"

const LIEUX: { valeur: Lieu; icone: typeof StoreIcon }[] = [
  { valeur: "salon", icone: StoreIcon },
  { valeur: "domicile", icone: HouseIcon },
  { valeur: "partout", icone: UsersIcon },
]

/*
 * Trouver un professionnel : prestation, lieu (salon proche ou domicile) et proximité.
 * La prestation, le lieu et la ville sont gardés dans l'adresse. La position GPS reste
 * dans le navigateur : elle n'est ni envoyée ni enregistrée.
 */
export function RechercheProfessionnels() {
  const params = useSearchParams()
  const router = useRouter()
  const chemin = usePathname()
  const { langue, t } = useLangue()
  const p = t.pages.professionnels

  const service = estService(params.get("service")) ? params.get("service")! : null
  const lieu: Lieu = params.get("lieu") === "salon" || params.get("lieu") === "domicile" ? (params.get("lieu") as Lieu) : "partout"
  const ville: Ville | null = params.get("ville") === "douala" || params.get("ville") === "yaounde" ? (params.get("ville") as Ville) : null

  const [position, setPosition] = useState<Position | null>(null)
  const [etat, setEtat] = useState<EtatPosition>("inconnue")
  const [demande, setDemande] = useState<string | null>(null)

  function changer(cle: "service" | "lieu" | "ville", valeur: string | null) {
    const suivants = new URLSearchParams(params.toString())
    if (!valeur || valeur === "partout") suivants.delete(cle)
    else suivants.set(cle, valeur)
    const texte = suivants.toString()
    router.replace(texte ? `${chemin}?${texte}` : chemin, { scroll: false })
  }

  function localiser() {
    if (!("geolocation" in navigator)) {
      setEtat("refusee")
      return
    }
    setEtat("en-cours")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setEtat("ok")
        changer("ville", null)
      },
      () => setEtat("refusee"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  const origine = position ?? (ville ? VILLES[ville].position : null)

  const resultats = useMemo(() => {
    let liste = professionnelsEn(langue)
    if (service) liste = liste.filter((pro) => (pro.services as string[]).includes(service))
    if (lieu === "salon") liste = liste.filter((pro) => recoitAuSalon(pro.deplacement))
    if (lieu === "domicile") liste = liste.filter((pro) => seDeplace(pro.deplacement))
    const avecDistance = liste.map((pro) => ({ pro, distance: origine ? distanceKm(origine, pro.position) : undefined }))
    if (origine) avecDistance.sort((a, b) => a.distance! - b.distance!)
    return avecDistance
  }, [langue, service, lieu, origine])

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <fieldset>
          <legend className="text-[0.9375rem] font-semibold">{p.ouQuestion}</legend>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {LIEUX.map(({ valeur, icone: Icone }) => (
              <label
                key={valeur}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-2xl border-2 bg-card p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
                  lieu === valeur ? "border-accent-strong" : "border-border hover:border-input",
                )}
              >
                <input type="radio" name="lieu" value={valeur} checked={lieu === valeur} onChange={() => changer("lieu", valeur)} className="sr-only" />
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", valeur === "salon" ? "bg-sky" : valeur === "domicile" ? "bg-rose-soft" : "bg-mint")}>
                  <Icone aria-hidden="true" className="size-5" />
                </span>
                <span>
                  <span className="block font-bold">{p.lieux[valeur].titre}</span>
                  <span className="block text-sm text-muted-foreground">{p.lieux[valeur].texte}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <Button type="button" variant="outline" onClick={localiser} disabled={etat === "en-cours"} className="w-full md:w-auto">
            {etat === "en-cours" ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <LocateFixedIcon aria-hidden="true" />}
            {etat === "en-cours" ? p.positionEnCours : p.maPosition}
          </Button>
          <span className="text-center text-sm text-muted-foreground md:px-1">{p.ou}</span>
          <div className="flex items-center gap-2">
            <label htmlFor="ville" className="text-[0.9375rem] font-semibold">
              {p.ville}
            </label>
            <select
              id="ville"
              value={position ? "" : (ville ?? "")}
              onChange={(e) => {
                setPosition(null)
                setEtat("inconnue")
                changer("ville", e.target.value || null)
              }}
              className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-card px-3 text-base md:flex-none"
            >
              <option value="">—</option>
              {(Object.keys(VILLES) as Ville[]).map((v) => (
                <option key={v} value={v}>
                  {VILLES[v].nom}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div aria-live="polite" className="space-y-1 text-sm">
          {etat === "ok" && <p className="font-semibold text-accent-strong">{p.positionOk}</p>}
          {etat === "refusee" && <p className="font-semibold text-destructive">{p.positionRefusee}</p>}
          {!position && ville && <p className="font-semibold text-accent-strong">{p.triVille.replace("{ville}", VILLES[ville].nom)}</p>}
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
                onClick={() => changer("service", s)}
                className={cn(
                  "min-h-11 rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none",
                  service === s ? "border-accent-strong bg-primary" : "border-border bg-card hover:border-input",
                )}
              >
                {s ? t.services.noms[s] : p.toutes}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p aria-live="polite" className="mt-6 text-[0.9375rem] text-muted-foreground">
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
    </div>
  )
}
