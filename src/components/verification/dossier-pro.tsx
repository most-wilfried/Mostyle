"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { BadgeCheckIcon, CameraIcon, CheckIcon, Clock3Icon, CircleAlertIcon, DownloadIcon, ExternalLinkIcon, LoaderCircleIcon, ShieldCheckIcon, Trash2Icon, XCircleIcon } from "lucide-react"

import { choisirTypePiece, ecrireEquipe, envoyerDossier, envoyerPiece, retirerPiece, type ErreurVerification } from "@/app/actions/verification"
import { Button } from "@/components/ui/button"
import { LienLocal, useLangue } from "@/i18n/client"
import { reduirePhoto } from "@/lib/image-navigateur"
import { cn } from "@/lib/utils"

import { FilDossier, type MessageDossierFil } from "./fil-dossier"

type Statut = "brouillon" | "envoye" | "a_completer" | "valide" | "refuse"
type TypePiece = "cni" | "passeport" | "recepisse" | "carte_sejour"
type Piece = "recto" | "verso" | "selfie" | "diplome"

type Props = {
  dossier: { id: string; statut: Statut; typePiece: string | null; pieces: string[]; version: number; motifRefus: string | null; attestationNumero: string | null }
  messages: MessageDossierFil[]
}

const TYPES: TypePiece[] = ["cni", "passeport", "recepisse", "carte_sejour"]
const ICONE_STATUT = { brouillon: Clock3Icon, envoye: Clock3Icon, a_completer: CircleAlertIcon, valide: BadgeCheckIcon, refuse: XCircleIcon }
const COULEUR_STATUT = { brouillon: "border-border bg-secondary", envoye: "border-sky bg-sky/50", a_completer: "border-rose bg-rose-soft", valide: "border-mint bg-mint/40", refuse: "border-border bg-muted" }

/* Dossier de vérification, côté pro : type de pièce, photos, accord, envoi, puis attestation et discussion. */
export function DossierPro({ dossier: d, messages }: Props) {
  const { t } = useLangue()
  const v = t.verification
  const [enCours, demarrer] = useTransition()
  const [erreur, setErreur] = useState<string | null>(null)
  const [accord, setAccord] = useState(false)
  const modifiable = d.statut === "brouillon" || d.statut === "a_completer"
  const type = (TYPES as string[]).includes(d.typePiece ?? "") ? (d.typePiece as TypePiece) : null
  const pieces: Piece[] = type === "passeport" ? ["recto", "selfie", "diplome"] : ["recto", "verso", "selfie", "diplome"]
  const requises: Piece[] = type === "passeport" ? ["recto", "selfie"] : ["recto", "verso", "selfie"]
  const manquantes = requises.filter((p) => !d.pieces.includes(p))
  const Icone = ICONE_STATUT[d.statut]

  const afficher = (e?: ErreurVerification) => setErreur(e ? v.erreurs[e] : null)
  const executer = (action: () => Promise<{ erreur?: ErreurVerification }>) =>
    demarrer(async () => {
      try {
        afficher((await action()).erreur)
      } catch {
        setErreur(v.erreurs.reseau)
      }
    })

  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-5 px-4 py-8 sm:px-6">
      <section className={cn("flex items-start gap-3 rounded-2xl border p-5", COULEUR_STATUT[d.statut])} aria-live="polite">
        <Icone aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
        <div>
          <p className="font-bold">{v.statuts[d.statut]}</p>
          <p className="text-[0.9375rem]">{v.statutsTextes[d.statut]}</p>
          {d.statut === "refuse" && d.motifRefus && <p className="mt-2 rounded-lg bg-card px-3 py-2 text-[0.9375rem] whitespace-pre-line">{d.motifRefus}</p>}
        </div>
      </section>

      {d.statut === "valide" && d.attestationNumero && (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShieldCheckIcon aria-hidden="true" className="size-5 text-mint-strong" />
            {v.attestation}
          </h2>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">{v.attestationTexte}</p>
          <p className="mt-2 font-mono text-[0.9375rem] font-semibold">{d.attestationNumero}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild>
              <a href={`/attestations/${d.attestationNumero}.pdf`} target="_blank" rel="noopener">
                <DownloadIcon aria-hidden="true" />
                {v.telecharger}
              </a>
            </Button>
            <Button asChild variant="outline">
              <LienLocal href={`/attestation/${d.attestationNumero}`}>
                <ExternalLinkIcon aria-hidden="true" />
                {v.verifierEnLigne}
              </LienLocal>
            </Button>
          </div>
        </section>
      )}

      {modifiable && (
        <section className="space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <fieldset>
            <legend className="text-lg font-bold">{v.etape1}</legend>
            <p className="mt-0.5 text-[0.875rem] text-muted-foreground">{v.typePiece}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {TYPES.map((tp) => (
                <label
                  key={tp}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[0.875rem] font-medium transition-colors hover:border-input has-[:checked]:border-accent-strong has-[:checked]:bg-sky has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20"
                >
                  <input type="radio" name="typePiece" value={tp} checked={type === tp} disabled={enCours} onChange={() => executer(() => choisirTypePiece(tp))} className="peer sr-only" />
                  <CheckIcon aria-hidden="true" className="hidden size-4 text-accent-strong peer-checked:block" />
                  {v.types[tp]}
                </label>
              ))}
            </div>
          </fieldset>

          {type && (
            <div className="animate-in duration-300 fade-in-0 motion-reduce:animate-none">
              <h2 className="text-lg font-bold">{v.etape2}</h2>
              <p className="mt-0.5 text-[0.875rem] text-muted-foreground">{v.etape2Aide}</p>
              <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {pieces.map((p) => (
                  <CartePiece key={p} dossierId={d.id} piece={p} presente={d.pieces.includes(p)} version={d.version} enCours={enCours} executer={executer} />
                ))}
              </ul>
            </div>
          )}

          {type && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const f = new FormData()
                if (accord) f.set("consentement", "oui")
                executer(() => envoyerDossier(f))
              }}
              className="space-y-3 border-t border-border pt-5"
            >
              <h2 className="text-lg font-bold">{v.etape3}</h2>
              <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem]">
                <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-accent-strong" />
                <span>{v.consentement}</span>
              </label>
              {manquantes.length > 0 && <p className="text-[0.875rem] text-muted-foreground">{v.manque.replace("{pieces}", manquantes.map((p) => v.pieces[p].toLowerCase()).join(", "))}</p>}
              <Button type="submit" size="lg" disabled={enCours || manquantes.length > 0 || !accord}>
                {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
                {d.statut === "a_completer" ? v.renvoyer : v.envoyer}
              </Button>
            </form>
          )}
          {erreur && (
            <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[0.875rem] font-medium text-destructive">
              {erreur}
            </p>
          )}
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-bold">{v.discussion}</h2>
        <p className="mt-0.5 mb-4 text-[0.875rem] text-muted-foreground">{v.discussionAide}</p>
        <FilDossier messages={messages} cote="pro" nomPro="" actions={[{ libelle: v.envoyerMessage, principale: true, envoyer: ecrireEquipe }]} />
      </section>
    </div>
  )
}

function CartePiece({
  dossierId,
  piece,
  presente,
  version,
  enCours,
  executer,
}: {
  dossierId: string
  piece: Piece
  presente: boolean
  version: number
  enCours: boolean
  executer: (a: () => Promise<{ erreur?: ErreurVerification }>) => void
}) {
  const { t } = useLangue()
  const v = t.verification
  const [envoi, setEnvoi] = useState(false)
  const id = `piece-${piece}`
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border p-4">
      <div>
        <p className="font-semibold">{v.pieces[piece]}</p>
        <p className="text-[0.8125rem] text-muted-foreground">{v.piecesAide[piece]}</p>
      </div>
      {presente && (
        <span className="relative block aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
          <Image src={`/dossiers/${dossierId}/${piece}.jpg?v=${version}`} alt={v.pieces[piece]} fill unoptimized sizes="(min-width: 640px) 360px, 100vw" className="object-contain" />
        </span>
      )}
      <div className="mt-auto flex flex-wrap gap-2">
        <label
          htmlFor={id}
          className={cn(
            "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-[0.9375rem] font-semibold transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
            presente ? "border-border bg-card hover:border-input" : "border-dashed border-input bg-card hover:border-accent-strong",
            (enCours || envoi) && "pointer-events-none opacity-60",
          )}
        >
          {envoi ? <LoaderCircleIcon aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" /> : <CameraIcon aria-hidden="true" className="size-5 text-muted-foreground" />}
          {envoi ? v.envoi : presente ? v.remplacer : v.ajouter}
          <input
            id={id}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture={piece === "selfie" ? "user" : "environment"}
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ""
              if (!f) return
              setEnvoi(true)
              const donnees = new FormData()
              donnees.set("photo", await reduirePhoto(f))
              executer(async () => {
                const r = await envoyerPiece(piece, donnees)
                setEnvoi(false)
                return r
              })
            }}
          />
        </label>
        {presente && (
          <Button type="button" variant="ghost" disabled={enCours} onClick={() => executer(() => retirerPiece(piece))}>
            <Trash2Icon aria-hidden="true" />
            {v.retirer}
          </Button>
        )}
      </div>
    </li>
  )
}
