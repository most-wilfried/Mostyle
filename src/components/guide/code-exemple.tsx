"use client"

import { useState } from "react"

import { SaisieCode } from "@/components/formulaires/champ-code"

/* Démonstration du code à 6 chiffres. Page interne non traduite : rien n'est envoyé,
   le code est tiré dans le navigateur et affiché ici, à la place d'un e-mail. */
const tirer = () => String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")

export function CodeExemple() {
  const [code, setCode] = useState("246810")
  const [essais, setEssais] = useState(0)
  return (
    <div className="grid gap-6 rounded-2xl border border-border bg-card p-5 md:grid-cols-[1fr_auto]">
      <SaisieCode
        destination="j•••@gmail.com"
        attenteRenvoi={15}
        onVerifier={async (saisie) => {
          await new Promise((r) => setTimeout(r, 500))
          if (saisie === code) return "ok"
          setEssais((n) => n + 1)
          return essais + 1 >= 5 ? "bloque" : "invalide"
        }}
        onRenvoyer={async () => {
          await new Promise((r) => setTimeout(r, 400))
          setCode(tirer())
          return true
        }}
      />
      <aside className="h-fit rounded-xl bg-sky/60 px-4 py-3 text-[0.875rem]">
        <p className="font-semibold">E-mail simulé</p>
        <p className="mt-1 text-muted-foreground">Votre code Mostyle :</p>
        <p className="mt-1 text-2xl font-bold tracking-[0.3em] tabular-nums">{code}</p>
      </aside>
    </div>
  )
}
