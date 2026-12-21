"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { LoaderCircleIcon } from "lucide-react"

import { changerMotDePasseAvecCode, demanderCodeMotDePasse, type ErreurCode } from "@/app/actions/codes-email"
import { AntiRobot, type AntiRobotRef } from "@/components/formulaires/anti-robot"
import { Champ } from "@/components/formulaires/champ"
import { ChampCode } from "@/components/formulaires/champ-code"
import { ChampMotDePasse, ReglesMotDePasse } from "@/components/formulaires/champ-mot-de-passe"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LienLocal, useLangue } from "@/i18n/client"

/** Mot de passe oublié : l'adresse, puis le code reçu et le nouveau mot de passe. */
export function MotDePasseOublie() {
  const { langue, t } = useLangue()
  const m = t.codesEmail.motDePasse
  const [etape, setEtape] = useState<"email" | "code">("email")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [motDePasse, setMotDePasse] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [regles, setRegles] = useState(false)
  const [erreur, setErreur] = useState<ErreurCode | null>(null)
  const [enCours, demarrer] = useTransition()
  const robot = useRef<AntiRobotRef>(null)

  const message = (e: ErreurCode) =>
    e === "regles" ? t.formulaires.erreurs.motDePasseRegles : e === "confirmation" ? t.formulaires.erreurs.confirmation : t.codesEmail.erreurs[e]

  function demander(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault()
    setErreur(null)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErreur("email")
    demarrer(async () => {
      const d = new FormData()
      d.set("email", email)
      d.set("antiRobot", robot.current?.jeton() ?? "")
      const r = await demanderCodeMotDePasse(d)
      robot.current?.reinitialiser()
      if (r.erreur) return setErreur(r.erreur)
      setEtape("code")
      setCode("")
    })
  }

  function changer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErreur(null)
    setRegles(true)
    demarrer(async () => {
      const d = new FormData()
      d.set("email", email)
      d.set("code", code)
      d.set("motDePasse", motDePasse)
      d.set("confirmation", confirmation)
      d.set("langue", langue)
      const r = await changerMotDePasseAvecCode(d)
      if (r.erreur) {
        setErreur(r.erreur)
        if (r.erreur === "code") setCode("")
        return
      }
      if (r.cible) window.location.assign(r.cible)
    })
  }

  const alerte = erreur && (
    <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
      {message(erreur)}
    </p>
  )

  if (etape === "email") {
    return (
      <form noValidate onSubmit={demander} className="space-y-5">
        <p className="text-[0.9375rem] text-muted-foreground">{m.etapeEmail}</p>
        <Champ id="email-oubli" label={t.formulaires.email}>
          <Input id="email-oubli" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={erreur === "email"} />
        </Champ>
        <AntiRobot ref={robot} action="mot-de-passe" />
        {alerte}
        <Button type="submit" size="lg" className="w-full" disabled={enCours}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {m.envoyer}
        </Button>
        <p className="text-center">
          <LienLocal href="/connexion" className="inline-flex min-h-11 items-center font-semibold text-accent-strong underline underline-offset-4">
            {m.retourConnexion}
          </LienLocal>
        </p>
      </form>
    )
  }

  return (
    <form noValidate onSubmit={changer} className="space-y-5">
      <p id="oubli-consigne" className="text-[0.9375rem] text-muted-foreground">
        {m.etapeCode.replace("{email}", email.trim().toLowerCase())}
      </p>
      <div className="space-y-2">
        <p id="oubli-code" className="text-[0.9375rem] font-semibold">
          {t.codeVerification.titre}
        </p>
        <ChampCode id="code-oubli" valeur={code} onChange={setCode} erreur={erreur === "code"} desactive={enCours} libelleId="oubli-code" decritPar="oubli-consigne" />
      </div>
      <div className="space-y-3">
        <ChampMotDePasse
          id="nouveau-oubli"
          name="motDePasse"
          label={m.nouveau}
          autoComplete="new-password"
          valeur={motDePasse}
          onChange={setMotDePasse}
          onBlur={() => motDePasse && setRegles(true)}
          decritPar={regles ? "oubli-regles" : undefined}
        />
        {regles && <ReglesMotDePasse id="oubli-regles" motDePasse={motDePasse} envoye={erreur === "regles"} />}
      </div>
      <ChampMotDePasse id="confirmation-oubli" name="confirmation" label={m.confirmation} autoComplete="new-password" valeur={confirmation} onChange={setConfirmation} />
      {/* Pour « Renvoyer le code », qui refait une demande. */}
      <AntiRobot ref={robot} action="mot-de-passe" />
      {alerte}
      <Button type="submit" size="lg" className="w-full" disabled={enCours || code.length !== 6}>
        {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
        {m.changer}
      </Button>
      <div className="flex flex-col items-center gap-1">
        <Button type="button" variant="ghost" className="min-h-11 text-accent-strong" disabled={enCours} onClick={() => demander()}>
          {t.codeVerification.renvoyer}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 text-muted-foreground"
          onClick={() => {
            setEtape("email")
            setErreur(null)
          }}
        >
          {m.autreAdresse}
        </Button>
      </div>
    </form>
  )
}
