"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { FlagIcon, LoaderCircleIcon, StarIcon, Trash2Icon } from "lucide-react"

import { ajouterCommentaire, signalerCommentaire, supprimerMonCommentaire, type ResultatCommentaire } from "@/app/actions/commentaires"
import { Button } from "@/components/ui/button"
import { LienLocal, useLangue } from "@/i18n/client"
import { MOTIFS, type Motif } from "@/lib/motifs"
import { cn } from "@/lib/utils"

type Commentaire = { id: string; texte: string; note: number | null; creeLe: string; auteurId: string; auteur: string; signaleParMoi: boolean }

type Props = {
  cibleId: string
  commentaires: Commentaire[]
  moiId: string | null
  /** La personne connectée a-t-elle déjà échangé avec ce profil ? */
  peutCommenter: boolean
  /** Le titulaire du profil (lui seul peut signaler un commentaire). */
  estTitulaire: boolean
  titre?: string
  /** Page où revenir après la connexion. */
  cheminRetour: string
}

function Etoiles({ note, taille = "size-4" }: { note: number; taille?: string }) {
  const { t } = useLangue()
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={t.commentaires.etoiles.replace("{n}", String(note))}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} aria-hidden="true" className={cn(taille, i <= note ? "fill-current text-accent-strong" : "text-border")} />
      ))}
    </span>
  )
}

export function SectionCommentaires({ cibleId, commentaires, moiId, peutCommenter, estTitulaire, titre, cheminRetour }: Props) {
  const { langue, t } = useLangue()
  const c = t.commentaires
  const router = useRouter()
  const [enCours, demarrer] = useTransition()
  const [texte, setTexte] = useState("")
  const [note, setNote] = useState<number | null>(null)
  const [etat, setEtat] = useState<ResultatCommentaire | null>(null)
  const [signalement, setSignalement] = useState<string | null>(null)
  const [motif, setMotif] = useState<Motif>("insultant")
  const [signales, setSignales] = useState<Set<string>>(new Set(commentaires.filter((x) => x.signaleParMoi).map((x) => x.id)))
  const date = (iso: string) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "medium" }).format(new Date(iso))
  const notes = commentaires.filter((x) => x.note !== null).map((x) => x.note!)
  const moyenne = notes.length ? Math.round((notes.reduce((a, b) => a + b, 0) / notes.length) * 10) / 10 : null

  function publier(e: FormEvent) {
    e.preventDefault()
    demarrer(async () => {
      const r = await ajouterCommentaire(cibleId, texte, note)
      setEtat(r)
      if (r.ok) {
        setTexte("")
        setNote(null)
        router.refresh()
      }
    })
  }

  return (
    <section aria-labelledby={`titre-commentaires-${cibleId}`} className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`titre-commentaires-${cibleId}`} className="text-lg font-bold">
          {titre ?? c.titre} ({commentaires.length})
        </h2>
        {moyenne !== null && (
          <span className="flex items-center gap-2 text-[0.9375rem] font-semibold">
            <Etoiles note={Math.round(moyenne)} /> {moyenne.toLocaleString(langue === "fr" ? "fr-FR" : "en-GB")}
          </span>
        )}
      </div>

      {commentaires.length === 0 ? (
        <p className="mt-2 text-muted-foreground">{c.aucun}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {commentaires.map((x) => (
            <li key={x.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">
                  {x.auteur} <span className="text-[0.8125rem] font-normal text-muted-foreground">· {date(x.creeLe)}</span>
                </p>
                {x.note !== null && <Etoiles note={x.note} taille="size-3.5" />}
              </div>
              <p className="mt-1 text-[0.9375rem] break-words whitespace-pre-wrap">{x.texte}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {moiId === x.auteurId && (
                  <Button size="sm" variant="ghost" disabled={enCours} onClick={() => demarrer(async () => void (await supprimerMonCommentaire(x.id), router.refresh()))}>
                    <Trash2Icon aria-hidden="true" />
                    {c.supprimer}
                  </Button>
                )}
                {estTitulaire && !signales.has(x.id) && signalement !== x.id && (
                  <Button size="sm" variant="ghost" onClick={() => setSignalement(x.id)}>
                    <FlagIcon aria-hidden="true" />
                    {c.signaler}
                  </Button>
                )}
                {signales.has(x.id) && <p className="text-[0.8125rem] font-medium text-muted-foreground">{c.signale}</p>}
              </div>
              {signalement === x.id && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    demarrer(async () => {
                      const r = await signalerCommentaire(x.id, motif)
                      if (r.ok || r.erreur === "deja") setSignales((s) => new Set(s).add(x.id))
                      setSignalement(null)
                    })
                  }}
                  className="mt-2 animate-in space-y-2 rounded-xl border border-border bg-background p-3 duration-300 fade-in-0"
                >
                  <fieldset>
                    <legend className="text-[0.875rem] font-semibold">{c.choisirMotif}</legend>
                    <div className="mt-1.5 space-y-1">
                      {MOTIFS.map((m) => (
                        <label key={m} className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
                          <input type="radio" name={`motif-${x.id}`} checked={motif === m} onChange={() => setMotif(m)} className="size-5 accent-accent-strong" />
                          {c.motifs[m]}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={enCours}>
                      {c.envoyerSignalement}
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setSignalement(null)}>
                      {c.annuler}
                    </Button>
                  </div>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}

      {!estTitulaire && (
        <div className="mt-4 border-t border-border pt-4">
          {!moiId ? (
            <LienLocal href={`/connexion?suite=${encodeURIComponent(cheminRetour)}`} className="font-semibold text-accent-strong underline underline-offset-4">
              {c.connecter}
            </LienLocal>
          ) : peutCommenter ? (
            <form onSubmit={publier} className="space-y-3">
              <label htmlFor={`commentaire-${cibleId}`} className="text-[0.9375rem] font-semibold">
                {c.ecrire}
              </label>
              <textarea
                id={`commentaire-${cibleId}`}
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                maxLength={1000}
                rows={3}
                placeholder={c.placeholder}
                className="w-full rounded-lg border border-input bg-card px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
              />
              <fieldset>
                <legend className="text-[0.875rem] font-semibold">{c.note}</legend>
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={note !== null && i <= note}
                      aria-label={c.etoiles.replace("{n}", String(i))}
                      onClick={() => setNote(note === i ? null : i)}
                      className="flex size-11 items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none"
                    >
                      <StarIcon aria-hidden="true" className={cn("size-6 transition-colors", note !== null && i <= note ? "fill-current text-accent-strong" : "text-muted-foreground")} />
                    </button>
                  ))}
                  <span className="ml-1 text-[0.8125rem] text-muted-foreground">{note ? c.etoiles.replace("{n}", String(note)) : c.sansNote}</span>
                </div>
              </fieldset>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={enCours}>
                  {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
                  {enCours ? c.enCours : c.publier}
                </Button>
                {etat?.erreur && (
                  <p role="alert" className="text-[0.875rem] font-medium text-destructive">
                    {c.erreurs[etat.erreur]}
                  </p>
                )}
                {etat?.ok && (
                  <p role="status" className="text-[0.875rem] font-semibold text-mint-strong">
                    {c.publie}
                  </p>
                )}
              </div>
            </form>
          ) : (
            <p className="text-[0.875rem] text-muted-foreground">{c.regle}</p>
          )}
        </div>
      )}
    </section>
  )
}
