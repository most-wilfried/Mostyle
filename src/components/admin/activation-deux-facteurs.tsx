"use client"

import { useState, useTransition, type FormEvent } from "react"
import { CheckIcon, CopyIcon, DownloadIcon, LoaderCircleIcon, ShieldCheckIcon } from "lucide-react"

import { confirmerDeuxFacteurs, nouveauxCodesSecours, preparerDeuxFacteurs } from "@/app/actions/securite-admin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLangue } from "@/i18n/client"
import { lien } from "@/i18n/config"

type Erreur = "acces" | "motDePasse" | "code" | "tropDeTentatives" | "deja"

function Alerte({ texte }: { texte: string | null }) {
  if (!texte) return null
  return (
    <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
      {texte}
    </p>
  )
}

/** Les 10 codes de secours, à noter : copie, fichier texte. */
function CodesSecours({ codes }: { codes: string[] }) {
  const { t } = useLangue()
  const s = t.securiteAdmin
  const [copie, setCopie] = useState(false)
  const texte = `${s.fichier}\n\n${codes.join("\n")}\n`
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">{s.codesTitre}</h2>
        <p className="mt-1 text-[0.9375rem] text-muted-foreground">{s.codesTexte}</p>
      </div>
      <ol className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-4 font-mono text-base tabular-nums">
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ol>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(texte).catch(() => {})
            setCopie(true)
          }}
        >
          {copie ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
          {copie ? s.copie : s.copier}
        </Button>
        <Button asChild variant="outline">
          <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(texte)}`} download="mostyle-codes-de-secours.txt">
            <DownloadIcon aria-hidden="true" />
            {s.telecharger}
          </a>
        </Button>
      </div>
    </div>
  )
}

/**
 * Sécurité du compte : un seul composant pour les deux états, pour que les codes de secours restent affichés
 * quand la page se recharge après l'activation (la session est remplacée à ce moment-là).
 */
export function SecuriteDeuxFacteurs({ active }: { active: boolean }) {
  const { t } = useLangue()
  const s = t.securiteAdmin
  const [codesAffiches, setCodesAffiches] = useState(false)
  if (active && !codesAffiches)
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShieldCheckIcon aria-hidden="true" className="size-5 shrink-0 text-mint-strong" />
            {s.active}
          </h2>
          <p className="mt-2 text-[0.9375rem] text-muted-foreground">
            {s.activeTexte} {s.session}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="mb-3 text-lg font-bold">{s.regenerer}</h2>
          <RegenererCodes />
        </div>
      </div>
    )
  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      {!codesAffiches && <h2 className="mb-4 text-lg font-bold">{s.obligatoire}</h2>}
      <ActivationDeuxFacteurs onCodes={() => setCodesAffiches(true)} />
    </div>
  )
}

/** Activation du code : mot de passe → QR code → premier code → codes de secours. */
function ActivationDeuxFacteurs({ onCodes }: { onCodes: () => void }) {
  const { langue, t } = useLangue()
  const s = t.securiteAdmin
  const [etape, setEtape] = useState<"depart" | "scan" | "codes">("depart")
  const [motDePasse, setMotDePasse] = useState("")
  const [code, setCode] = useState("")
  const [donnees, setDonnees] = useState<{ qr: string; secret: string; codes: string[] } | null>(null)
  const [erreur, setErreur] = useState<Erreur | null>(null)
  const [enCours, demarrer] = useTransition()

  const commencer = (e: FormEvent) => {
    e.preventDefault()
    setErreur(null)
    demarrer(async () => {
      const r = await preparerDeuxFacteurs(motDePasse)
      setMotDePasse("")
      if (r.erreur || !r.qr) return setErreur(r.erreur ?? "acces")
      setDonnees({ qr: r.qr, secret: r.secret ?? "", codes: r.codes ?? [] })
      setEtape("scan")
    })
  }
  const confirmer = (e: FormEvent) => {
    e.preventDefault()
    setErreur(null)
    demarrer(async () => {
      const r = await confirmerDeuxFacteurs(code)
      setCode("")
      if (r.erreur) return setErreur(r.erreur)
      onCodes()
      setEtape("codes")
    })
  }

  if (etape === "codes" && donnees)
    return (
      <div className="space-y-5">
        <p role="status" className="flex items-center gap-2 rounded-xl bg-mint px-4 py-3 font-semibold text-foreground">
          <ShieldCheckIcon aria-hidden="true" className="size-5 shrink-0" />
          {s.active}
        </p>
        <CodesSecours codes={donnees.codes} />
        <Button size="lg" className="h-auto min-h-12 w-full whitespace-normal py-2.5" onClick={() => window.location.assign(lien(langue, "/admin"))}>
          {s.continuer}
        </Button>
      </div>
    )

  if (etape === "scan" && donnees)
    return (
      <form onSubmit={confirmer} className="space-y-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="font-semibold">{s.scanner}</p>
          {/* Le QR code reste noir sur blanc, même en mode sombre : les appareils photo le lisent mieux. */}
          <div role="img" aria-label={s.qrAlt} className="size-56 rounded-xl border border-border bg-white p-2 [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: donnees.qr }} />
        </div>
        <div className="rounded-xl bg-muted p-4 text-[0.875rem] text-muted-foreground">
          <p>{s.cleManuelle}</p>
          <p className="mt-2 font-mono text-base break-all text-foreground select-all">{donnees.secret}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="code-activation">{s.code}</Label>
          <Input
            id="code-activation"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            className="text-center text-xl tracking-[0.3em]"
          />
        </div>
        <Alerte texte={erreur ? s.erreurs[erreur] : null} />
        <Button type="submit" size="lg" className="w-full" disabled={enCours || code.length !== 6}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
          {s.activer}
        </Button>
      </form>
    )

  return (
    <form onSubmit={commencer} className="space-y-5">
      <ol className="space-y-2 text-[0.9375rem]">
        {s.etapes.map((x, i) => (
          <li key={x} className="flex gap-3">
            <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sky text-[0.875rem] font-bold">
              {i + 1}
            </span>
            <span className="pt-0.5">{x}</span>
          </li>
        ))}
      </ol>
      <div className="space-y-2">
        <Label htmlFor="mdp-2fa">{s.motDePasse}</Label>
        <Input id="mdp-2fa" type="password" autoComplete="current-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
      </div>
      <Alerte texte={erreur ? s.erreurs[erreur] : null} />
      <Button type="submit" size="lg" className="w-full" disabled={enCours || !motDePasse}>
        {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
        {s.commencer}
      </Button>
    </form>
  )
}

/** Code déjà activé : nouveaux codes de secours (mot de passe demandé). */
function RegenererCodes() {
  const { t } = useLangue()
  const s = t.securiteAdmin
  const [motDePasse, setMotDePasse] = useState("")
  const [codes, setCodes] = useState<string[] | null>(null)
  const [erreur, setErreur] = useState<Erreur | null>(null)
  const [enCours, demarrer] = useTransition()
  if (codes) return <CodesSecours codes={codes} />
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setErreur(null)
        demarrer(async () => {
          const r = await nouveauxCodesSecours(motDePasse)
          setMotDePasse("")
          if (r.erreur || !r.codes) return setErreur(r.erreur ?? "acces")
          setCodes(r.codes)
        })
      }}
      className="space-y-3"
    >
      <p className="text-[0.9375rem] text-muted-foreground">{s.regenererTexte}</p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-2">
          <Label htmlFor="mdp-codes">{s.motDePasse}</Label>
          <Input id="mdp-codes" type="password" autoComplete="current-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
        </div>
        <Button type="submit" variant="outline" disabled={enCours || !motDePasse}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
          {s.generer}
        </Button>
      </div>
      <Alerte texte={erreur ? s.erreurs[erreur] : null} />
    </form>
  )
}
