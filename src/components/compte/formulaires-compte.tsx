"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2Icon, LoaderCircleIcon } from "lucide-react"

import { changerMotDePasse, modifierInformations, type ResultatCompte } from "@/app/actions/compte"
import { Champ } from "@/components/formulaires/champ"
import { ChampMotDePasse, ReglesMotDePasse } from "@/components/formulaires/champ-mot-de-passe"
import { ChoixSegmente } from "@/components/formulaires/choix-segmente"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLangue } from "@/i18n/client"

function Retour({ etat, texteOk }: { etat: ResultatCompte | null; texteOk: string }) {
  const { t } = useLangue()
  if (!etat) return null
  if (etat.erreur)
    return (
      <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[0.875rem] font-medium text-destructive">
        {t.compte.erreurs[etat.erreur]}
      </p>
    )
  return (
    <p role="status" className="flex animate-in items-center gap-2 text-[0.875rem] font-semibold text-mint-strong duration-300 fade-in-0">
      <CheckCircle2Icon aria-hidden="true" className="size-4" />
      {texteOk}
    </p>
  )
}

type Infos = { prenom: string; nom: string; telephone: string | null; genre: string | null; ville: string | null }

export function FormulaireInformations({ infos }: { infos: Infos }) {
  const { t } = useLangue()
  const c = t.compte
  const fi = t.formulaires.inscription
  const router = useRouter()
  const [enCours, demarrer] = useTransition()
  const [etat, setEtat] = useState<ResultatCompte | null>(null)
  const [genre, setGenre] = useState<"homme" | "femme" | "aucun">(infos.genre === "homme" || infos.genre === "femme" ? infos.genre : "aucun")
  function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    demarrer(async () => {
      const r = await modifierInformations(d)
      setEtat(r)
      if (r.ok) router.refresh()
    })
  }
  return (
    <form onSubmit={soumettre} className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Champ id="c-nom" label={fi.nom}>
          <Input id="c-nom" name="nom" defaultValue={infos.nom} autoComplete="family-name" required maxLength={60} />
        </Champ>
        <Champ id="c-prenom" label={fi.prenom}>
          <Input id="c-prenom" name="prenom" defaultValue={infos.prenom} autoComplete="given-name" required maxLength={60} />
        </Champ>
      </div>
      <Champ id="c-telephone" label={fi.telephone} aide={fi.aideTelephone}>
        <Input id="c-telephone" name="telephone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={infos.telephone ?? ""} aria-describedby="c-telephone-aide" />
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
      <Champ id="c-ville" label={fi.ville}>
        <Input id="c-ville" name="ville" defaultValue={infos.ville ?? ""} autoComplete="address-level2" maxLength={60} />
      </Champ>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={enCours}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
          {enCours ? c.enCours : c.enregistrer}
        </Button>
        <Retour etat={etat} texteOk={c.enregistre} />
      </div>
    </form>
  )
}

export function FormulaireMotDePasse() {
  const { t } = useLangue()
  const c = t.compte
  const [enCours, demarrer] = useTransition()
  const [etat, setEtat] = useState<ResultatCompte | null>(null)
  const [actuel, setActuel] = useState("")
  const [nouveau, setNouveau] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [regles, setRegles] = useState(false)
  function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    d.set("actuel", actuel)
    d.set("nouveau", nouveau)
    d.set("confirmation", confirmation)
    setRegles(true)
    demarrer(async () => {
      const r = await changerMotDePasse(d)
      setEtat(r)
      if (r.ok) {
        setActuel("")
        setNouveau("")
        setConfirmation("")
        setRegles(false)
      }
    })
  }
  return (
    <form onSubmit={soumettre} className="space-y-5">
      <ChampMotDePasse id="c-actuel" name="actuel" label={c.motDePasseActuel} autoComplete="current-password" valeur={actuel} onChange={setActuel} />
      <div className="space-y-3">
        <ChampMotDePasse
          id="c-nouveau"
          name="nouveau"
          label={c.nouveauMotDePasse}
          autoComplete="new-password"
          valeur={nouveau}
          onChange={setNouveau}
          onBlur={() => nouveau && setRegles(true)}
          decritPar={regles ? "c-regles" : undefined}
        />
        {regles && <ReglesMotDePasse id="c-regles" motDePasse={nouveau} envoye={etat?.erreur === "regles"} />}
      </div>
      <ChampMotDePasse id="c-confirmation" name="confirmation" label={c.confirmation} autoComplete="new-password" valeur={confirmation} onChange={setConfirmation} />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
        <input type="checkbox" name="autresAppareils" className="size-5 shrink-0 accent-accent-strong" />
        {c.autresAppareils}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={enCours}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
          {c.changerMotDePasse}
        </Button>
        <Retour etat={etat} texteOk={c.motDePasseChange} />
      </div>
    </form>
  )
}
