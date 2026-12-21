"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import { LoaderCircleIcon } from "lucide-react"

import { seConnecter, verifierCodeConnexion } from "@/app/actions/comptes"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LienLocal, useLangue } from "@/i18n/client"

import { AntiRobot, type AntiRobotRef } from "./anti-robot"
import { AvisDemonstration, Champ } from "./champ"
import { ChampMotDePasse } from "./champ-mot-de-passe"
import { ConnexionSociale } from "./connexion-sociale"

type Erreurs = { email?: string; motDePasse?: string }

export function FormulaireConnexion({ google = false }: { google?: boolean }) {
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const { langue, t } = useLangue()
  const f = t.formulaires
  const params = useSearchParams()
  const [enCours, demarrer] = useTransition()
  const [erreurServeur, setErreurServeur] = useState<string | null>(null)
  const [motDePasse, setMotDePasse] = useState("")
  const [deuxFacteurs, setDeuxFacteurs] = useState(false)
  const robot = useRef<AntiRobotRef>(null)

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const donnees = new FormData(e.currentTarget)
    const email = String(donnees.get("email") ?? "").trim()
    const nouvelles: Erreurs = {}
    if (!email) nouvelles.email = f.erreurs.emailVide
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nouvelles.email = f.erreurs.emailInvalide
    if (!motDePasse) nouvelles.motDePasse = f.erreurs.motDePasseVide
    setErreurs(nouvelles)
    setErreurServeur(null)
    if (Object.keys(nouvelles).length) return
    donnees.set("motDePasse", motDePasse)
    donnees.set("langue", langue)
    donnees.set("antiRobot", robot.current?.jeton() ?? "")
    const suite = params.get("suite")
    if (suite) donnees.set("suite", suite)
    demarrer(async () => {
      const r = await seConnecter(donnees)
      if (r.erreur) {
        setErreurServeur(r.erreur)
        robot.current?.reinitialiser()
      }
      else if (r.deuxFacteurs) setDeuxFacteurs(true)
      else if (r.cible) window.location.assign(r.cible)
    })
  }

  if (deuxFacteurs) return <EtapeCode suite={params.get("suite")} retour={() => setDeuxFacteurs(false)} />

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      {params.get("expiree") === "1" && (
        <p role="status" className="rounded-xl border border-border bg-sky px-4 py-3 text-[0.9375rem] font-medium text-foreground">
          {f.connexion.expiree}
        </p>
      )}
      {params.get("erreur") === "google" && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
          {t.formulaires.social.erreur} {t.formulaires.social.admin}
        </p>
      )}
      {params.get("motDePasse") === "change" && (
        <p role="status" className="rounded-xl border border-mint-strong/30 bg-mint px-4 py-3 text-[0.9375rem] font-medium text-foreground">
          {t.codesEmail.motDePasse.reussi}
        </p>
      )}
      <AvisDemonstration>{f.connexion.avis}</AvisDemonstration>
      <Champ id="email" label={f.email} erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} aria-describedby={erreurs.email ? "email-erreur" : undefined} />
      </Champ>
      <div className="space-y-1">
        <ChampMotDePasse id="motDePasse" name="motDePasse" label={f.motDePasse} autoComplete="current-password" valeur={motDePasse} onChange={setMotDePasse} erreur={erreurs.motDePasse} />
        <LienLocal href="/mot-de-passe-oublie" className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-accent-strong underline-offset-4 hover:underline">
          {t.codesEmail.motDePasse.lien}
        </LienLocal>
      </div>
      <AntiRobot ref={robot} action="connexion" />
      {erreurServeur && (
        <p role="alert" className="animate-in rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive duration-300 fade-in-0">
          {erreurServeur}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={enCours}>
        {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
        {enCours ? f.connexion.enCours : f.connexion.bouton}
      </Button>
      <ConnexionSociale google={google} suite={params.get("suite")} />
      <p className="text-center text-[0.9375rem] text-muted-foreground">
        {f.connexion.pasDeCompte}{" "}
        <LienLocal href="/inscription" className="font-semibold text-accent-strong underline underline-offset-4">
          {f.connexion.sInscrire}
        </LienLocal>
      </p>
    </form>
  )
}

/** Deuxième étape : code à 6 chiffres de l'application d'authentification, ou code de secours. */
function EtapeCode({ suite, retour }: { suite: string | null; retour: () => void }) {
  const { langue, t } = useLangue()
  const c = t.formulaires.connexion.deuxFacteurs
  const [secours, setSecours] = useState(false)
  const [code, setCode] = useState("")
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const donnees = new FormData()
    donnees.set("code", code)
    donnees.set("secours", secours ? "1" : "0")
    donnees.set("langue", langue)
    if (suite) donnees.set("suite", suite)
    setErreur(null)
    demarrer(async () => {
      const r = await verifierCodeConnexion(donnees)
      if (r.erreur) {
        setErreur(r.erreur)
        setCode("")
      } else if (r.cible) window.location.assign(r.cible)
    })
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">{c.titre}</h2>
        <p className="mt-1 text-[0.9375rem] text-muted-foreground">{secours ? c.texteSecours : c.texte}</p>
      </div>
      <Champ id="code" label={secours ? c.codeSecours : c.code} erreur={undefined}>
        <Input
          id="code"
          name="code"
          value={code}
          onChange={(e) => setCode(secours ? e.target.value.slice(0, 20) : e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode={secours ? "text" : "numeric"}
          autoComplete="one-time-code"
          autoFocus
          spellCheck={false}
          className="text-center text-xl tracking-[0.3em]"
          aria-invalid={!!erreur}
        />
      </Champ>
      {erreur && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
          {erreur}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={enCours || (!secours && code.length !== 6) || (secours && code.length < 6)}>
        {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
        {enCours ? c.enCours : c.verifier}
      </Button>
      <div className="flex flex-col items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          className="h-auto min-h-11 max-w-full whitespace-normal text-accent-strong"
          onClick={() => {
            setSecours(!secours)
            setCode("")
            setErreur(null)
          }}
        >
          {secours ? c.utiliserApp : c.utiliserSecours}
        </Button>
        <Button type="button" variant="ghost" className="min-h-11 text-muted-foreground" onClick={retour}>
          {c.retour}
        </Button>
      </div>
    </form>
  )
}
