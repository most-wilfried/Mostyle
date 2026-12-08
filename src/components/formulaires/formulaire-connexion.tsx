"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import { LoaderCircleIcon } from "lucide-react"

import { seConnecter } from "@/app/actions/comptes"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LienLocal, useLangue } from "@/i18n/client"

import { AvisDemonstration, Champ } from "./champ"
import { ChampMotDePasse } from "./champ-mot-de-passe"
import { ConnexionSociale } from "./connexion-sociale"

type Erreurs = { email?: string; motDePasse?: string }

export function FormulaireConnexion() {
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const { langue, t } = useLangue()
  const f = t.formulaires
  const params = useSearchParams()
  const [enCours, demarrer] = useTransition()
  const [erreurServeur, setErreurServeur] = useState<string | null>(null)
  const [motDePasse, setMotDePasse] = useState("")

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
    const suite = params.get("suite")
    if (suite) donnees.set("suite", suite)
    demarrer(async () => {
      const r = await seConnecter(donnees)
      if (r.erreur) setErreurServeur(r.erreur)
      else if (r.cible) window.location.assign(r.cible)
    })
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <AvisDemonstration>{f.connexion.avis}</AvisDemonstration>
      <Champ id="email" label={f.email} erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} aria-describedby={erreurs.email ? "email-erreur" : undefined} />
      </Champ>
      <ChampMotDePasse id="motDePasse" name="motDePasse" label={f.motDePasse} autoComplete="current-password" valeur={motDePasse} onChange={setMotDePasse} erreur={erreurs.motDePasse} />
      {erreurServeur && (
        <p role="alert" className="animate-in rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive duration-300 fade-in-0">
          {erreurServeur}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={enCours}>
        {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
        {enCours ? f.connexion.enCours : f.connexion.bouton}
      </Button>
      <ConnexionSociale />
      <p className="text-center text-[0.9375rem] text-muted-foreground">
        {f.connexion.pasDeCompte}{" "}
        <LienLocal href="/inscription" className="font-semibold text-accent-strong underline underline-offset-4">
          {f.connexion.sInscrire}
        </LienLocal>
      </p>
    </form>
  )
}
