"use client"

import { useState, useTransition, type FormEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "radix-ui"
import { CheckIcon, LoaderCircleIcon, Trash2Icon } from "lucide-react"

import { changerMotDePasseCompte, creerCompte, modifierCompte, supprimerCompte, type ErreurCompteAdmin } from "@/app/actions/comptes-admin"
import { Champ } from "@/components/formulaires/champ"
import { ChampMotDePasse, ReglesMotDePasse } from "@/components/formulaires/champ-mot-de-passe"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SERVICES, DEPLACEMENTS } from "@/data/services"
import { useLangue } from "@/i18n/client"
import { lien } from "@/i18n/config"
import { cn } from "@/lib/utils"

/* Formulaires de la gestion des comptes (administration). Les textes viennent de t.comptesAdmin. */

const SELECT = "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"

function useErreurs() {
  const { t } = useLangue()
  const e = t.comptesAdmin.erreurs
  return (x: ErreurCompteAdmin | null | undefined) => (x ? (x === "soiMeme" ? t.comptesAdmin.supprimer.soiMeme : e[x]) : null)
}

function Message({ erreur, ok }: { erreur?: string | null; ok?: string | null }) {
  if (erreur)
    return (
      <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
        {erreur}
      </p>
    )
  if (ok)
    return (
      <p role="status" className="flex items-center gap-2 rounded-xl bg-mint px-4 py-3 text-[0.9375rem] font-medium text-foreground">
        <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
        {ok}
      </p>
    )
  return null
}

function Envoyer({ enCours, children, variant }: { enCours: boolean; children: ReactNode; variant?: "outline" }) {
  return (
    <Button type="submit" size="lg" variant={variant} disabled={enCours} className="h-auto min-h-12 w-full whitespace-normal py-2.5 sm:w-auto">
      {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
      {children}
    </Button>
  )
}

/** Champs communs : prénom, nom, téléphone, genre, ville. */
function ChampsPersonne({ valeurs, telephoneFacultatif }: { valeurs?: { prenom: string; nom: string; telephone: string | null; genre: string | null; ville: string | null }; telephoneFacultatif: boolean }) {
  const { t } = useLangue()
  const i = t.formulaires.inscription
  const c = t.comptesAdmin
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Champ id="prenom" label={i.prenom}>
        <Input id="prenom" name="prenom" defaultValue={valeurs?.prenom} autoComplete="off" required />
      </Champ>
      <Champ id="nom" label={i.nom}>
        <Input id="nom" name="nom" defaultValue={valeurs?.nom} autoComplete="off" required />
      </Champ>
      <Champ id="telephone" label={i.telephone} aide={telephoneFacultatif ? c.nouveau.telephoneAide : i.aideTelephone}>
        <Input id="telephone" name="telephone" type="tel" inputMode="tel" defaultValue={valeurs?.telephone ?? ""} autoComplete="off" />
      </Champ>
      <Champ id="genre" label={c.fiche.genre}>
        <select id="genre" name="genre" defaultValue={valeurs?.genre ?? ""} className={SELECT}>
          <option value="">{i.genres.aucun}</option>
          <option value="homme">{i.genres.homme}</option>
          <option value="femme">{i.genres.femme}</option>
        </select>
      </Champ>
      <Champ id="ville" label={i.ville}>
        <Input id="ville" name="ville" defaultValue={valeurs?.ville ?? ""} autoComplete="off" />
      </Champ>
    </div>
  )
}

export function FormulaireNouveauCompte() {
  const { langue, t } = useLangue()
  const c = t.comptesAdmin
  const i = t.formulaires.inscription
  const message = useErreurs()
  const router = useRouter()
  const [type, setType] = useState<"client" | "pro" | "admin">("client")
  const [motDePasse, setMotDePasse] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [envoye, setEnvoye] = useState(false)
  const [erreur, setErreur] = useState<ErreurCompteAdmin | null>(null)
  const [enCours, demarrer] = useTransition()

  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setEnvoye(true)
    const d = new FormData(e.currentTarget)
    d.set("type", type)
    d.set("motDePasse", motDePasse)
    d.set("confirmation", confirmation)
    setErreur(null)
    demarrer(async () => {
      const r = await creerCompte(d)
      if (r.erreur || !r.id) return setErreur(r.erreur ?? "formulaire")
      router.push(lien(langue, `/admin/utilisateurs/${r.id}?cree=1`))
    })
  }

  return (
    <form onSubmit={envoyer} noValidate className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-[0.9375rem] font-semibold">{c.nouveau.type}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {(["client", "pro", "admin"] as const).map((x) => (
            <label
              key={x}
              className={cn(
                "flex min-h-11 cursor-pointer flex-col gap-1 rounded-xl border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                type === x ? "border-accent-strong bg-sky" : "border-border bg-card hover:bg-muted",
              )}
            >
              <span className="flex items-center gap-2 font-semibold">
                <input type="radio" name="type-choix" value={x} checked={type === x} onChange={() => setType(x)} className="size-4 accent-[var(--accent-strong)]" />
                {c.nouveau.types[x]}
              </span>
              <span className="text-[0.8125rem] text-muted-foreground">{c.nouveau.typesTextes[x]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Champ id="email" label={t.formulaires.email}>
        <Input id="email" name="email" type="email" autoComplete="off" required />
      </Champ>
      <ChampsPersonne telephoneFacultatif={type === "admin"} />
      {type === "pro" && (
        <div className="space-y-4 rounded-xl border border-border p-4">
          <Champ id="nomSalon" label={i.nomSalon} aide={i.aideNomSalon}>
            <Input id="nomSalon" name="nomSalon" autoComplete="off" />
          </Champ>
          <fieldset>
            <legend className="mb-2 text-[0.9375rem] font-semibold">{i.prestations}</legend>
            <div className="grid gap-1 sm:grid-cols-2">
              {SERVICES.map((s) => (
                <label key={s} className="flex min-h-11 items-center gap-2 rounded-lg px-2 hover:bg-muted">
                  <input type="checkbox" name="services" value={s} className="size-4 accent-[var(--accent-strong)]" />
                  {t.services.noms[s]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ id="deplacement" label={i.deplacement}>
              <select id="deplacement" name="deplacement" defaultValue="salon" className={SELECT}>
                {DEPLACEMENTS.map((x) => (
                  <option key={x} value={x}>
                    {t.pros.deplacements[x]}
                  </option>
                ))}
              </select>
            </Champ>
            <Champ id="clientele" label={i.clientele}>
              <select id="clientele" name="clientele" defaultValue="tous" className={SELECT}>
                {(["tous", "hommes", "femmes"] as const).map((x) => (
                  <option key={x} value={x}>
                    {i.clienteles[x]}
                  </option>
                ))}
              </select>
            </Champ>
            <Champ id="quartier" label={i.quartier}>
              <Input id="quartier" name="quartier" autoComplete="off" />
            </Champ>
          </div>
        </div>
      )}
      <div className="space-y-3">
        <ChampMotDePasse id="motDePasse" name="motDePasse" label={c.nouveau.motDePasse} autoComplete="new-password" valeur={motDePasse} onChange={setMotDePasse} decritPar="regles-nouveau" />
        <ReglesMotDePasse id="regles-nouveau" motDePasse={motDePasse} envoye={envoye} />
        <ChampMotDePasse id="confirmation" name="confirmation" label={c.motDePasse.confirmation} autoComplete="new-password" valeur={confirmation} onChange={setConfirmation} />
      </div>
      <Message erreur={message(erreur)} />
      <Envoyer enCours={enCours}>{c.nouveau.creer}</Envoyer>
    </form>
  )
}

type CompteModifiable = {
  id: string
  prenom: string
  nom: string
  telephone: string | null
  genre: string | null
  ville: string | null
  admin: boolean
  pro: { nomSalon: string | null; quartier: string } | null
}

export function FormulaireModifierCompte({ compte }: { compte: CompteModifiable }) {
  const { t } = useLangue()
  const c = t.comptesAdmin
  const i = t.formulaires.inscription
  const message = useErreurs()
  const router = useRouter()
  const [etat, setEtat] = useState<{ erreur?: ErreurCompteAdmin; ok?: boolean }>({})
  const [enCours, demarrer] = useTransition()
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        const d = new FormData(e.currentTarget)
        setEtat({})
        demarrer(async () => {
          const r = await modifierCompte(compte.id, d)
          setEtat(r)
          if (r.ok) router.refresh()
        })
      }}
      className="space-y-4"
    >
      <p className="text-[0.875rem] text-muted-foreground">{c.modifier.emailFixe}</p>
      <ChampsPersonne valeurs={compte} telephoneFacultatif={compte.admin} />
      {compte.pro && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="nomSalon" label={i.nomSalon}>
            <Input id="nomSalon" name="nomSalon" defaultValue={compte.pro.nomSalon ?? ""} autoComplete="off" />
          </Champ>
          <Champ id="quartier" label={i.quartier}>
            <Input id="quartier" name="quartier" defaultValue={compte.pro.quartier} autoComplete="off" />
          </Champ>
        </div>
      )}
      <Message erreur={message(etat.erreur)} ok={etat.ok ? c.modifier.enregistre : null} />
      <Envoyer enCours={enCours}>{c.modifier.enregistrer}</Envoyer>
    </form>
  )
}

export function FormulaireMotDePasseCompte({ id }: { id: string }) {
  const { t } = useLangue()
  const c = t.comptesAdmin
  const message = useErreurs()
  const [nouveau, setNouveau] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [envoye, setEnvoye] = useState(false)
  const [etat, setEtat] = useState<{ erreur?: ErreurCompteAdmin; ok?: boolean }>({})
  const [enCours, demarrer] = useTransition()
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setEnvoye(true)
        const d = new FormData()
        d.set("nouveau", nouveau)
        d.set("confirmation", confirmation)
        setEtat({})
        demarrer(async () => {
          const r = await changerMotDePasseCompte(id, d)
          setEtat(r)
          if (r.ok) {
            setNouveau("")
            setConfirmation("")
            setEnvoye(false)
          }
        })
      }}
      className="space-y-3"
    >
      <p className="text-[0.875rem] text-muted-foreground">{c.motDePasse.texte}</p>
      <ChampMotDePasse id="nouveau-mdp" name="nouveau" label={c.motDePasse.nouveau} autoComplete="new-password" valeur={nouveau} onChange={setNouveau} decritPar="regles-mdp-compte" />
      <ReglesMotDePasse id="regles-mdp-compte" motDePasse={nouveau} envoye={envoye} />
      <ChampMotDePasse id="confirmation-mdp" name="confirmation" label={c.motDePasse.confirmation} autoComplete="new-password" valeur={confirmation} onChange={setConfirmation} />
      <Message erreur={message(etat.erreur)} ok={etat.ok ? c.motDePasse.change : null} />
      <Envoyer enCours={enCours} variant="outline">
        {c.motDePasse.bouton}
      </Envoyer>
    </form>
  )
}

export function SupprimerCompte({ id, nom, email }: { id: string; nom: string; email: string }) {
  const { langue, t } = useLangue()
  const s = t.comptesAdmin.supprimer
  const message = useErreurs()
  const [ouvert, setOuvert] = useState(false)
  const [saisie, setSaisie] = useState("")
  const [erreur, setErreur] = useState<ErreurCompteAdmin | null>(null)
  const [enCours, demarrer] = useTransition()
  const correct = saisie.trim().toLowerCase() === email.toLowerCase()
  return (
    <div className="space-y-3">
      <p className="text-[0.9375rem] text-muted-foreground">{s.texte}</p>
      <AlertDialog.Root
        open={ouvert}
        onOpenChange={(o) => {
          if (enCours) return
          setOuvert(o)
          setSaisie("")
          setErreur(null)
        }}
      >
        <AlertDialog.Trigger asChild>
          <Button type="button" variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/5">
            <Trash2Icon aria-hidden="true" />
            {s.bouton}
          </Button>
        </AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-foreground/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
          <AlertDialog.Content className="fixed top-1/2 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-soft data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none">
            <AlertDialog.Title className="text-lg font-bold">{s.fenetreTitre.replace("{nom}", nom)}</AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-[0.9375rem] break-words text-muted-foreground">{s.fenetreTexte.replace("{email}", email)}</AlertDialog.Description>
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                if (!correct) return
                setErreur(null)
                demarrer(async () => {
                  const r = await supprimerCompte(id, saisie)
                  if (r.erreur) return setErreur(r.erreur)
                  window.location.assign(lien(langue, "/admin/utilisateurs"))
                })
              }}
            >
              <Champ id="confirmation-suppression" label={s.champ}>
                <Input id="confirmation-suppression" value={saisie} onChange={(e) => setSaisie(e.target.value)} autoComplete="off" spellCheck={false} />
              </Champ>
              <Message erreur={message(erreur)} />
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <AlertDialog.Cancel asChild>
                  <Button type="button" variant="outline" size="lg" disabled={enCours}>
                    {s.annuler}
                  </Button>
                </AlertDialog.Cancel>
                <Button type="submit" size="lg" disabled={!correct || enCours} className="bg-destructive text-background hover:bg-destructive/90">
                  {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <Trash2Icon aria-hidden="true" />}
                  {s.confirmer}
                </Button>
              </div>
            </form>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>
  )
}
