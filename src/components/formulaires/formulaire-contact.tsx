"use client"

import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

import { AvisDemonstration, Champ, MessageEnvoye } from "./champ"

type Erreurs = Partial<Record<"nom" | "email" | "message", string>>

export function FormulaireContact() {
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const [envoye, setEnvoye] = useState(false)

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const nouvelles: Erreurs = {}
    if (String(d.get("nom") ?? "").trim().length < 2) nouvelles.nom = "Indiquez votre nom."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.get("email") ?? "").trim())) nouvelles.email = "Indiquez une adresse e-mail valide."
    if (String(d.get("message") ?? "").trim().length < 10) nouvelles.message = "Écrivez un message de 10 caractères au moins."
    setErreurs(nouvelles)
    setEnvoye(Object.keys(nouvelles).length === 0)
  }

  if (envoye) {
    return (
      <MessageEnvoye titre="Message prêt, mais pas envoyé">
        L&apos;envoi de messages n&apos;est pas encore branché : rien n&apos;a été transmis.{" "}
        <button type="button" onClick={() => setEnvoye(false)} className="font-semibold text-accent-strong underline underline-offset-4">
          Revenir au formulaire
        </button>
      </MessageEnvoye>
    )
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <AvisDemonstration>L&apos;envoi arrive bientôt. Ce formulaire vérifie les champs, mais n&apos;envoie rien.</AvisDemonstration>
      <Champ id="nom" label="Nom" erreur={erreurs.nom}>
        <Input id="nom" name="nom" autoComplete="name" aria-invalid={!!erreurs.nom} />
      </Champ>
      <Champ id="email" label="Adresse e-mail" erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} />
      </Champ>
      <Champ id="message" label="Message" erreur={erreurs.message}>
        <Textarea id="message" name="message" rows={5} aria-invalid={!!erreurs.message} />
      </Champ>
      <Button type="submit" size="lg">
        Envoyer
      </Button>
    </form>
  )
}
