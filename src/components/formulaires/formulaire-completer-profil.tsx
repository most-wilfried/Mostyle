"use client"

import { useState, useTransition, type FormEvent } from "react"
import { LoaderCircleIcon } from "lucide-react"

import { completerProfil } from "@/app/actions/comptes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LienLocal, useLangue } from "@/i18n/client"
import { normaliserTelephone } from "@/lib/validation"

import { Champ } from "./champ"
import { ChoixSegmente } from "./choix-segmente"

type Erreurs = Partial<Record<"nom" | "prenom" | "telephone" | "conditions", string>>

/** Après une connexion avec Google : nom, téléphone, genre et accord des conditions. */
export function FormulaireCompleterProfil({ email, prenom, nom, suite }: { email: string; prenom: string; nom: string; suite: string | null }) {
  const { langue, t } = useLangue()
  const f = t.formulaires
  const fi = f.inscription
  const c = t.completerProfil
  const [genre, setGenre] = useState<"homme" | "femme" | "aucun">("aucun")
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const [erreurServeur, setErreurServeur] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const texte = (cle: string) => String(d.get(cle) ?? "").trim()
    const nouvelles: Erreurs = {}
    if (!texte("prenom")) nouvelles.prenom = f.erreurs.prenom
    if (texte("nom").length < 2) nouvelles.nom = f.erreurs.nom
    if (!normaliserTelephone(texte("telephone"))) nouvelles.telephone = f.erreurs.telephone
    if (!d.get("conditions")) nouvelles.conditions = f.erreurs.conditions
    setErreurs(nouvelles)
    setErreurServeur(null)
    if (Object.keys(nouvelles).length) return
    d.set("langue", langue)
    if (suite) d.set("suite", suite)
    demarrer(async () => {
      const r = await completerProfil(d)
      if (r.erreur) setErreurServeur(r.erreur)
      else if (r.cible) window.location.assign(r.cible)
    })
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <p className="text-[0.9375rem] text-muted-foreground">{c.texte.replace("{email}", email)}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Champ id="prenom" label={fi.prenom} erreur={erreurs.prenom}>
          <Input id="prenom" name="prenom" defaultValue={prenom} autoComplete="given-name" aria-invalid={!!erreurs.prenom} aria-describedby={erreurs.prenom ? "prenom-erreur" : undefined} />
        </Champ>
        <Champ id="nom" label={fi.nom} erreur={erreurs.nom}>
          <Input id="nom" name="nom" defaultValue={nom} autoComplete="family-name" aria-invalid={!!erreurs.nom} aria-describedby={erreurs.nom ? "nom-erreur" : undefined} />
        </Champ>
      </div>
      <Champ id="telephone" label={fi.telephone} aide={fi.aideTelephone} erreur={erreurs.telephone}>
        <div className="flex items-stretch overflow-hidden rounded-lg border border-input bg-card focus-within:border-ring focus-within:ring-4 focus-within:ring-ring/20 has-[[aria-invalid=true]]:border-destructive">
          <span aria-hidden="true" className="flex items-center border-r border-border bg-muted px-3 text-base font-semibold text-muted-foreground">
            +237
          </span>
          <input
            id="telephone"
            name="telephone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            autoFocus
            aria-invalid={!!erreurs.telephone}
            aria-describedby={erreurs.telephone ? "telephone-erreur" : "telephone-aide"}
            className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
          />
        </div>
      </Champ>
      <ChoixSegmente<"homme" | "femme" | "aucun">
        name="genre"
        legende={fi.genre}
        valeur={genre}
        onChange={setGenre}
        options={[
          { valeur: "homme", label: fi.genres.homme, description: fi.genreTexte },
          { valeur: "femme", label: fi.genres.femme, description: fi.genreTexte },
          { valeur: "aucun", label: fi.genres.aucun, description: fi.genreTexte },
        ]}
      />
      <div className="space-y-1">
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem]">
          <input type="checkbox" name="conditions" className="mt-1 size-5 shrink-0 accent-accent-strong" aria-invalid={!!erreurs.conditions} />
          <span>
            {fi.accepte}{" "}
            <LienLocal href="/conditions" className="font-semibold text-accent-strong underline underline-offset-4">
              {fi.conditions}
            </LienLocal>{" "}
            {fi.etLa}{" "}
            <LienLocal href="/confidentialite" className="font-semibold text-accent-strong underline underline-offset-4">
              {fi.confidentialite}
            </LienLocal>
            .
          </span>
        </label>
        {erreurs.conditions && <p className="text-[0.875rem] font-medium text-destructive">{erreurs.conditions}</p>}
      </div>
      {erreurServeur && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
          {erreurServeur}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={enCours}>
        {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
        {enCours ? c.enCours : c.bouton}
      </Button>
    </form>
  )
}
