"use client"

import { useState, useTransition, type FormEvent, type ReactNode } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { CameraIcon, CheckCircle2Icon, HouseIcon, LoaderCircleIcon, LocateFixedIcon, MapPinIcon, PencilIcon, PlusIcon, StoreIcon, Trash2Icon, UsersIcon } from "lucide-react"

import { ajouterAbsence, enregistrerHoraires, enregistrerInformations, enregistrerTarif, envoyerPhotoProfil, supprimerAbsence, supprimerTarif, type JourHoraire, type ResultatProfil } from "@/app/actions/profil-pro"
import { Champ } from "@/components/formulaires/champ"
import { ChoixSegmente } from "@/components/formulaires/choix-segmente"
import { ChoixPrestations } from "@/components/professionnels/choix-prestations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { QUARTIERS, RAYONS_KM, villeDepuisNom, VILLES } from "@/data/quartiers"
import { type Deplacement, type Service } from "@/data/services"
import { useLangue } from "@/i18n/client"
import { jourCameroun, ORDRE_JOURS } from "@/lib/horaires"
import { reduirePhoto } from "@/lib/image-navigateur"
import { fcfa } from "@/lib/site"
import type { Clientele } from "@/lib/validation"

export type Profil = {
  nomSalon: string | null
  presentation: string | null
  photo: string | null
  services: Service[]
  specialites: string[]
  deplacement: Deplacement
  clientele: Clientele
  ville: string
  quartier: string
  fraisDeplacement: number | null
  rayonKm: number
  positionPrecise: boolean
}
export type TarifEdition = {
  id: string
  service: Service
  libelle: string
  prixMin: number
  prixMax: number | null
  type: "fixe" | "discutable"
  criteres: string | null
  dureeMinutes: number | null
  mechesAPart: boolean
}

const CHAMP_SELECT = "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"

/* Hook commun : envoi, message « Enregistré » ou erreur traduite. */
function useEnvoi() {
  const { t } = useLangue()
  const router = useRouter()
  const [enCours, demarrer] = useTransition()
  const [etat, setEtat] = useState<{ ok?: boolean; erreur?: string } | null>(null)
  const envoyer = (action: () => Promise<ResultatProfil>, apres?: () => void) =>
    demarrer(async () => {
      const r = await action()
      setEtat(r.erreur ? { erreur: t.profilPro.erreurs[r.erreur] } : { ok: true })
      if (r.ok) {
        apres?.()
        router.refresh()
      }
    })
  return { enCours, etat, envoyer }
}

function Retour({ etat }: { etat: { ok?: boolean; erreur?: string } | null }) {
  const { t } = useLangue()
  if (!etat) return null
  return etat.erreur ? (
    <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[0.875rem] font-medium text-destructive">
      {etat.erreur}
    </p>
  ) : (
    <p role="status" className="flex animate-in items-center gap-2 text-[0.875rem] font-semibold text-mint-strong duration-300 fade-in-0">
      <CheckCircle2Icon aria-hidden="true" className="size-4" />
      {t.profilPro.enregistre}
    </p>
  )
}

function Section({ id, titre, aide, children }: { id: string; titre: string; aide?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`titre-${id}`} className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 id={`titre-${id}`} className="text-lg font-bold">
        {titre}
      </h2>
      {aide && <p className="mt-0.5 text-[0.875rem] text-muted-foreground">{aide}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

/* ------------------------------------------------------------------ Photo */
function PhotoProfil({ photo, nom }: { photo: string | null; nom: string }) {
  const { t } = useLangue()
  const p = t.profilPro
  const { enCours, etat, envoyer } = useEnvoi()
  return (
    <Section id="photo" titre={p.photo} aide={p.photoAide}>
      <div className="flex items-center gap-4">
        <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky text-accent-strong text-3xl font-bold">
          {photo ? <Image src={photo} alt="" fill unoptimized sizes="96px" className="object-cover" /> : nom.slice(0, 1)}
          {enCours && (
            <span className="absolute inset-0 flex items-center justify-center bg-card/70">
              <LoaderCircleIcon aria-hidden="true" className="size-6 animate-spin" />
            </span>
          )}
        </span>
        <div className="space-y-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-4 text-[0.9375rem] font-semibold transition-colors hover:bg-muted has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20">
            <CameraIcon aria-hidden="true" className="size-4" />
            {photo ? p.changerPhoto : p.choisirPhoto}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                const d = new FormData()
                d.set("photo", await reduirePhoto(f, 1200))
                envoyer(() => envoyerPhotoProfil(d))
              }}
            />
          </label>
          <Retour etat={etat} />
        </div>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------ Informations */
function Informations({ profil }: { profil: Profil }) {
  const { t } = useLangue()
  const p = t.profilPro
  const fi = t.formulaires.inscription
  const { enCours, etat, envoyer } = useEnvoi()
  const [deplacement, setDeplacement] = useState<Deplacement>(profil.deplacement)
  const [clientele, setClientele] = useState<Clientele>(profil.clientele)
  const [presentation, setPresentation] = useState(profil.presentation ?? "")
  const [ville, setVille] = useState(profil.ville)
  const villeConnue = villeDepuisNom(ville)
  function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    envoyer(() => enregistrerInformations(d))
  }
  return (
    <Section id="informations" titre={p.informations}>
      <form onSubmit={soumettre} className="space-y-5">
        <Champ id="nomSalon" label={fi.nomSalon} aide={fi.aideNomSalon}>
          <Input id="nomSalon" name="nomSalon" defaultValue={profil.nomSalon ?? ""} maxLength={80} aria-describedby="nomSalon-aide" />
        </Champ>
        <Champ id="presentation" label={p.presentation} aide={`${p.presentationAide} (${presentation.length}/800)`}>
          <textarea
            id="presentation"
            name="presentation"
            rows={4}
            maxLength={800}
            value={presentation}
            onChange={(e) => setPresentation(e.target.value)}
            aria-describedby="presentation-aide"
            className="w-full rounded-lg border border-input bg-card px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
          />
        </Champ>
        <ChoixPrestations services={profil.services} specialites={profil.specialites} modification />
        <ChoixSegmente<Deplacement>
          name="deplacement"
          legende={fi.deplacement}
          valeur={deplacement}
          onChange={setDeplacement}
          options={[
            { valeur: "salon", label: t.pros.deplacements.salon, icone: StoreIcon, description: fi.deplacementsTextes.salon },
            { valeur: "domicile", label: t.pros.deplacements.domicile, icone: HouseIcon, description: fi.deplacementsTextes.domicile },
            { valeur: "les-deux", label: t.pros.deplacements["les-deux"], icone: UsersIcon, description: fi.deplacementsTextes["les-deux"] },
          ]}
        />
        {deplacement !== "salon" && (
          <div className="animate-in duration-300 fade-in-0">
            <Champ id="fraisDeplacement" label={p.fraisDeplacement} aide={p.fraisAide}>
              <Input id="fraisDeplacement" name="fraisDeplacement" type="number" min={0} step={500} inputMode="numeric" defaultValue={profil.fraisDeplacement ?? ""} aria-describedby="fraisDeplacement-aide" />
            </Champ>
            <div className="mt-4">
              <Champ id="rayonKm" label={p.rayon} aide={p.rayonAide}>
                <select id="rayonKm" name="rayonKm" defaultValue={profil.rayonKm} aria-describedby="rayonKm-aide" className={CHAMP_SELECT}>
                  {RAYONS_KM.map((r) => (
                    <option key={r} value={r}>
                      {p.rayonValeur.replace("{km}", String(r))}
                    </option>
                  ))}
                </select>
              </Champ>
            </div>
          </div>
        )}
        <ChoixSegmente<Clientele>
          name="clientele"
          legende={fi.clientele}
          valeur={clientele}
          onChange={setClientele}
          options={(["hommes", "femmes", "tous"] as const).map((c) => ({ valeur: c, label: fi.clienteles[c], description: fi.clienteleTexte[c] }))}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Champ id="ville" label={fi.ville}>
            <Input id="ville" name="ville" value={ville} onChange={(e) => setVille(e.target.value)} maxLength={60} autoComplete="address-level2" list="villes-connues" />
          </Champ>
          <Champ id="quartier" label={fi.quartier} aide={villeConnue ? p.quartierAide : undefined}>
            <Input
              id="quartier"
              name="quartier"
              defaultValue={profil.quartier}
              maxLength={80}
              autoComplete="address-level3"
              list={villeConnue ? "quartiers-connus" : undefined}
              aria-describedby={villeConnue ? "quartier-aide" : undefined}
            />
          </Champ>
          <datalist id="villes-connues">
            {Object.values(VILLES).map((v) => (
              <option key={v.nom} value={v.nom} />
            ))}
          </datalist>
          {villeConnue && (
            <datalist id="quartiers-connus">
              {QUARTIERS[villeConnue].map((q) => (
                <option key={q.id} value={q.nom} />
              ))}
            </datalist>
          )}
        </div>
        <PositionSalon precise={profil.positionPrecise} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={enCours}>
            {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
            {enCours ? p.enCours : p.enregistrer}
          </Button>
          <Retour etat={etat} />
        </div>
      </form>
    </Section>
  )
}

/*
 * Position du salon (ou du point de départ) : le centre du quartier par défaut, ou celle du téléphone.
 * Envoyée avec le formulaire, arrondie à environ 100 m côté serveur, et jamais affichée.
 */
function PositionSalon({ precise }: { precise: boolean }) {
  const { t } = useLangue()
  const p = t.profilPro
  const [mode, setMode] = useState<"garder" | "gps" | "quartier">(precise ? "garder" : "quartier")
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null)
  const [etat, setEtat] = useState<"repos" | "en-cours" | "refusee">("repos")
  function localiser() {
    if (!("geolocation" in navigator)) return setEtat("refusee")
    setEtat("en-cours")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPoint({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setMode("gps")
        setEtat("repos")
      },
      () => setEtat("refusee"),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    )
  }
  const parGps = mode === "gps" || mode === "garder"
  return (
    <div className="rounded-xl border border-border p-4">
      <p className="text-[0.9375rem] font-semibold">{p.positionTitre}</p>
      <p aria-live="polite" className="mt-1 flex items-start gap-1.5 text-[0.9375rem]">
        {parGps ? <LocateFixedIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-strong" /> : <MapPinIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-strong" />}
        <span>
          {mode === "gps" ? p.positionNouvelle : mode === "garder" ? p.positionGps : p.positionQuartier}
          {etat === "refusee" && <span className="block font-semibold text-destructive">{p.positionRefusee}</span>}
        </span>
      </p>
      <input type="hidden" name="modePosition" value={mode} />
      {point && mode === "gps" && (
        <>
          <input type="hidden" name="lat" value={point.lat} />
          <input type="hidden" name="lng" value={point.lng} />
        </>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={localiser} disabled={etat === "en-cours"} className="h-auto min-h-11 w-full py-2 whitespace-normal sm:w-auto">
          {etat === "en-cours" ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <LocateFixedIcon aria-hidden="true" />}
          {etat === "en-cours" ? p.positionEnCours : p.positionBouton}
        </Button>
        {parGps && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setMode("quartier")} className="h-auto min-h-11 w-full py-2 whitespace-normal sm:w-auto">
            <MapPinIcon aria-hidden="true" />
            {p.positionRetour}
          </Button>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{p.positionNote}</p>
    </div>
  )
}

/* ------------------------------------------------------------------ Tarifs */
function FormulaireTarif({ services, tarif, onFin }: { services: Service[]; tarif?: TarifEdition; onFin: () => void }) {
  const { t } = useLangue()
  const p = t.profilPro
  const { enCours, etat, envoyer } = useEnvoi()
  const [type, setType] = useState<"fixe" | "discutable">(tarif?.type ?? "fixe")
  function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    if (tarif) d.set("id", tarif.id)
    envoyer(() => enregistrerTarif(d), onFin)
  }
  return (
    <form onSubmit={soumettre} className="animate-in space-y-4 rounded-2xl border border-border bg-background p-4 duration-300 fade-in-0 slide-in-from-top-1">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Champ id="t-service" label={t.realisations.prestation}>
          <select id="t-service" name="service" defaultValue={tarif?.service ?? services[0]} className={CHAMP_SELECT}>
            {services.map((s) => (
              <option key={s} value={s}>
                {t.services.noms[s]}
              </option>
            ))}
          </select>
        </Champ>
        <Champ id="t-libelle" label={p.libelle}>
          <Input id="t-libelle" name="libelle" required maxLength={100} defaultValue={tarif?.libelle} placeholder={p.libelleExemple} />
        </Champ>
        <Champ id="t-min" label={p.prixMin}>
          <Input id="t-min" name="prixMin" type="number" required min={0} step={500} inputMode="numeric" defaultValue={tarif?.prixMin} />
        </Champ>
        <Champ id="t-max" label={p.prixMax}>
          <Input id="t-max" name="prixMax" type="number" min={0} step={500} inputMode="numeric" defaultValue={tarif?.prixMax ?? ""} />
        </Champ>
      </div>
      <ChoixSegmente<"fixe" | "discutable">
        name="type"
        legende={p.typePrix}
        valeur={type}
        onChange={setType}
        options={[
          { valeur: "fixe", label: t.pros.prixFixe },
          { valeur: "discutable", label: t.pros.discutable },
        ]}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Champ id="t-criteres" label={p.criteres}>
          <Input id="t-criteres" name="criteres" maxLength={200} defaultValue={tarif?.criteres ?? ""} placeholder={p.criteresExemple} />
        </Champ>
        <Champ id="t-duree" label={p.duree}>
          <Input id="t-duree" name="duree" type="number" min={5} max={1440} step={5} inputMode="numeric" defaultValue={tarif?.dureeMinutes ?? ""} />
        </Champ>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
        <input type="checkbox" name="mechesAPart" defaultChecked={tarif?.mechesAPart} className="size-5 shrink-0 accent-accent-strong" />
        {p.mechesAPart}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={enCours}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
          {p.enregistrer}
        </Button>
        <Button type="button" variant="ghost" onClick={onFin}>
          {p.annuler}
        </Button>
        <Retour etat={etat?.erreur ? etat : null} />
      </div>
    </form>
  )
}

function Tarifs({ services, tarifs }: { services: Service[]; tarifs: TarifEdition[] }) {
  const { langue, t } = useLangue()
  const p = t.profilPro
  const { enCours, envoyer } = useEnvoi()
  const [edition, setEdition] = useState<string | null>(null) // id, « nouveau » ou null
  return (
    <Section id="tarifs" titre={p.tarifs} aide={p.tarifsAide}>
      {tarifs.length === 0 && edition !== "nouveau" && <p className="mb-3 text-muted-foreground">{p.aucunTarif}</p>}
      <ul className="space-y-2">
        {tarifs.map((tr) =>
          edition === tr.id ? (
            <li key={tr.id}>
              <FormulaireTarif services={services} tarif={tr} onFin={() => setEdition(null)} />
            </li>
          ) : (
            <li key={tr.id} className="rounded-xl border border-border p-3">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 font-semibold">{tr.libelle}</p>
                <p className="shrink-0 text-right font-bold whitespace-nowrap">
                  {fcfa(tr.prixMin, langue)}
                  {tr.prixMax ? <span className="block text-[0.875rem] font-semibold text-muted-foreground">→ {fcfa(tr.prixMax, langue)}</span> : null}
                </p>
              </div>
              <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
                {t.services.noms[tr.service]}
                {tr.dureeMinutes ? ` · ${tr.dureeMinutes} min` : ""}
                {tr.criteres ? ` · ${tr.criteres}` : ""}
                {tr.mechesAPart ? ` · ${p.meches}` : ""}
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className={tr.type === "fixe" ? "rounded-full bg-sky px-2.5 py-0.5 text-[0.8125rem] font-semibold" : "rounded-full bg-rose-soft px-2.5 py-0.5 text-[0.8125rem] font-semibold"}>
                  {tr.type === "fixe" ? t.pros.prixFixe : t.pros.discutable}
                </span>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" aria-label={`${p.modifier} : ${tr.libelle}`} onClick={() => setEdition(tr.id)}>
                  <PencilIcon aria-hidden="true" />
                </Button>
                <Button size="icon" variant="ghost" aria-label={`${p.supprimer} : ${tr.libelle}`} disabled={enCours} onClick={() => envoyer(() => supprimerTarif(tr.id))}>
                  <Trash2Icon aria-hidden="true" />
                </Button>
              </div>
              </div>
            </li>
          ),
        )}
      </ul>
      <div className="mt-3">
        {edition === "nouveau" ? (
          <FormulaireTarif services={services} onFin={() => setEdition(null)} />
        ) : (
          <Button variant="outline" onClick={() => setEdition("nouveau")}>
            <PlusIcon aria-hidden="true" />
            {p.ajouterTarif}
          </Button>
        )}
      </div>
    </Section>
  )
}

/* ---------------------------------------------------------------- Horaires */
function Horaires({ initiaux }: { initiaux: JourHoraire[] }) {
  const { t } = useLangue()
  const p = t.profilPro
  const { enCours, etat, envoyer } = useEnvoi()
  const [jours, setJours] = useState<JourHoraire[]>(initiaux)
  const changer = (jour: number, modif: Partial<JourHoraire>) => setJours((js) => js.map((j) => (j.jour === jour ? { ...j, ...modif } : j)))
  return (
    <Section id="horaires" titre={p.horaires} aide={p.horairesAide}>
      <ul className="divide-y divide-border">
        {ORDRE_JOURS.map((n) => {
          const j = jours.find((x) => x.jour === n)!
          return (
            <li key={n} className="grid grid-cols-1 items-center gap-x-4 gap-y-1 py-2.5 sm:grid-cols-[9rem_1fr]">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                <input type="checkbox" checked={j.ouvert} onChange={(e) => changer(n, { ouvert: e.target.checked })} className="size-5 shrink-0 accent-accent-strong" />
                {p.jours[n]}
              </label>
              {j.ouvert ? (
                <span className="grid animate-in grid-cols-[1fr_auto_1fr] items-center gap-2 text-[0.9375rem] duration-200 fade-in-0 sm:max-w-80">
                  <span className="sr-only">{p.de}</span>
                  <Input type="time" step={900} value={j.debut} onChange={(e) => changer(n, { debut: e.target.value })} aria-label={`${p.jours[n]} : ${p.de}`} className="min-w-0 px-3" />
                  <span aria-hidden="true">–</span>
                  <Input type="time" step={900} value={j.fin} onChange={(e) => changer(n, { fin: e.target.value })} aria-label={`${p.jours[n]} : ${p.a}`} className="min-w-0 px-3" />
                </span>
              ) : (
                <span className="text-[0.9375rem] text-muted-foreground">{p.ferme}</span>
              )}
            </li>
          )
        })}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button disabled={enCours} onClick={() => envoyer(() => enregistrerHoraires(jours))}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
          {enCours ? p.enCours : p.enregistrer}
        </Button>
        <Retour etat={etat} />
      </div>
    </Section>
  )
}

/* ---------------------------------------------------------------- Absences */
export type AbsenceEdition = { id: string; debut: string; fin: string; motif: string | null }

function Absences({ absences }: { absences: AbsenceEdition[] }) {
  const { langue, t } = useLangue()
  const p = t.profilPro
  const { enCours, etat, envoyer } = useEnvoi()
  const [debut, setDebut] = useState("")
  const aujourdhui = jourCameroun()
  const jour = (j: string) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${j}T12:00:00Z`))
  return (
    <Section id="absences" titre={p.absences} aide={p.absencesAide}>
      {absences.length === 0 ? (
        <p className="text-[0.9375rem] text-muted-foreground">{p.absenceAucune}</p>
      ) : (
        <ul className="divide-y divide-border">
          {absences.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div className="min-w-0">
                <p className="font-semibold first-letter:uppercase">
                  {a.debut === a.fin ? p.absenceJour.replace("{debut}", jour(a.debut)) : p.absencePeriode.replace("{debut}", jour(a.debut)).replace("{fin}", jour(a.fin))}
                </p>
                {a.motif && <p className="text-[0.875rem] text-muted-foreground">{a.motif}</p>}
              </div>
              <Button type="button" variant="ghost" disabled={enCours} onClick={() => envoyer(() => supprimerAbsence(a.id))}>
                <Trash2Icon aria-hidden="true" />
                {p.absenceSupprimer}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const formulaire = e.currentTarget
          const d = new FormData(formulaire)
          envoyer(
            () => ajouterAbsence(d),
            () => {
              formulaire.reset()
              setDebut("")
            },
          )
        }}
        className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2"
      >
        <Champ id="absence-debut" label={p.absenceDu}>
          <Input id="absence-debut" name="debut" type="date" required min={aujourdhui} value={debut} onChange={(e) => setDebut(e.target.value)} />
        </Champ>
        <Champ id="absence-fin" label={p.absenceAu}>
          <Input id="absence-fin" name="fin" type="date" min={debut || aujourdhui} />
        </Champ>
        <div className="sm:col-span-2">
          <Champ id="absence-motif" label={p.absenceMotif}>
            <Input id="absence-motif" name="motif" maxLength={80} />
          </Champ>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" variant="outline" disabled={enCours}>
            {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <PlusIcon aria-hidden="true" />}
            {p.absenceAjouter}
          </Button>
          <Retour etat={etat} />
        </div>
      </form>
    </Section>
  )
}

export function EditeurProfil({ nom, profil, tarifs, horaires, absences }: { nom: string; profil: Profil; tarifs: TarifEdition[]; horaires: JourHoraire[]; absences: AbsenceEdition[] }) {
  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-5 px-4 py-8 sm:px-6">
      <PhotoProfil photo={profil.photo} nom={nom} />
      <Informations profil={profil} />
      <Tarifs services={profil.services} tarifs={tarifs} />
      <Horaires initiaux={horaires} />
      <Absences absences={absences} />
    </div>
  )
}
