"use client"

import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LienLocal, useLangue } from "@/i18n/client"

import { AvisDemonstration, Champ, MessageEnvoye } from "./champ"
import { ChampMotDePasse } from "./champ-mot-de-passe"
import { ConnexionSociale } from "./connexion-sociale"

type Erreurs = { email?: string; motDePasse?: string }

export function FormulaireConnexion() {
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const { t } = useLangue()
  const f = t.formulaires
  const [envoye, setEnvoye] = useState(false)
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
    setEnvoye(Object.keys(nouvelles).length === 0)
  }

  if (envoye) {
    return (
      <MessageEnvoye titre={f.formulaireValide}>
        {f.connexion.envoye}{" "}
        <button type="button" onClick={() => setEnvoye(false)} className="font-semibold text-accent-strong underline underline-offset-4">
          {f.revenir}
        </button>
      </MessageEnvoye>
    )
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <AvisDemonstration>{f.connexion.avis}</AvisDemonstration>
      <Champ id="email" label={f.email} erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} aria-describedby={erreurs.email ? "email-erreur" : undefined} />
      </Champ>
      <ChampMotDePasse id="motDePasse" name="motDePasse" label={f.motDePasse} autoComplete="current-password" valeur={motDePasse} onChange={setMotDePasse} erreur={erreurs.motDePasse} />
      <Button type="submit" size="lg" className="w-full">
        {f.connexion.bouton}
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
