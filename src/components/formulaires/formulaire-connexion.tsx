"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { AvisDemonstration, Champ, MessageEnvoye } from "./champ"

type Erreurs = { email?: string; motDePasse?: string }

export function FormulaireConnexion() {
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const [envoye, setEnvoye] = useState(false)

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const donnees = new FormData(e.currentTarget)
    const email = String(donnees.get("email") ?? "").trim()
    const motDePasse = String(donnees.get("motDePasse") ?? "")
    const nouvelles: Erreurs = {}
    if (!email) nouvelles.email = "Indiquez votre adresse e-mail."
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nouvelles.email = "Cette adresse e-mail ne semble pas valide."
    if (!motDePasse) nouvelles.motDePasse = "Indiquez votre mot de passe."
    setErreurs(nouvelles)
    setEnvoye(Object.keys(nouvelles).length === 0)
  }

  if (envoye) {
    return (
      <MessageEnvoye titre="Formulaire valide">
        Les comptes ne sont pas encore ouverts : rien n&apos;a été envoyé ni enregistré.{" "}
        <button type="button" onClick={() => setEnvoye(false)} className="font-semibold text-accent-strong underline underline-offset-4">
          Revenir au formulaire
        </button>
      </MessageEnvoye>
    )
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <AvisDemonstration>Les comptes arrivent bientôt. Ce formulaire vérifie les champs, mais n&apos;enregistre rien.</AvisDemonstration>
      <Champ id="email" label="Adresse e-mail" erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} aria-describedby={erreurs.email ? "email-erreur" : undefined} />
      </Champ>
      <Champ id="motDePasse" label="Mot de passe" erreur={erreurs.motDePasse}>
        <Input id="motDePasse" name="motDePasse" type="password" autoComplete="current-password" aria-invalid={!!erreurs.motDePasse} aria-describedby={erreurs.motDePasse ? "motDePasse-erreur" : undefined} />
      </Champ>
      <Button type="submit" size="lg" className="w-full">
        Se connecter
      </Button>
      <p className="text-center text-[0.9375rem] text-muted-foreground">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-semibold text-accent-strong underline underline-offset-4">
          S&apos;inscrire
        </Link>
      </p>
    </form>
  )
}
