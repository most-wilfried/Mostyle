"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ScissorsIcon, UserIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { AvisDemonstration, Champ, MessageEnvoye } from "./champ"

type Role = "client" | "professionnel"
type Erreurs = Partial<Record<"nom" | "email" | "motDePasse" | "conditions", string>>

const ROLES: { valeur: Role; titre: string; texte: string; icone: typeof UserIcon }[] = [
  { valeur: "client", titre: "Client", texte: "J'essaie des coiffures et je réserve.", icone: UserIcon },
  { valeur: "professionnel", titre: "Professionnel", texte: "Je montre mes travaux et reçois des demandes.", icone: ScissorsIcon },
]

export function FormulaireInscription() {
  const params = useSearchParams()
  const [role, setRole] = useState<Role>(params.get("role") === "professionnel" ? "professionnel" : "client")
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const [envoye, setEnvoye] = useState(false)

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const nom = String(d.get("nom") ?? "").trim()
    const email = String(d.get("email") ?? "").trim()
    const motDePasse = String(d.get("motDePasse") ?? "")
    const nouvelles: Erreurs = {}
    if (nom.length < 2) nouvelles.nom = "Indiquez votre nom (2 caractères au moins)."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nouvelles.email = "Indiquez une adresse e-mail valide."
    if (motDePasse.length < 8) nouvelles.motDePasse = "Choisissez un mot de passe de 8 caractères au moins."
    if (!d.get("conditions")) nouvelles.conditions = "Acceptez les conditions d'utilisation pour continuer."
    setErreurs(nouvelles)
    setEnvoye(Object.keys(nouvelles).length === 0)
  }

  if (envoye) {
    return (
      <MessageEnvoye titre="Formulaire valide">
        Les inscriptions ne sont pas encore ouvertes : aucun compte n&apos;a été créé et rien n&apos;a été enregistré.{" "}
        <button type="button" onClick={() => setEnvoye(false)} className="font-semibold text-accent-strong underline underline-offset-4">
          Revenir au formulaire
        </button>
      </MessageEnvoye>
    )
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <AvisDemonstration>Les inscriptions arrivent bientôt. Ce formulaire vérifie les champs, mais n&apos;enregistre rien.</AvisDemonstration>

      <fieldset>
        <legend className="text-[0.9375rem] font-semibold">Je m&apos;inscris en tant que</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {ROLES.map((r) => (
            <label
              key={r.valeur}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border-2 bg-card p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
                role === r.valeur ? "border-accent-strong" : "border-border hover:border-input"
              )}
            >
              <input type="radio" name="role" value={r.valeur} checked={role === r.valeur} onChange={() => setRole(r.valeur)} className="sr-only" />
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", r.valeur === "client" ? "bg-sky" : "bg-rose-soft")}>
                <r.icone aria-hidden="true" className="size-5" />
              </span>
              <span>
                <span className="block font-bold">{r.titre}</span>
                <span className="block text-sm text-muted-foreground">{r.texte}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Champ id="nom" label={role === "professionnel" ? "Nom ou nom du salon" : "Nom"} erreur={erreurs.nom}>
        <Input id="nom" name="nom" autoComplete="name" aria-invalid={!!erreurs.nom} aria-describedby={erreurs.nom ? "nom-erreur" : undefined} />
      </Champ>
      <Champ id="email" label="Adresse e-mail" erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} aria-describedby={erreurs.email ? "email-erreur" : undefined} />
      </Champ>
      <Champ id="motDePasse" label="Mot de passe" aide="8 caractères au moins." erreur={erreurs.motDePasse}>
        <Input id="motDePasse" name="motDePasse" type="password" autoComplete="new-password" aria-invalid={!!erreurs.motDePasse} aria-describedby={erreurs.motDePasse ? "motDePasse-erreur" : "motDePasse-aide"} />
      </Champ>
      <div className="space-y-1">
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem]">
          <input type="checkbox" name="conditions" className="mt-1 size-5 shrink-0 accent-accent-strong" aria-invalid={!!erreurs.conditions} />
          <span>
            J&apos;accepte les{" "}
            <Link href="/conditions" className="font-semibold text-accent-strong underline underline-offset-4">
              conditions d&apos;utilisation
            </Link>{" "}
            et la{" "}
            <Link href="/confidentialite" className="font-semibold text-accent-strong underline underline-offset-4">
              politique de confidentialité
            </Link>
            .
          </span>
        </label>
        {erreurs.conditions && <p className="text-[0.875rem] font-medium text-destructive">{erreurs.conditions}</p>}
      </div>
      <Button type="submit" size="lg" className="w-full">
        Créer mon compte
      </Button>
      <p className="text-center text-[0.9375rem] text-muted-foreground">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-semibold text-accent-strong underline underline-offset-4">
          Se connecter
        </Link>
      </p>
    </form>
  )
}
