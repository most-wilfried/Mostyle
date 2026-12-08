"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import { CheckIcon, HouseIcon, LoaderCircleIcon, ScissorsIcon, StoreIcon, UserIcon, UsersIcon } from "lucide-react"

import { sInscrire } from "@/app/actions/comptes"

import { ICONES_SERVICES } from "@/components/services/icone-service"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SERVICES, type Deplacement } from "@/data/services"
import { LienLocal, useLangue } from "@/i18n/client"
import { motDePasseValide } from "@/lib/mot-de-passe"
import { emailValide, normaliserTelephone, type Clientele } from "@/lib/validation"

import { AvisDemonstration, Champ } from "./champ"
import { ChampMotDePasse, ReglesMotDePasse } from "./champ-mot-de-passe"
import { ChoixSegmente } from "./choix-segmente"
import { ConnexionSociale } from "./connexion-sociale"

type Role = "client" | "professionnel"
type VilleChoisie = "douala" | "yaounde" | "autre"
type Erreurs = Partial<
  Record<"nom" | "prenom" | "telephone" | "email" | "motDePasse" | "confirmation" | "conditions" | "prestations" | "autreVille" | "quartier", string>
>

export function FormulaireInscription() {
  const params = useSearchParams()
  const { langue, t } = useLangue()
  const f = t.formulaires
  const fi = f.inscription

  const [role, setRole] = useState<Role>(params.get("role") === "professionnel" ? "professionnel" : "client")
  const [deplacement, setDeplacement] = useState<Deplacement>("salon")
  const [ville, setVille] = useState<VilleChoisie>("douala")
  const [motDePasse, setMotDePasse] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [reglesVisibles, setReglesVisibles] = useState(false)
  const [tentative, setTentative] = useState(false)
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const [genre, setGenre] = useState<"homme" | "femme" | "aucun">("aucun")
  const [clientele, setClientele] = useState<Clientele>("tous")
  const [enCours, demarrer] = useTransition()
  const [erreurServeur, setErreurServeur] = useState<string | null>(null)

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const texte = (cle: string) => String(d.get(cle) ?? "").trim()
    const nouvelles: Erreurs = {}
    if (texte("nom").length < 2) nouvelles.nom = f.erreurs.nom
    if (texte("prenom").length < 1) nouvelles.prenom = f.erreurs.prenom
    if (!normaliserTelephone(texte("telephone"))) nouvelles.telephone = f.erreurs.telephone
    if (!emailValide(texte("email"))) nouvelles.email = f.erreurs.emailRequis
    if (!motDePasseValide(motDePasse)) nouvelles.motDePasse = f.erreurs.motDePasseRegles
    if (!confirmation || confirmation !== motDePasse) nouvelles.confirmation = f.erreurs.confirmation
    if (role === "professionnel") {
      if (d.getAll("prestations").length === 0) nouvelles.prestations = f.erreurs.prestations
      if (ville === "autre" && texte("autreVille").length < 2) nouvelles.autreVille = f.erreurs.autreVille
      if (texte("quartier").length < 2) nouvelles.quartier = f.erreurs.quartier
    }
    if (!d.get("conditions")) nouvelles.conditions = f.erreurs.conditions
    setTentative(true)
    setReglesVisibles(true)
    setErreurs(nouvelles)
    setErreurServeur(null)
    if (Object.keys(nouvelles).length) return
    d.set("langue", langue)
    demarrer(async () => {
      const r = await sInscrire(d)
      if (r.erreur) setErreurServeur(r.erreur)
      else if (r.cible) window.location.assign(r.cible)
    })
  }

  return (
    <form noValidate onSubmit={envoyer} className="space-y-6">
      <AvisDemonstration>{fi.avis}</AvisDemonstration>

      <ChoixSegmente<Role>
        name="role"
        legende={fi.enTantQue}
        valeur={role}
        onChange={setRole}
        options={[
          { valeur: "client", label: fi.client, icone: UserIcon, description: fi.clientTexte },
          { valeur: "professionnel", label: fi.pro, icone: ScissorsIcon, description: fi.proTexte },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Champ id="nom" label={fi.nom} erreur={erreurs.nom}>
          <Input id="nom" name="nom" autoComplete="family-name" aria-invalid={!!erreurs.nom} aria-describedby={erreurs.nom ? "nom-erreur" : undefined} />
        </Champ>
        <Champ id="prenom" label={fi.prenom} erreur={erreurs.prenom}>
          <Input id="prenom" name="prenom" autoComplete="given-name" aria-invalid={!!erreurs.prenom} aria-describedby={erreurs.prenom ? "prenom-erreur" : undefined} />
        </Champ>
      </div>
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

      {role === "professionnel" && (
        <div className="animate-in duration-300 fade-in-0 slide-in-from-top-1">
          <Champ id="nomSalon" label={fi.nomSalon} aide={fi.aideNomSalon}>
            <Input id="nomSalon" name="nomSalon" autoComplete="organization" aria-describedby="nomSalon-aide" />
          </Champ>
        </div>
      )}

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
            aria-invalid={!!erreurs.telephone}
            aria-describedby={erreurs.telephone ? "telephone-erreur" : "telephone-aide"}
            className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
          />
        </div>
      </Champ>

      {role === "professionnel" && (
        <div className="animate-in space-y-6 duration-300 fade-in-0 slide-in-from-top-2">
          <fieldset aria-describedby={erreurs.prestations ? "prestations-erreur" : "prestations-aide"}>
            <legend className="text-[0.9375rem] font-semibold">{fi.prestations}</legend>
            <p id="prestations-aide" className="text-[0.8125rem] text-muted-foreground">
              {fi.aidePrestations}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SERVICES.map((service) => {
                const Icone = ICONES_SERVICES[service]
                return (
                  <label
                    key={service}
                    className="group inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[0.875rem] font-medium transition-colors duration-200 hover:border-input has-[:checked]:border-accent-strong has-[:checked]:bg-sky has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20"
                  >
                    <input type="checkbox" name="prestations" value={service} className="peer sr-only" />
                    <Icone aria-hidden="true" className="size-4 shrink-0 text-muted-foreground peer-checked:hidden" />
                    <CheckIcon aria-hidden="true" className="hidden size-4 shrink-0 animate-in text-accent-strong duration-200 zoom-in-50 peer-checked:block" />
                    {t.services.noms[service]}
                  </label>
                )
              })}
            </div>
            {erreurs.prestations && (
              <p id="prestations-erreur" className="mt-1.5 text-[0.875rem] font-medium text-destructive">
                {erreurs.prestations}
              </p>
            )}
          </fieldset>

          <ChoixSegmente<Deplacement>
            name="deplacement"
            legende={fi.deplacement}
            valeur={deplacement}
            onChange={setDeplacement}
            options={[
              { valeur: "salon", label: t.pros.deplacements.salon, icone: StoreIcon, description: fi.deplacementsTextes.salon },
              { valeur: "domicile", label: t.pros.deplacements.domicile, icone: HouseIcon, description: fi.deplacementsTextes.domicile },
              { valeur: "les-deux", label: t.pros.deplacements["les-deux"], icone: UsersIcon, description: fi.deplacementsTextes["les-deux"] },
            ]}
          />

          <ChoixSegmente<Clientele>
            name="clientele"
            legende={fi.clientele}
            valeur={clientele}
            onChange={setClientele}
            options={(["hommes", "femmes", "tous"] as const).map((c) => ({ valeur: c, label: fi.clienteles[c], description: fi.clienteleTexte[c] }))}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Champ id="ville" label={fi.ville}>
              <select
                id="ville"
                name="ville"
                value={ville}
                onChange={(e) => setVille(e.target.value as VilleChoisie)}
                className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
              >
                <option value="douala">{fi.villes.douala}</option>
                <option value="yaounde">{fi.villes.yaounde}</option>
                <option value="autre">{fi.villes.autre}</option>
              </select>
            </Champ>
            {ville === "autre" && (
              <div className="animate-in duration-300 fade-in-0 slide-in-from-top-1">
                <Champ id="autreVille" label={fi.autreVille} aide={fi.aideAutreVille} erreur={erreurs.autreVille}>
                  <Input
                    id="autreVille"
                    name="autreVille"
                    autoComplete="address-level2"
                    autoFocus
                    aria-invalid={!!erreurs.autreVille}
                    aria-describedby={erreurs.autreVille ? "autreVille-erreur" : "autreVille-aide"}
                  />
                </Champ>
              </div>
            )}
            <div className={ville === "autre" ? "sm:col-span-2" : undefined}>
              <Champ id="quartier" label={fi.quartier} aide={fi.aideQuartier} erreur={erreurs.quartier}>
                <Input id="quartier" name="quartier" autoComplete="address-level3" aria-invalid={!!erreurs.quartier} aria-describedby={erreurs.quartier ? "quartier-erreur" : "quartier-aide"} />
              </Champ>
            </div>
          </div>
        </div>
      )}

      <Champ id="email" label={f.email} erreur={erreurs.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!erreurs.email} aria-describedby={erreurs.email ? "email-erreur" : undefined} />
      </Champ>

      <div className="space-y-3">
        <ChampMotDePasse
          id="motDePasse"
          name="motDePasse"
          label={f.motDePasse}
          autoComplete="new-password"
          valeur={motDePasse}
          onChange={setMotDePasse}
          onBlur={() => motDePasse && setReglesVisibles(true)}
          erreur={erreurs.motDePasse}
          decritPar={reglesVisibles ? "regles-mot-de-passe" : undefined}
        />
        {reglesVisibles && <ReglesMotDePasse id="regles-mot-de-passe" motDePasse={motDePasse} envoye={tentative} />}
      </div>

      <ChampMotDePasse
        id="confirmation"
        name="confirmation"
        label={f.confirmation}
        autoComplete="new-password"
        valeur={confirmation}
        onChange={setConfirmation}
        erreur={erreurs.confirmation}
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
        <p role="alert" className="animate-in rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive duration-300 fade-in-0">
          {erreurServeur}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={enCours}>
        {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
        {enCours ? fi.enCours : fi.bouton}
      </Button>
      <ConnexionSociale />
      <p className="text-center text-[0.9375rem] text-muted-foreground">
        {fi.dejaInscrit}{" "}
        <LienLocal href="/connexion" className="font-semibold text-accent-strong underline underline-offset-4">
          {fi.seConnecter}
        </LienLocal>
      </p>
    </form>
  )
}
