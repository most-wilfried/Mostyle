"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { CheckIcon, LoaderCircleIcon, PencilIcon } from "lucide-react"

import { confirmerChangementEmail, demanderChangementEmail, reglerAlertesTelephone, reglerEmailsNotifications, type ErreurCode } from "@/app/actions/codes-email"
import { Champ } from "@/components/formulaires/champ"
import { ChampCode } from "@/components/formulaires/champ-code"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLangue } from "@/i18n/client"

/** Changer d'adresse e-mail : code envoyé à la nouvelle adresse. */
export function ChangementEmail() {
  const { t } = useLangue()
  const c = t.codesEmail.changementEmail
  const router = useRouter()
  const [ouvert, setOuvert] = useState(false)
  const [etape, setEtape] = useState<"email" | "code">("email")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [erreur, setErreur] = useState<ErreurCode | null>(null)
  const [reussi, setReussi] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()
  const message = (e: ErreurCode) => (t.codesEmail.erreurs as Record<string, string>)[e] ?? t.codesEmail.erreurs.serveur

  function demander(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault()
    setErreur(null)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErreur("email")
    demarrer(async () => {
      const d = new FormData()
      d.set("email", email)
      const r = await demanderChangementEmail(d)
      if (r.erreur) return setErreur(r.erreur)
      setEtape("code")
      setCode("")
    })
  }

  function confirmer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErreur(null)
    demarrer(async () => {
      const d = new FormData()
      d.set("email", email)
      d.set("code", code)
      const r = await confirmerChangementEmail(d)
      if (r.erreur) {
        setErreur(r.erreur)
        setCode("")
        return
      }
      setReussi(c.reussi.replace("{email}", email.trim().toLowerCase()))
      setOuvert(false)
      setEtape("email")
      setEmail("")
      router.refresh()
    })
  }

  const alerte = erreur && (
    <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
      {message(erreur)}
    </p>
  )

  if (!ouvert) {
    return (
      <div className="mt-2 space-y-2">
        {reussi && (
          <p role="status" className="flex items-start gap-1.5 text-[0.875rem] font-medium text-mint-strong">
            <CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {reussi}
          </p>
        )}
        <Button type="button" variant="outline" size="sm" className="min-h-11" onClick={() => setOuvert(true)}>
          <PencilIcon aria-hidden="true" />
          {c.titre}
        </Button>
      </div>
    )
  }

  return etape === "email" ? (
    <form noValidate onSubmit={demander} className="mt-3 space-y-3">
      <p className="text-[0.875rem] text-muted-foreground">{c.texte}</p>
      <Champ id="nouvel-email" label={c.nouvelle}>
        <Input id="nouvel-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={erreur === "email"} />
      </Champ>
      {alerte}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={enCours}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {c.envoyer}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOuvert(false)}>
          {c.annuler}
        </Button>
      </div>
    </form>
  ) : (
    <form noValidate onSubmit={confirmer} className="mt-3 space-y-3">
      <p id="changement-consigne" className="text-[0.875rem] text-muted-foreground">
        {c.etapeCode.replace("{email}", email.trim().toLowerCase())}
      </p>
      <p id="changement-code" className="sr-only">
        {t.codeVerification.titre}
      </p>
      <ChampCode id="code-changement" valeur={code} onChange={setCode} erreur={erreur === "code"} desactive={enCours} libelleId="changement-code" decritPar="changement-consigne" />
      {alerte}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={enCours || code.length !== 6}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {c.confirmer}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setEtape("email")}>
          {c.annuler}
        </Button>
      </div>
    </form>
  )
}

/** Recevoir ou non les notifications par e-mail. */
export function ReglageEmails({ actif }: { actif: boolean }) {
  const { t } = useLangue()
  const r = t.codesEmail.reglages
  return (
    <div className="space-y-2">
      <p className="text-[0.875rem] text-muted-foreground">{r.texte}</p>
      <CaseReglage actif={actif} libelle={r.notifications} aide={r.notificationsAide} enregistrer={reglerEmailsNotifications} />
    </div>
  )
}

/**
 * Accord pour les alertes par SMS ou WhatsApp depuis le numéro de Mostyle.
 * Affiché seulement quand ce canal est allumé (MOSTYLE_CANAL_TELEPHONE) ; refusé par défaut.
 */
export function ReglageAlertesTelephone({ actif, canal }: { actif: boolean; canal: "sms" | "whatsapp" }) {
  const { t } = useLangue()
  const r = t.codesEmail.reglages
  return <CaseReglage actif={actif} libelle={r.alertes[canal]} aide={r.alertesAide} enregistrer={reglerAlertesTelephone} />
}

/* Case à cocher enregistrée tout de suite, avec « Réglage enregistré ». */
function CaseReglage({ actif, libelle, aide, enregistrer }: { actif: boolean; libelle: string; aide: string; enregistrer: (v: boolean) => Promise<{ ok?: boolean }> }) {
  const { t } = useLangue()
  const [valeur, setValeur] = useState(actif)
  const [enregistre, setEnregistre] = useState(false)
  const [enCours, demarrer] = useTransition()
  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem]">
        <input
          type="checkbox"
          checked={valeur}
          disabled={enCours}
          onChange={(e) => {
            const v = e.target.checked
            setValeur(v)
            setEnregistre(false)
            demarrer(async () => {
              const res = await enregistrer(v)
              if (res.ok) setEnregistre(true)
              else setValeur(!v)
            })
          }}
          className="mt-0.5 size-5 shrink-0 accent-accent-strong"
        />
        <span>
          <span className="font-semibold">{libelle}</span>
          <span className="mt-0.5 block text-[0.875rem] text-muted-foreground">{aide}</span>
        </span>
      </label>
      <p role="status" className="min-h-5 text-[0.875rem] font-medium text-mint-strong">
        {enregistre && t.codesEmail.reglages.enregistre}
      </p>
    </div>
  )
}
