"use client"

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react"
import Image from "next/image"
import { CalendarIcon, CheckCircle2Icon, CheckIcon, HouseIcon, ImagePlusIcon, LoaderCircleIcon, MessageCircleIcon, StoreIcon, XIcon } from "lucide-react"

import { envoyerDemande, type ErreurDemande } from "@/app/actions/demandes"
import { Champ } from "@/components/formulaires/champ"
import { ChoixSegmente } from "@/components/formulaires/choix-segmente"
import { ICONES_SERVICES } from "@/components/services/icone-service"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { recoitAuSalon, seDeplace, type Deplacement, type Service, type Specialite } from "@/data/services"
import { LienLocal, useLangue } from "@/i18n/client"
import { reduirePhoto } from "@/lib/image-navigateur"
import { fcfa } from "@/lib/site"
import { cn } from "@/lib/utils"

type Moment = "matin" | "apres-midi" | "soir" | "indifferent"
type Lieu = "salon" | "domicile"
type Etape = "formulaire" | "recap" | "envoyee"

type Props = {
  pro: { id: string; nom: string; deplacement: Deplacement }
  services: Service[]
  specialites: Record<Service, string[]>
  coiffures: { slug: string; nom: string }[]
  initial: { prestation: Service; coiffure: string; specialite: string }
  /** Absences du ou de la pro (jours inclus), pour prévenir avant l'envoi. */
  absences: { debut: string; fin: string }[]
}

const PILULE =
  "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[0.875rem] font-medium transition-colors duration-200 hover:border-input has-[:checked]:border-accent-strong has-[:checked]:bg-sky has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20"
const CHAMP_SELECT = "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"

/** Date du jour au Cameroun, au format AAAA-MM-JJ (valeur d'un champ date). */
const jourCameroun = (decalageJours = 0) => new Date(Date.now() + 60 * 60 * 1000 + decalageJours * 86400_000).toISOString().slice(0, 10)

/*
 * Demande en trois temps : le formulaire, la vérification, puis « Demande envoyée ».
 * Rien n'est envoyé avant le bouton « Envoyer la demande » ; le serveur revérifie tout.
 */
export function FormulaireDemande({ pro, services, specialites, coiffures, initial, absences }: Props) {
  const { langue, t } = useLangue()
  const dm = t.demande
  const avecNom = (texte: string) => texte.replaceAll("{nom}", pro.nom)
  const lieuxPossibles: Lieu[] = [...(recoitAuSalon(pro.deplacement) ? (["salon"] as const) : []), ...(seDeplace(pro.deplacement) ? (["domicile"] as const) : [])]

  const [etape, setEtape] = useState<Etape>("formulaire")
  const [prestation, setPrestation] = useState<Service>(initial.prestation)
  const [specialite, setSpecialite] = useState(specialites[initial.prestation]?.includes(initial.specialite) ? initial.specialite : "")
  const [coiffure, setCoiffure] = useState(initial.coiffure)
  const [jour, setJour] = useState("")
  const [moment, setMoment] = useState<Moment>("indifferent")
  const [lieu, setLieu] = useState<Lieu>(lieuxPossibles[0])
  const [quartier, setQuartier] = useState("")
  const [budget, setBudget] = useState("")
  const [message, setMessage] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const [apercu, setApercu] = useState<string | null>(null)
  const [erreurs, setErreurs] = useState<Partial<Record<"jour" | "quartier" | "budget" | "photo", string>>>({})
  const [erreur, setErreur] = useState<string | null>(null)
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()
  const titre = useRef<HTMLHeadingElement>(null)

  const avecModele = prestation === "coiffure" || prestation === "barbier"
  const nomCoiffure = coiffures.find((c) => c.slug === coiffure)?.nom

  // Libère l'aperçu de la photo quand il change ou que la page se ferme.
  useEffect(() => () => void (apercu && URL.revokeObjectURL(apercu)), [apercu])

  function allerA(e: Etape) {
    setEtape(e)
    setErreur(null)
    window.scrollTo({ top: 0, behavior: "smooth" })
    requestAnimationFrame(() => titre.current?.focus())
  }

  function choisirPrestation(s: Service) {
    setPrestation(s)
    if (!specialites[s]?.includes(specialite)) setSpecialite("")
  }

  function choisirPhoto(f: File | undefined) {
    setErreurs((e) => ({ ...e, photo: undefined }))
    if (!f) return
    if (!f.type.startsWith("image/")) return setErreurs((e) => ({ ...e, photo: dm.erreurs.format }))
    setPhoto(f)
    setApercu(URL.createObjectURL(f))
  }

  function retirerPhoto() {
    setPhoto(null)
    setApercu(null)
  }

  function verifier(e: FormEvent) {
    e.preventDefault()
    const nouvelles: typeof erreurs = {}
    if (!jour || jour < jourCameroun() || jour > jourCameroun(180)) nouvelles.jour = dm.erreurs.jour
    if (lieu === "domicile" && quartier.trim().length < 2) nouvelles.quartier = dm.erreurs.quartier
    const montant = budget.replace(/\s/g, "")
    if (montant && (!/^\d+$/.test(montant) || Number(montant) < 500 || Number(montant) > 5_000_000)) nouvelles.budget = dm.erreurs.budget
    setErreurs(nouvelles)
    const premier = Object.keys(nouvelles)[0]
    if (premier) return document.getElementById(premier)?.focus()
    allerA("recap")
  }

  function envoyer() {
    setErreur(null)
    demarrer(async () => {
      const d = new FormData()
      d.set("pro", pro.id)
      d.set("prestation", prestation)
      if (specialite) d.set("specialite", specialite)
      if (avecModele && coiffure) d.set("coiffure", coiffure)
      d.set("jour", jour)
      d.set("moment", moment)
      d.set("lieu", lieu)
      if (lieu === "domicile") d.set("quartier", quartier.trim())
      d.set("budget", budget.replace(/\s/g, ""))
      d.set("message", message.trim())
      if (photo) d.set("photo", await reduirePhoto(photo))
      try {
        const r = await envoyerDemande(d)
        if (r.erreur) return setErreur(dm.erreurs[r.erreur as ErreurDemande])
        setConversationId(r.conversationId ?? null)
        allerA("envoyee")
      } catch {
        setErreur(dm.erreurs.reseau)
      }
    })
  }

  const dateLisible = jour
    ? new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${jour}T12:00:00Z`))
    : ""
  const etapes: Etape[] = ["formulaire", "recap", "envoyee"]

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 min-[400px]:gap-x-2 text-[0.8125rem] font-semibold text-muted-foreground" aria-label={dm.titreMeta}>
        {etapes.map((e, i) => (
          <li key={e} className="flex items-center gap-2" aria-current={etape === e ? "step" : undefined}>
            {i > 0 && <span aria-hidden="true" className="hidden h-px w-4 bg-border min-[400px]:block" />}
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full border text-[0.8125rem]",
                etape === e ? "border-accent-strong bg-sky text-foreground" : etapes.indexOf(etape) > i ? "border-mint bg-mint text-foreground" : "border-border",
              )}
            >
              {etapes.indexOf(etape) > i ? <CheckIcon aria-hidden="true" className="size-3.5" /> : i + 1}
            </span>
            <span className={etape === e ? "text-foreground" : undefined}>{dm.etapes[e]}</span>
          </li>
        ))}
      </ol>

      {etape === "formulaire" && (
        <>
          <h1 ref={titre} tabIndex={-1} className="titre-page mt-5 outline-none">
            {avecNom(dm.titre)}
          </h1>
          <p className="mt-2 text-muted-foreground">{avecNom(dm.intro)}</p>
          <form onSubmit={verifier} noValidate className="mt-7 space-y-7">
            <fieldset>
              <legend className="text-[0.9375rem] font-semibold">{dm.prestation}</legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {services.map((s) => {
                  const Icone = ICONES_SERVICES[s]
                  return (
                    <label key={s} className={PILULE}>
                      <input type="radio" name="prestation" value={s} checked={prestation === s} onChange={() => choisirPrestation(s)} className="peer sr-only" />
                      <Icone aria-hidden="true" className="size-4 shrink-0 text-muted-foreground peer-checked:hidden" />
                      <CheckIcon aria-hidden="true" className="hidden size-4 shrink-0 text-accent-strong peer-checked:block" />
                      {t.services.noms[s]}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            {specialites[prestation]?.length > 0 && (
              <fieldset key={prestation} className="animate-in duration-300 fade-in-0 motion-reduce:animate-none">
                <legend className="text-[0.9375rem] font-semibold">{dm.specialite}</legend>
                <p className="text-[0.8125rem] text-muted-foreground">{dm.specialiteAide}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {["", ...specialites[prestation]].map((s) => (
                    <label key={s || "aucune"} className={PILULE}>
                      <input type="radio" name="specialite" value={s} checked={specialite === s} onChange={() => setSpecialite(s)} className="peer sr-only" />
                      <CheckIcon aria-hidden="true" className="hidden size-4 shrink-0 text-accent-strong peer-checked:block" />
                      {s ? t.specialites.noms[s as Specialite] : dm.sansPreference}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {avecModele && (
              <Champ id="coiffure" label={dm.coiffure}>
                <select id="coiffure" value={coiffure} onChange={(e) => setCoiffure(e.target.value)} className={CHAMP_SELECT}>
                  <option value="">{dm.coiffureAucune}</option>
                  {coiffures.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.nom}
                    </option>
                  ))}
                </select>
              </Champ>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,14rem)_1fr]">
              <Champ id="jour" label={dm.jour} erreur={erreurs.jour}>
                <Input
                  id="jour"
                  type="date"
                  value={jour}
                  min={jourCameroun()}
                  max={jourCameroun(180)}
                  onChange={(e) => {
                    setJour(e.target.value)
                    setErreurs((x) => ({ ...x, jour: undefined }))
                  }}
                  aria-invalid={!!erreurs.jour}
                  aria-describedby={erreurs.jour ? "jour-erreur" : undefined}
                />
              </Champ>
              {jour && absences.some((a) => a.debut <= jour && jour <= a.fin) && (
                <p role="status" className="rounded-xl bg-rose-soft px-3.5 py-2.5 text-[0.875rem] sm:col-span-2 sm:row-start-2">
                  {t.messagerie.absentCeJour}
                </p>
              )}
              <fieldset>
                <legend className="text-[0.9375rem] font-semibold">{dm.moment}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(["matin", "apres-midi", "soir", "indifferent"] as const).map((m) => (
                    <label key={m} className={PILULE}>
                      <input type="radio" name="moment" value={m} checked={moment === m} onChange={() => setMoment(m)} className="peer sr-only" />
                      {dm.moments[m]}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            {lieuxPossibles.length > 1 ? (
              <ChoixSegmente<Lieu>
                name="lieu"
                legende={dm.lieu}
                valeur={lieu}
                onChange={setLieu}
                options={[
                  { valeur: "salon", label: dm.lieux.salon, icone: StoreIcon, description: avecNom(dm.lieuxTextes.salon) },
                  { valeur: "domicile", label: dm.lieux.domicile, icone: HouseIcon, description: avecNom(dm.lieuxTextes.domicile) },
                ]}
              />
            ) : (
              <div>
                <p className="text-[0.9375rem] font-semibold">{dm.lieu}</p>
                <p className="mt-1 flex items-center gap-2 text-[0.9375rem] text-muted-foreground">
                  {lieu === "salon" ? <StoreIcon aria-hidden="true" className="size-4 shrink-0" /> : <HouseIcon aria-hidden="true" className="size-4 shrink-0" />}
                  {avecNom(dm.lieuUnique[lieu])}
                </p>
              </div>
            )}

            {lieu === "domicile" && (
              <div className="animate-in duration-300 fade-in-0 motion-reduce:animate-none">
                <Champ id="quartier" label={dm.quartier} aide={dm.quartierAide} erreur={erreurs.quartier}>
                  <Input
                    id="quartier"
                    value={quartier}
                    maxLength={80}
                    autoComplete="address-level3"
                    onChange={(e) => {
                      setQuartier(e.target.value)
                      setErreurs((x) => ({ ...x, quartier: undefined }))
                    }}
                    aria-invalid={!!erreurs.quartier}
                    aria-describedby={erreurs.quartier ? "quartier-erreur" : "quartier-aide"}
                  />
                </Champ>
              </div>
            )}

            <Champ id="budget" label={dm.budget} aide={dm.budgetAide} erreur={erreurs.budget}>
              <div className="flex items-stretch overflow-hidden rounded-lg border border-input bg-card focus-within:border-ring focus-within:ring-4 focus-within:ring-ring/20 has-[[aria-invalid=true]]:border-destructive">
                <input
                  id="budget"
                  inputMode="numeric"
                  value={budget}
                  onChange={(e) => {
                    setBudget(e.target.value.replace(/[^\d\s]/g, ""))
                    setErreurs((x) => ({ ...x, budget: undefined }))
                  }}
                  aria-invalid={!!erreurs.budget}
                  aria-describedby={erreurs.budget ? "budget-erreur" : "budget-aide"}
                  className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
                />
                <span aria-hidden="true" className="flex items-center border-l border-border bg-muted px-3 text-[0.875rem] font-semibold text-muted-foreground">
                  FCFA
                </span>
              </div>
            </Champ>

            <div className="space-y-2">
              <p className="text-[0.9375rem] font-semibold" id="photo-titre">
                {dm.photo}
              </p>
              {apercu ? (
                <div className="flex items-center gap-3">
                  <span className="relative size-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                    <Image src={apercu} alt={dm.photo} fill unoptimized className="object-cover" />
                  </span>
                  <Button type="button" variant="outline" onClick={retirerPhoto}>
                    <XIcon aria-hidden="true" />
                    {dm.photoRetirer}
                  </Button>
                </div>
              ) : (
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input bg-card px-4 text-[0.9375rem] font-semibold transition-colors hover:border-accent-strong has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20">
                  <ImagePlusIcon aria-hidden="true" className="size-5 text-muted-foreground" />
                  {dm.photoChoisir}
                  <input
                    id="photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    aria-labelledby="photo-titre"
                    aria-describedby="photo-aide"
                    onChange={(e) => choisirPhoto(e.target.files?.[0])}
                  />
                </label>
              )}
              {erreurs.photo ? (
                <p className="text-[0.875rem] font-medium text-destructive">{erreurs.photo}</p>
              ) : (
                <p id="photo-aide" className="text-[0.8125rem] text-muted-foreground">
                  {avecNom(dm.photoAide)}
                </p>
              )}
            </div>

            <Champ id="message" label={dm.message} aide={dm.messageAide}>
              <textarea
                id="message"
                rows={3}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-describedby="message-aide"
                className="w-full rounded-lg border border-input bg-card px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
              />
            </Champ>

            <Button type="submit" size="lg" className="w-full sm:w-auto">
              {dm.continuer}
            </Button>
          </form>
        </>
      )}

      {etape === "recap" && (
        <>
          <h1 ref={titre} tabIndex={-1} className="titre-page mt-5 outline-none">
            {dm.recapTitre}
          </h1>
          <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-soft">
            <dl className="divide-y divide-border">
              <Ligne nom={dm.prestation}>
                {t.services.noms[prestation]}
                {specialite ? ` · ${t.specialites.noms[specialite as Specialite]}` : ""}
              </Ligne>
              {avecModele && nomCoiffure && <Ligne nom={dm.coiffure}>{nomCoiffure}</Ligne>}
              <Ligne nom={dm.jour}>
                <span className="first-letter:uppercase">{dateLisible}</span> · {dm.moments[moment]}
              </Ligne>
              <Ligne nom={dm.lieu}>
                {dm.lieux[lieu]}
                {lieu === "domicile" ? ` · ${quartier.trim()}` : ""}
              </Ligne>
              <Ligne nom={dm.budget}>{budget.trim() ? fcfa(Number(budget.replace(/\s/g, "")), langue) : dm.aucun}</Ligne>
              {message.trim() && (
                <Ligne nom={dm.message}>
                  <span className="whitespace-pre-line">{message.trim()}</span>
                </Ligne>
              )}
              {apercu && (
                <Ligne nom={dm.photo}>
                  <span className="relative block size-24 overflow-hidden rounded-xl border border-border bg-muted">
                    <Image src={apercu} alt={dm.photo} fill unoptimized className="object-cover" />
                  </span>
                </Ligne>
              )}
            </dl>
          </div>
          <p className="mt-4 rounded-xl bg-sky/60 px-4 py-3 text-[0.9375rem]">{avecNom(dm.recapNote)}</p>
          {erreur && (
            <p role="alert" className="mt-4 text-[0.9375rem] font-medium text-destructive">
              {erreur}
            </p>
          )}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <Button type="button" variant="outline" size="lg" onClick={() => allerA("formulaire")} disabled={enCours}>
              {dm.modifier}
            </Button>
            <Button type="button" size="lg" onClick={envoyer} disabled={enCours}>
              {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <CalendarIcon aria-hidden="true" />}
              {enCours ? dm.envoi : dm.envoyer}
            </Button>
          </div>
        </>
      )}

      {etape === "envoyee" && (
        <div className="mt-8 animate-in rounded-2xl border border-border bg-card p-6 text-center shadow-soft duration-300 fade-in-0 motion-reduce:animate-none sm:p-8">
          <CheckCircle2Icon aria-hidden="true" className="mx-auto size-12 text-mint-strong" />
          <h1 ref={titre} tabIndex={-1} className="mt-3 text-2xl font-bold outline-none">
            {dm.envoyeeTitre}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">{avecNom(dm.envoyeeTexte)}</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {conversationId && (
              <Button asChild size="lg">
                <LienLocal href={`/messages/${conversationId}`}>
                  <MessageCircleIcon aria-hidden="true" />
                  {dm.voirDiscussion}
                </LienLocal>
              </Button>
            )}
            <Button asChild variant="outline" size="lg">
              <LienLocal href="/espace-client#demandes">{dm.mesDemandes}</LienLocal>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function Ligne({ nom, children }: { nom: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 py-3 first:pt-0 last:pb-0 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-[0.875rem] text-muted-foreground">{nom}</dt>
      <dd className="min-w-0 font-medium break-words">{children}</dd>
    </div>
  )
}
