"use client"

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertTriangleIcon, ArrowLeftRightIcon, BellRingIcon, CalendarCheckIcon, CalendarPlusIcon, CheckIcon, ClipboardListIcon, HeartHandshakeIcon, ImagePlusIcon, LoaderCircleIcon, SendIcon, XIcon } from "lucide-react"

import { contreProposer, envoyerImage, envoyerMessage, marquerLus, proposerRendezVous, repondreRendezVous, envoyerRappel } from "@/app/actions/messagerie"
import { BoutonFermer } from "@/components/demandes/actions-demande"
import { PastilleStatut, ResumeDemande } from "@/components/demandes/resume-demande"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Service } from "@/data/services"
import { useLangue } from "@/i18n/client"
import type { DemandeFil } from "@/lib/demandes"
import { maintenantCameroun, type Plage } from "@/lib/horaires"
import { reduirePhoto } from "@/lib/image-navigateur"
import { fcfa } from "@/lib/site"
import { accorderVous, cn } from "@/lib/utils"

export type RdvFil = {
  id: string
  statut: string
  prestation: string
  debut: string
  dureeMinutes: number
  lieu: string
  prix: number | null
  proposePar: string
  professionnelId: string
}
export type MessageFil = {
  id: string
  auteurId: string
  type: string
  texte: string
  creeLe: string
  luLe: string | null
  rdv: RdvFil | null
  fichier?: string | null
  largeur?: number | null
  hauteur?: number | null
}

/* Texte d'un message, avec les adresses web rendues cliquables (ouvertes dans un nouvel onglet). */
function TexteAvecLiens({ texte }: { texte: string }) {
  const morceaux = texte.split(/((?:https?:\/\/|www\.)[^\s<]+[^\s<.,;:!?)\]'"])/gi)
  return (
    <>
      {morceaux.map((m, i) =>
        i % 2 === 1 ? (
          <a key={i} href={m.startsWith("http") ? m : `https://${m}`} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold underline underline-offset-2 break-all">
            {m}
          </a>
        ) : (
          m
        ),
      )}
    </>
  )
}

type Props = {
  conversationId: string
  moiId: string
  nomAutre: string
  messages: MessageFil[]
  /** Prestations du professionnel, pour la proposition de rendez-vous. */
  services: Service[]
  /** Lieux possibles selon le déplacement du professionnel. */
  lieux: ("salon" | "domicile")[]
  /** Réalisations citées dans la conversation, par identifiant. */
  realisations: Record<string, { titre: string; service: string; photo: string | null; prix: number | null }>
  lienPro: string
  /** Prestation à présélectionner : ouvre directement le formulaire de rendez-vous. */
  proposerInitial?: Service
  /** Demandes envoyées dans cette conversation, par identifiant. */
  demandes: Record<string, DemandeFil>
  /** Vrai pour le ou la professionnel(le) de la conversation. */
  estPro: boolean
  /** Repères pour fixer un prix : tarifs du ou de la pro et budget de la dernière demande ouverte. */
  reperes: Reperes
  /** Horaires et absences du ou de la pro, pour prévenir d'un créneau inhabituel. */
  horaires: Plage[]
  absences: { debut: string; fin: string }[]
}

export type Reperes = { tarifs: { service: string; libelle: string; prixMin: number; prixMax: number | null; type: string }[]; budget: number | null }

const FUSEAU = "Africa/Douala"
const INTERVALLE = 5000

export function FilConversation({ conversationId, moiId, nomAutre, messages, services, lieux, realisations, lienPro, proposerInitial, demandes, estPro, reperes, horaires, absences }: Props) {
  const { langue, t } = useLangue()
  const m = t.messagerie
  const router = useRouter()
  const bas = useRef<HTMLDivElement>(null)
  const [texte, setTexte] = useState("")
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()
  const [formRdv, setFormRdv] = useState(!!proposerInitial)
  const [prestationRdv, setPrestationRdv] = useState<Service | undefined>(proposerInitial)
  // Proposition à laquelle on répond par une contre-proposition (sinon : nouvelle proposition).
  const [contreDe, setContreDe] = useState<RdvFil | null>(null)
  const [notifie, setNotifie] = useState(false)
  const [numeroMasque, setNumeroMasque] = useState(false)
  const locale = langue === "fr" ? "fr-FR" : "en-GB"
  const dateHeure = (iso: string) =>
    new Intl.DateTimeFormat(locale, { timeZone: FUSEAU, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso))
  const heure = (iso: string) => new Intl.DateTimeFormat(locale, { timeZone: FUSEAU, hour: "2-digit", minute: "2-digit" }).format(new Date(iso))

  // Mise à jour automatique (en attendant le temps réel) et accusé de lecture.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh()
    }, INTERVALLE)
    return () => window.clearInterval(id)
  }, [router])
  const dernier = messages.at(-1)?.id
  useEffect(() => {
    void marquerLus(conversationId)
    bas.current?.scrollIntoView({ block: "end" })
  }, [conversationId, dernier])

  const afficherErreur = (cle?: string) => setErreur(cle && cle in m.erreurs ? m.erreurs[cle as keyof typeof m.erreurs] : null)

  function envoyer(e: FormEvent) {
    e.preventDefault()
    if (!texte.trim()) return afficherErreur("vide")
    const contenu = texte
    demarrer(async () => {
      const r = await envoyerMessage(conversationId, contenu)
      if (r.erreur) return afficherErreur(r.erreur)
      setNumeroMasque(!!r.numeroMasque)
      setTexte("")
      setErreur(null)
      router.refresh()
    })
  }

  function agir(action: () => Promise<{ erreur?: string }>) {
    demarrer(async () => {
      const r = await action()
      afficherErreur(r.erreur)
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col">
      <ol className="flex flex-col gap-3 pb-4" aria-live="polite">
        {messages.map((msg) => {
          const moi = msg.auteurId === moiId
          if (msg.type === "image" && msg.fichier) {
            return (
              <li key={msg.id} className={cn("flex animate-in duration-300 fade-in-0 slide-in-from-bottom-1", moi ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[75%] overflow-hidden rounded-2xl border sm:max-w-[60%]", moi ? "rounded-br-md border-primary bg-primary text-primary-foreground" : "rounded-bl-md border-border bg-card")}>
                  <a href={msg.fichier} target="_blank" rel="noopener" aria-label={t.messagerieImages.ouvrir} className="block">
                    <Image src={msg.fichier} alt={msg.texte || t.messagerieImages.photo} width={msg.largeur ?? 800} height={msg.hauteur ?? 1000} unoptimized className="max-h-96 w-full object-cover" />
                  </a>
                  {msg.texte && <p className="px-3.5 pt-2 text-[0.9375rem] break-words whitespace-pre-wrap"><TexteAvecLiens texte={msg.texte} /></p>}
                  <p className={cn("px-3.5 pt-1 pb-2 text-right text-[0.8125rem]", moi ? "text-primary-foreground/75" : "text-muted-foreground")}>{heure(msg.creeLe)}</p>
                </div>
              </li>
            )
          }
          if (msg.type === "demande") {
            const dem = demandes[msg.texte]
            if (!dem) return null
            const ouverte = dem.statut === "nouvelle" || dem.statut === "en_discussion"
            return (
              <li key={msg.id} className={cn("flex animate-in duration-300 fade-in-0", moi ? "justify-end" : "justify-start")}>
                <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-4 shadow-soft">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
                      <ClipboardListIcon aria-hidden="true" className="size-3.5" />
                      {t.demande.carteTitre} · {heure(msg.creeLe)}
                    </p>
                    <PastilleStatut statut={dem.statut} />
                  </div>
                  <ResumeDemande demande={dem} photo={false} />
                  {ouverte && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {estPro && services.includes(dem.prestation as Service) && (
                        <Button
                          type="button"
                          onClick={() => {
                            setPrestationRdv(dem.prestation as Service)
                            setContreDe(null)
                            setFormRdv(true)
                          }}
                        >
                          <CalendarPlusIcon aria-hidden="true" />
                          {m.proposerRdv}
                        </Button>
                      )}
                      <BoutonFermer id={dem.id} role={estPro ? "pro" : "client"} nom={nomAutre} />
                    </div>
                  )}
                </div>
              </li>
            )
          }
          if (msg.type === "demande_etat") {
            const [etat] = msg.texte.split(":")
            const evenement = t.demande.evenements[etat as keyof typeof t.demande.evenements]
            if (!evenement) return null
            return (
              <li key={msg.id} className="animate-in duration-300 fade-in-0">
                <p className="text-center text-[0.8125rem] text-muted-foreground">
                  <ClipboardListIcon aria-hidden="true" className="mr-1 inline size-3.5" />
                  <span className="font-semibold">{moi ? m.vous : nomAutre}</span> {moi ? accorderVous(evenement, m.accordVous) : evenement} · {heure(msg.creeLe)}
                </p>
              </li>
            )
          }
          if (msg.type === "realisation") {
            const r = realisations[msg.texte]
            if (!r) return null
            return (
              <li key={msg.id} className={cn("flex animate-in duration-300 fade-in-0", moi ? "justify-end" : "justify-start")}>
                <div className="w-64 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  {r.photo && <Image src={r.photo} alt="" width={256} height={320} unoptimized className="aspect-[4/5] w-full object-cover" />}
                  <div className="p-3">
                    <p className="flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
                      <HeartHandshakeIcon aria-hidden="true" className="size-3.5" />
                      {moi ? m.vous : nomAutre} {moi ? accorderVous(m.realisationDemandee, m.accordVous) : m.realisationDemandee}
                    </p>
                    <p className="font-bold">{r.titre}</p>
                    <p className="text-[0.8125rem] text-muted-foreground">
                      {t.services.noms[r.service as Service] ?? r.service}
                      {r.prix !== null && <> · {fcfa(r.prix, langue)}</>} · {heure(msg.creeLe)}
                    </p>
                    <Link href={lienPro} className="mt-1 inline-flex min-h-11 items-center text-[0.875rem] font-semibold text-accent-strong hover:underline">
                      {m.voirRealisation}
                    </Link>
                  </div>
                </div>
              </li>
            )
          }
          if (msg.type !== "texte" && msg.rdv) {
            const auteur = moi ? m.vous : nomAutre
            const brut = m.evenements[msg.texte as keyof typeof m.evenements] ?? msg.texte
            const evenement = moi ? accorderVous(brut, m.accordVous) : brut
            // La carte complète n'est montrée que sur le dernier événement du rendez-vous.
            const derniereCarte = [...messages].reverse().find((x) => x.rdv?.id === msg.rdv!.id)?.id === msg.id
            return (
              <li key={msg.id} className="animate-in duration-300 fade-in-0 slide-in-from-bottom-1">
                <p className="text-center text-[0.8125rem] text-muted-foreground">
                  {msg.type === "rappel" ? <BellRingIcon aria-hidden="true" className="mr-1 inline size-3.5" /> : <CalendarCheckIcon aria-hidden="true" className="mr-1 inline size-3.5" />}
                  <span className="font-semibold">{auteur}</span> {evenement} · {heure(msg.creeLe)}
                </p>
                {derniereCarte && (
                  <CarteRdv
                    rdv={msg.rdv}
                    moiId={moiId}
                    dateHeure={dateHeure}
                    enCours={enCours}
                    agir={agir}
                    onContre={() => {
                      setContreDe(msg.rdv)
                      setFormRdv(true)
                    }}
                  />
                )}
              </li>
            )
          }
          return (
            <li key={msg.id} className={cn("flex animate-in duration-300 fade-in-0 slide-in-from-bottom-1", moi ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%]", moi ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border border-border bg-card")}>
                <p className="text-[0.9375rem] break-words whitespace-pre-wrap">
                  <TexteAvecLiens texte={msg.texte} />
                </p>
                <p className={cn("mt-1 text-right text-[0.8125rem]", moi ? "text-primary-foreground/75" : "text-muted-foreground")}>
                  {heure(msg.creeLe)}
                  {moi && msg.luLe && <CheckIcon aria-label="Lu" className="ml-1 inline size-3.5" />}
                </p>
              </div>
            </li>
          )
        })}
        <div ref={bas} />
      </ol>

      {erreur && (
        <p role="alert" className="mb-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[0.875rem] font-medium text-destructive">
          {erreur}
        </p>
      )}

      {numeroMasque && (
        <div role="status" className="mb-3 animate-in rounded-xl border border-border bg-sky px-4 py-2.5 text-[0.875rem] duration-300 fade-in-0">
          <p>{m.numeroMasque}</p>
          <button type="button" onClick={() => setNumeroMasque(false)} className="mt-1 min-h-11 font-semibold text-accent-strong underline underline-offset-4">
            {t.site.fermer}
          </button>
        </div>
      )}

      {notifie && !formRdv && (
        <p role="status" className="mb-3 animate-in rounded-xl border border-mint bg-mint/40 px-4 py-2.5 text-[0.875rem] duration-300 fade-in-0">
          {m.notifie}
        </p>
      )}
      {formRdv ? (
        <FormulaireRdv
          key={contreDe?.id ?? "nouveau"}
          initial={prestationRdv}
          depart={contreDe}
          services={services}
          lieux={lieux}
          enCours={enCours}
          reperes={reperes}
          horaires={horaires}
          absences={absences}
          onAnnuler={() => {
            setFormRdv(false)
            setContreDe(null)
          }}
          onProposer={(p) =>
            demarrer(async () => {
              const r = contreDe ? await contreProposer(contreDe.id, p) : await proposerRendezVous(conversationId, p)
              if (r.erreur) return afficherErreur(r.erreur)
              setErreur(null)
              setFormRdv(false)
              setContreDe(null)
              setNotifie(true)
              router.refresh()
            })
          }
        />
      ) : (
        <div className="sticky bottom-0 space-y-2 border-t border-border bg-background/95 pt-3 pb-2 backdrop-blur">
          <form onSubmit={envoyer} className="flex items-end gap-2">
            <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20">
              {enCours ? <LoaderCircleIcon aria-hidden="true" className="size-5 animate-spin" /> : <ImagePlusIcon aria-hidden="true" className="size-5" />}
              <span className="sr-only">{t.messagerieImages.joindre}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={enCours}
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ""
                  if (!f) return
                  const d = new FormData()
                  d.set("image", await reduirePhoto(f))
                  if (texte.trim()) d.set("legende", texte)
                  demarrer(async () => {
                    const r = await envoyerImage(conversationId, d)
                    if (r.erreur) return setErreur(t.messagerieImages.erreurs[r.erreur])
                    setNumeroMasque(!!r.numeroMasque)
                    setTexte("")
                    setErreur(null)
                    router.refresh()
                  })
                }}
              />
            </label>
            <label htmlFor="message" className="sr-only">
              {m.ecrire}
            </label>
            <textarea
              id="message"
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  e.currentTarget.form?.requestSubmit()
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder={m.ecrire}
              className="max-h-40 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-card px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20 [field-sizing:content]"
            />
            <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full" disabled={enCours} aria-label={m.envoyer}>
              {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <SendIcon aria-hidden="true" />}
            </Button>
          </form>
          <button type="button" onClick={() => setFormRdv(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-[0.9375rem] font-semibold text-accent-strong hover:underline">
            <CalendarPlusIcon aria-hidden="true" className="size-4" />
            {m.proposerRdv}
          </button>
        </div>
      )}
    </div>
  )
}

function CarteRdv({
  rdv,
  moiId,
  dateHeure,
  enCours,
  agir,
  onContre,
}: {
  rdv: RdvFil
  moiId: string
  dateHeure: (iso: string) => string
  enCours: boolean
  agir: (a: () => Promise<{ erreur?: string }>) => void
  onContre: () => void
}) {
  const { langue, t } = useLangue()
  const m = t.messagerie
  const peutRepondre = rdv.statut === "propose" && rdv.proposePar !== moiId
  const peutAnnuler = rdv.statut === "propose" || rdv.statut === "confirme"
  const peutTerminer = rdv.statut === "confirme" && rdv.professionnelId === moiId
  const couleur = { propose: "bg-sky", confirme: "bg-mint", refuse: "bg-rose-soft", annule: "bg-muted", termine: "bg-muted", remplace: "bg-muted" }[rdv.statut] ?? "bg-muted"
  const remplace = rdv.statut === "remplace"
  return (
    <div className={cn("mx-auto mt-2 w-full max-w-md rounded-2xl border border-border p-4", remplace ? "bg-muted/40" : "bg-card shadow-soft")}>
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold">{t.services.noms[rdv.prestation as Service] ?? rdv.prestation}</p>
        <span className={cn("rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold", couleur)}>{m.statuts[rdv.statut as keyof typeof m.statuts] ?? rdv.statut}</span>
      </div>
      <p className="mt-1 text-[0.9375rem]">
        {dateHeure(rdv.debut)} · {rdv.dureeMinutes} min
      </p>
      <p className="text-[0.875rem] text-muted-foreground">
        {m.lieux[rdv.lieu as "salon" | "domicile"]}
        {rdv.prix !== null && <> · <span className={remplace ? "line-through" : "font-semibold text-foreground"}>{fcfa(rdv.prix, langue)}</span></>} · {m.heureCameroun}
      </p>
      {remplace && <p className="mt-2 text-[0.8125rem] text-muted-foreground">{m.remplaceePar}</p>}
      {rdv.statut === "propose" && rdv.proposePar === moiId && <p className="mt-2 text-[0.8125rem] text-muted-foreground">{m.attente}</p>}
      {(peutRepondre || peutAnnuler || peutTerminer) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {peutRepondre && (
            <Button size="sm" disabled={enCours} onClick={() => agir(() => repondreRendezVous(rdv.id, "confirmer"))}>
              <CheckIcon aria-hidden="true" />
              {m.confirmer}
            </Button>
          )}
          {peutRepondre && (
            <Button size="sm" variant="outline" disabled={enCours} onClick={onContre}>
              <ArrowLeftRightIcon aria-hidden="true" />
              {m.contreProposer}
            </Button>
          )}
          {peutRepondre && (
            <Button size="sm" variant="outline" disabled={enCours} onClick={() => agir(() => repondreRendezVous(rdv.id, "refuser"))}>
              <XIcon aria-hidden="true" />
              {m.refuser}
            </Button>
          )}
          {rdv.statut === "confirme" && (
            <Button size="sm" variant="outline" disabled={enCours} onClick={() => agir(() => envoyerRappel(rdv.id))}>
              <BellRingIcon aria-hidden="true" />
              {m.rappel}
            </Button>
          )}
          {peutTerminer && (
            <Button size="sm" variant="outline" disabled={enCours} onClick={() => agir(() => repondreRendezVous(rdv.id, "terminer"))}>
              {m.terminer}
            </Button>
          )}
          {peutAnnuler && !peutRepondre && (
            <Button size="sm" variant="ghost" disabled={enCours} onClick={() => agir(() => repondreRendezVous(rdv.id, "annuler"))}>
              {m.annuler}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

/** Jour « AAAA-MM-JJ » et heure « HH:MM » au Cameroun (UTC+1) d'une date ISO. */
const enCameroun = (iso: string) => {
  const t = new Date(new Date(iso).getTime() + 60 * 60 * 1000).toISOString()
  return { date: t.slice(0, 10), heure: t.slice(11, 16) }
}

function FormulaireRdv({
  initial,
  depart,
  services,
  lieux,
  enCours,
  reperes,
  horaires,
  absences,
  onAnnuler,
  onProposer,
}: {
  initial?: Service
  /** Proposition reçue : le formulaire devient une contre-proposition, déjà rempli. */
  depart: RdvFil | null
  services: Service[]
  lieux: ("salon" | "domicile")[]
  enCours: boolean
  reperes: Reperes
  horaires: Plage[]
  absences: { debut: string; fin: string }[]
  onAnnuler: () => void
  onProposer: (p: { prestation: string; date: string; heure: string; duree: number; lieu: string; prix: string }) => void
}) {
  const { langue, t } = useLangue()
  const m = t.messagerie
  const champ = "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
  const debutDepart = depart ? enCameroun(depart.debut) : null
  const [prestation, setPrestation] = useState<string>(depart?.prestation ?? initial ?? services[0])
  const [date, setDate] = useState(debutDepart?.date ?? "")
  const [heure, setHeure] = useState(debutDepart?.heure ?? "")
  const tarifs = reperes.tarifs.filter((r) => r.service === prestation)

  // Avertissement (le serveur, lui, refuse seulement les absences et les créneaux déjà pris).
  let alerte: string | null = null
  if (date) {
    if (absences.some((a) => a.debut <= date && date <= a.fin)) alerte = m.absentCeJour
    else if (horaires.length) {
      const jour = maintenantCameroun(new Date(`${date}T12:00:00+01:00`)).jour
      const plages = horaires.filter((h) => h.jour === jour)
      if (!plages.length) alerte = m.ferme
      else if (heure && !plages.some((h) => h.debut <= heure && heure < h.fin)) alerte = m.horsHoraires
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const d = new FormData(e.currentTarget)
        onProposer({
          prestation: String(d.get("prestation")),
          date: String(d.get("date")),
          heure: String(d.get("heure")),
          duree: Number(d.get("duree")),
          lieu: String(d.get("lieu")),
          prix: String(d.get("prix") ?? ""),
        })
      }}
      className="animate-in space-y-3 rounded-2xl border border-border bg-card p-4 shadow-soft duration-300 fade-in-0 slide-in-from-bottom-2"
    >
      <div>
        <p className="font-bold">{depart ? m.contreProposition : m.proposerRdv}</p>
        {depart && <p className="text-[0.875rem] text-muted-foreground">{m.contreAide}</p>}
      </div>
      {(tarifs.length > 0 || reperes.budget !== null) && (
        <div className="rounded-xl bg-sky/50 px-3.5 py-2.5 text-[0.875rem]">
          <p className="font-semibold">{m.reperes}</p>
          <ul className="mt-1 space-y-0.5">
            {tarifs.slice(0, 4).map((r) => (
              <li key={r.libelle + r.prixMin}>
                {m.repereTarif.replace("{libelle}", r.libelle).replace("{prix}", `${fcfa(r.prixMin, langue)}${r.prixMax ? ` – ${fcfa(r.prixMax, langue)}` : ""}`)}{" "}
                <span className="text-muted-foreground">({r.type === "fixe" ? m.prixFixe : m.prixDiscutable})</span>
              </li>
            ))}
            {reperes.budget !== null && <li>{m.repereBudget.replace("{montant}", fcfa(reperes.budget, langue))}</li>}
          </ul>
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-[0.875rem] font-semibold">
          {m.prestation}
          <select name="prestation" value={prestation} onChange={(e) => setPrestation(e.target.value)} className={champ}>
            {services.map((s) => (
              <option key={s} value={s}>
                {t.services.noms[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-[0.875rem] font-semibold">
          {m.lieu}
          <select name="lieu" defaultValue={depart?.lieu} className={champ}>
            {lieux.map((l) => (
              <option key={l} value={l}>
                {m.lieux[l]}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-[0.875rem] font-semibold">
          {m.date}
          <Input name="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="space-y-1 text-[0.875rem] font-semibold">
          {m.heure} <span className="font-normal text-muted-foreground">({m.heureCameroun})</span>
          <Input name="heure" type="time" required step={900} value={heure} onChange={(e) => setHeure(e.target.value)} />
        </label>
        <label className="space-y-1 text-[0.875rem] font-semibold">
          {m.duree}
          <Input name="duree" type="number" min={15} max={600} step={15} defaultValue={depart?.dureeMinutes ?? 60} required />
        </label>
        <label className="space-y-1 text-[0.875rem] font-semibold">
          {m.prix}
          <Input name="prix" type="number" min={0} step={500} inputMode="numeric" defaultValue={depart?.prix ?? undefined} />
        </label>
      </div>
      {alerte && (
        <p role="status" className="flex items-start gap-2 rounded-xl bg-rose-soft px-3.5 py-2.5 text-[0.875rem]">
          <AlertTriangleIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {alerte}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={enCours}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
          {depart ? m.envoyerContre : m.proposer}
        </Button>
        <Button type="button" variant="ghost" onClick={onAnnuler}>
          {m.fermer}
        </Button>
      </div>
    </form>
  )
}
