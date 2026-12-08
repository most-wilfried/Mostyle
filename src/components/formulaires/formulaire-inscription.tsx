"use client"

import { useState, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import { ScissorsIcon, UserIcon } from "lucide-react"

import { ICONES_SERVICES } from "@/components/services/icone-service"
import { DEPLACEMENTS, SERVICES, type Deplacement } from "@/data/services"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LienLocal, useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

import { AvisDemonstration, Champ, MessageEnvoye } from "./champ"

type Role = "client" | "professionnel"
type Erreurs = Partial<Record<"nom" | "telephone" | "email" | "motDePasse" | "conditions" | "prestations" | "quartier", string>>

/** Numéro camerounais : 9 chiffres commençant par 6 (mobile) ou 2 (fixe), avec ou sans +237. */
export function normaliserTelephone(brut: string) {
  const chiffres = brut.replace(/[\s.\-()]/g, "").replace(/^(\+|00)?237/, "")
  return /^[26]\d{8}$/.test(chiffres) ? `+237${chiffres}` : null
}

export function FormulaireInscription() {
  const params = useSearchParams()
  const { t } = useLangue()
  const f = t.formulaires
  const ROLES: { valeur: Role; titre: string; texte: string; icone: typeof UserIcon }[] = [
    { valeur: "client", titre: f.inscription.client, texte: f.inscription.clientTexte, icone: UserIcon },
    { valeur: "professionnel", titre: f.inscription.pro, texte: f.inscription.proTexte, icone: ScissorsIcon },
  ]
  const [role, setRole] = useState<Role>(params.get("role") === "professionnel" ? "professionnel" : "client")
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const [envoye, setEnvoye] = useState(false)
  const [deplacement, setDeplacement] = useState<Deplacement>("salon")

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const nom = String(d.get("nom") ?? "").trim()
    const email = String(d.get("email") ?? "").trim()
    const motDePasse = String(d.get("motDePasse") ?? "")
    const nouvelles: Erreurs = {}
    if (nom.length < 2) nouvelles.nom = f.erreurs.nom
    if (!normaliserTelephone(String(d.get("telephone") ?? ""))) nouvelles.telephone = f.erreurs.telephone
    if (role === "professionnel") {
      if (d.getAll("prestations").length === 0) nouvelles.prestations = f.erreurs.prestations
      if (String(d.get("quartier") ?? "").trim().length < 2) nouvelles.quartier = f.erreurs.quartier
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nouvelles.email = f.erreurs.emailRequis
    if (motDePasse.length < 8) nouvelles.motDePasse = f.erreurs.motDePasseCourt
    if (!d.get("conditions")) nouvelles.conditions = f.erreurs.conditions
    setErreurs(nouvelles)
    setEnvoye(Object.keys(nouvelles).length === 0)
  }

  if (envoye) {
    return (
      <MessageEnvoye titre={f.formulaireValide}>
        {f.inscription.envoye}{" "}
        <button type="button" onClick={() => setEnvoye(false)} className="font-semibold text-accent-strong underline underline-offset-4">
          {f.revenir}
        </button>
      </MessageEnvoye>
    )
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-5">
      <AvisDemonstration>{f.inscription.avis}</AvisDemonstration>

      <fieldset>
        <legend className="text-[0.9375rem] font-semibold">{f.inscription.enTantQue}</legend>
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

      <Champ id="nom" label={role === "professionnel" ? f.inscription.nomPro : f.inscription.nom} erreur={erreurs.nom}>
        <Input id="nom" name="nom" autoComplete="name" aria-invalid={!!erreurs.nom} aria-describedby={erreurs.nom ? "nom-erreur" : undefined} />
      </Champ>
      <Champ id="telephone" label={f.inscription.telephone} aide={f.inscription.aideTelephone} erreur={erreurs.telephone}>
        <div className="flex items-stretch gap-2">
          <span className="flex items-center rounded-xl border border-input bg-muted px-3 text-base font-semibold" aria-hidden="true">
            +237
          </span>
          <Input id="telephone" name="telephone" type="tel" inputMode="tel" autoComplete="tel-national" aria-invalid={!!erreurs.telephone} aria-describedby={erreurs.telephone ? "telephone-erreur" : "telephone-aide"} />
        </div>
      </Champ>

      {role === "professionnel" && (
        <>
          <fieldset aria-describedby={erreurs.prestations ? "prestations-erreur" : "prestations-aide"}>
            <legend className="text-[0.9375rem] font-semibold">{f.inscription.prestations}</legend>
            <p id="prestations-aide" className="text-sm text-muted-foreground">
              {f.inscription.aidePrestations}
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
              {SERVICES.map((service) => {
                const Icone = ICONES_SERVICES[service]
                return (
                  <label
                    key={service}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border bg-card px-3 py-2 text-[0.9375rem] has-[:checked]:border-accent-strong has-[:checked]:bg-sky has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20"
                  >
                    <input type="checkbox" name="prestations" value={service} className="size-5 shrink-0 accent-accent-strong" />
                    <Icone aria-hidden="true" className="size-4 shrink-0" />
                    {t.services.noms[service]}
                  </label>
                )
              })}
            </div>
            {erreurs.prestations && (
              <p id="prestations-erreur" className="mt-1 text-[0.875rem] font-medium text-destructive">
                {erreurs.prestations}
              </p>
            )}
          </fieldset>

          <fieldset>
            <legend className="text-[0.9375rem] font-semibold">{f.inscription.deplacement}</legend>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {DEPLACEMENTS.map((d) => (
                <label
                  key={d}
                  className={cn(
                    "flex cursor-pointer flex-col rounded-xl border-2 bg-card p-3 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
                    deplacement === d ? "border-accent-strong" : "border-border hover:border-input"
                  )}
                >
                  <input type="radio" name="deplacement" value={d} checked={deplacement === d} onChange={() => setDeplacement(d)} className="sr-only" />
                  <span className="font-bold">{t.pros.deplacements[d]}</span>
                  <span className="text-sm text-muted-foreground">{f.inscription.deplacementsTextes[d]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Champ id="ville" label={f.inscription.ville}>
              <select id="ville" name="ville" defaultValue="douala" className="h-11 w-full rounded-xl border border-input bg-card px-3 text-base">
                <option value="douala">{f.inscription.villes.douala}</option>
                <option value="yaounde">{f.inscription.villes.yaounde}</option>
                <option value="autre">{f.inscription.villes.autre}</option>
              </select>
            </Champ>
            <Champ id="quartier" label={f.inscription.quartier} aide={f.inscription.aideQuartier} erreur={erreurs.quartier}>
              <Input id="quartier" name="quartier" autoComplete="address-level3" aria-invalid={!!erreurs.quartier} aria-describedby={erreurs.quartier ? "quartier-erreur" : "quartier-aide"} />
            </Champ>
          </div>
        </>
      )}

      <Champ id="email" label={f.email} erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} aria-describedby={erreurs.email ? "email-erreur" : undefined} />
      </Champ>
      <Champ id="motDePasse" label={f.motDePasse} aide={f.inscription.aideMotDePasse} erreur={erreurs.motDePasse}>
        <Input id="motDePasse" name="motDePasse" type="password" autoComplete="new-password" aria-invalid={!!erreurs.motDePasse} aria-describedby={erreurs.motDePasse ? "motDePasse-erreur" : "motDePasse-aide"} />
      </Champ>
      <div className="space-y-1">
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem]">
          <input type="checkbox" name="conditions" className="mt-1 size-5 shrink-0 accent-accent-strong" aria-invalid={!!erreurs.conditions} />
          <span>
            {f.inscription.accepte}{" "}
            <LienLocal href="/conditions" className="font-semibold text-accent-strong underline underline-offset-4">
              {f.inscription.conditions}
            </LienLocal>{" "}
            {f.inscription.etLa}{" "}
            <LienLocal href="/confidentialite" className="font-semibold text-accent-strong underline underline-offset-4">
              {f.inscription.confidentialite}
            </LienLocal>
            .
          </span>
        </label>
        {erreurs.conditions && <p className="text-[0.875rem] font-medium text-destructive">{erreurs.conditions}</p>}
      </div>
      <Button type="submit" size="lg" className="w-full">
        {f.inscription.bouton}
      </Button>
      <p className="text-center text-[0.9375rem] text-muted-foreground">
        {f.inscription.dejaInscrit}{" "}
        <LienLocal href="/connexion" className="font-semibold text-accent-strong underline underline-offset-4">
          {f.inscription.seConnecter}
        </LienLocal>
      </p>
    </form>
  )
}
