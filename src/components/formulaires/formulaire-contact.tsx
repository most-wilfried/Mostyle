"use client"

import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useLangue } from "@/i18n/client"

import { AvisDemonstration, Champ, MessageEnvoye } from "./champ"

type Erreurs = Partial<Record<"nom" | "email" | "message", string>>

export function FormulaireContact() {
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const { t } = useLangue()
  const f = t.formulaires
  const [envoye, setEnvoye] = useState(false)

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const nouvelles: Erreurs = {}
    if (String(d.get("nom") ?? "").trim().length < 2) nouvelles.nom = f.erreurs.nomContact
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.get("email") ?? "").trim())) nouvelles.email = f.erreurs.emailRequis
    if (String(d.get("message") ?? "").trim().length < 10) nouvelles.message = f.erreurs.message
    setErreurs(nouvelles)
    setEnvoye(Object.keys(nouvelles).length === 0)
  }

  if (envoye) {
    return (
      <MessageEnvoye titre={f.contact.envoyeTitre}>
        {f.contact.envoye}{" "}
        <button type="button" onClick={() => setEnvoye(false)} className="font-semibold text-accent-strong underline underline-offset-4">
          {f.revenir}
        </button>
      </MessageEnvoye>
    )
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <AvisDemonstration>{f.contact.avis}</AvisDemonstration>
      <Champ id="nom" label={f.contact.nom} erreur={erreurs.nom}>
        <Input id="nom" name="nom" autoComplete="name" aria-invalid={!!erreurs.nom} />
      </Champ>
      <Champ id="email" label={f.email} erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} />
      </Champ>
      <Champ id="message" label={f.contact.message} erreur={erreurs.message}>
        <Textarea id="message" name="message" rows={5} aria-invalid={!!erreurs.message} />
      </Champ>
      <Button type="submit" size="lg">
        {f.contact.bouton}
      </Button>
    </form>
  )
}
