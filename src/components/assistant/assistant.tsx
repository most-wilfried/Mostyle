"use client"

import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { ArrowRightIcon, SendIcon, Trash2Icon, XIcon } from "lucide-react"

import embleme from "@/assets/brand/logo-mark.png"
import { repondre, SUJETS, suggestionsPour, texteSujet } from "@/data/aide"
import { LienLocal, useLangue } from "@/i18n/client"
import { cheminSansLangue } from "@/i18n/config"
import { cn } from "@/lib/utils"

type Ligne = { de: "moi" | "assistant"; texte: string; lien?: string }

const CLE_CONVERSATION = "mostyle-assistant"
const CLE_VU = "mostyle-assistant-vu"

/*
 * Assistant d'aide, présent sur toutes les pages (client, professionnel, administrateur).
 * - La bulle saute de temps en temps et affiche une accroche pour attirer l'attention.
 * - Elle remonte sur les pages qui ont une zone de saisie en bas (conversation).
 * - Réponses tirées de la base src/data/aide.ts : aucune IA payante, rien n'est envoyé.
 * - Animations coupées si l'utilisateur a réduit les animations (globals.css).
 */
export function Assistant() {
  return (
    <Suspense fallback={<AssistantChemin chemin="/" />}>
      <AssistantAdresse />
    </Suspense>
  )
}

function AssistantAdresse() {
  return <AssistantChemin chemin={cheminSansLangue(usePathname())} />
}

function AssistantChemin({ chemin }: { chemin: string }) {
  const { langue, t } = useLangue()
  const a = t.assistant
  const [ouvert, setOuvert] = useState(false)
  const [saut, setSaut] = useState(false)
  const [accroche, setAccroche] = useState<string | null>(null)
  const [lignes, setLignes] = useState<Ligne[]>([])
  const [texte, setTexte] = useState("")
  const bouton = useRef<HTMLButtonElement>(null)
  const champ = useRef<HTMLInputElement>(null)
  const fin = useRef<HTMLDivElement>(null)
  // Sur une conversation, la zone de saisie est en bas : la bulle remonte au-dessus.
  const remonte = /^\/messages\/.+/.test(chemin)

  // Conversation gardée pendant la visite (dans l'onglet seulement).
  useEffect(() => {
    try {
      const brut = sessionStorage.getItem(CLE_CONVERSATION)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique du stockage du navigateur au montage
      if (brut) setLignes(JSON.parse(brut))
    } catch {}
  }, [])
  useEffect(() => {
    try {
      sessionStorage.setItem(CLE_CONVERSATION, JSON.stringify(lignes.slice(-40)))
    } catch {}
    fin.current?.scrollIntoView({ block: "end" })
  }, [lignes])

  // Attirer l'attention : un saut toutes les 25 s, une accroche de temps en temps (3 fois au plus).
  useEffect(() => {
    if (ouvert) return
    const dejaVu = localStorage.getItem(CLE_VU) === "1"
    let accroches = 0
    const sauter = () => {
      setSaut(true)
      window.setTimeout(() => setSaut(false), 1200)
    }
    const montrer = () => {
      if (accroches >= (dejaVu ? 1 : 3)) return
      setAccroche(a.accroches[accroches % a.accroches.length])
      accroches += 1
      sauter()
      window.setTimeout(() => setAccroche(null), 7000)
    }
    const premier = window.setTimeout(montrer, dejaVu ? 20000 : 6000)
    const sauts = window.setInterval(sauter, dejaVu ? 60000 : 25000)
    const accrochesRegulieres = window.setInterval(montrer, 50000)
    return () => {
      window.clearTimeout(premier)
      window.clearInterval(sauts)
      window.clearInterval(accrochesRegulieres)
    }
  }, [ouvert, a.accroches])

  const ouvrir = () => {
    setOuvert(true)
    setAccroche(null)
    localStorage.setItem(CLE_VU, "1")
    if (!lignes.length) setLignes([{ de: "assistant", texte: a.bienvenue }])
    window.setTimeout(() => champ.current?.focus(), 50)
  }
  const fermer = useCallback(() => {
    setOuvert(false)
    bouton.current?.focus()
  }, [])
  useEffect(() => {
    if (!ouvert) return
    const echap = (e: KeyboardEvent) => e.key === "Escape" && fermer()
    window.addEventListener("keydown", echap)
    return () => window.removeEventListener("keydown", echap)
  }, [ouvert, fermer])

  function demander(question: string) {
    const q = question.trim().slice(0, 300)
    if (!q) return
    const r = repondre(q)
    const reponse: Ligne =
      r.type === "sujet"
        ? { de: "assistant", texte: texteSujet(r.sujet, langue).reponse, lien: texteSujet(r.sujet, langue).lien }
        : r.type === "salutation"
          ? { de: "assistant", texte: a.bienvenue }
          : { de: "assistant", texte: a.pasCompris, lien: "/contact" }
    setLignes((l) => [...l, { de: "moi", texte: q }, reponse])
  }

  function envoyer(e: FormEvent) {
    e.preventDefault()
    demander(texte)
    setTexte("")
  }

  const suggestions = suggestionsPour(chemin)
    .map((id) => SUJETS.find((s) => s.id === id))
    .filter((s) => !!s)

  return (
    <div className={cn("fixed right-4 z-40 flex flex-col items-end gap-3 transition-[bottom] duration-300 sm:right-6", remonte ? "bottom-24" : "bottom-4 sm:bottom-6")}>
      {ouvert && (
        <section
          role="dialog"
          aria-labelledby="titre-assistant"
          className="flex max-h-[min(36rem,calc(100dvh-8rem))] w-[calc(100vw-2rem)] max-w-sm origin-bottom-right animate-in flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-lift duration-300 fade-in-0 zoom-in-95 slide-in-from-bottom-2"
        >
          <header className="flex items-center gap-3 border-b border-border bg-gradient-to-r from-sky to-rose-soft/70 px-4 py-3">
            <Image src={embleme} alt="" className="size-9 rounded-full bg-card object-contain p-1" />
            <div className="min-w-0 flex-1">
              <h2 id="titre-assistant" className="font-bold">
                {a.nom}
              </h2>
            </div>
            {lignes.length > 1 && (
              <button
                type="button"
                onClick={() => setLignes([{ de: "assistant", texte: a.bienvenue }])}
                aria-label={a.effacer}
                className="flex size-11 items-center justify-center rounded-full hover:bg-card/60"
              >
                <Trash2Icon aria-hidden="true" className="size-4" />
              </button>
            )}
            <button type="button" onClick={fermer} aria-label={a.fermer} className="flex size-11 items-center justify-center rounded-full hover:bg-card/60">
              <XIcon aria-hidden="true" className="size-5" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {lignes.map((l, i) => (
              <div key={i} className={cn("flex animate-in duration-300 fade-in-0 slide-in-from-bottom-1", l.de === "moi" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[0.9375rem]", l.de === "moi" ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted")}>
                  <p className="whitespace-pre-wrap">{l.texte}</p>
                  {l.lien && (
                    <LienLocal href={l.lien} onClick={fermer} className="mt-1.5 inline-flex min-h-11 items-center gap-1 font-semibold text-accent-strong hover:underline">
                      {l.lien === "/contact" && l.texte === a.pasCompris ? a.ecrireEquipe : a.voir}
                      <ArrowRightIcon aria-hidden="true" className="size-4" />
                    </LienLocal>
                  )}
                </div>
              </div>
            ))}
            <div>
              <p className="mb-2 text-[0.8125rem] font-semibold text-muted-foreground">{a.suggestions}</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => demander(texteSujet(s, langue).question)}
                    className="min-h-11 rounded-full border border-border px-3 py-1.5 text-left text-[0.8125rem] font-medium transition-colors hover:border-accent-strong hover:bg-sky"
                  >
                    {texteSujet(s, langue).question}
                  </button>
                ))}
              </div>
            </div>
            <div ref={fin} />
          </div>

          <form onSubmit={envoyer} className="flex items-center gap-2 border-t border-border p-3">
            <label htmlFor="question-assistant" className="sr-only">
              {a.placeholder}
            </label>
            <input
              ref={champ}
              id="question-assistant"
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              maxLength={300}
              autoComplete="off"
              placeholder={a.placeholder}
              className="h-11 min-w-0 flex-1 rounded-full border border-input bg-background px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
            />
            <button type="submit" aria-label={a.envoyer} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform active:scale-95">
              <SendIcon aria-hidden="true" className="size-4" />
            </button>
          </form>
          <p className="px-4 pb-3 text-[0.8125rem] text-muted-foreground">{a.note}</p>
        </section>
      )}

      {!ouvert && accroche && (
        <div role="status" className="relative max-w-56 animate-in rounded-2xl rounded-br-md border border-border bg-card py-2.5 pr-9 pl-3.5 text-[0.875rem] font-medium shadow-lift duration-300 fade-in-0 slide-in-from-bottom-2">
          <button type="button" onClick={ouvrir} className="text-left">
            {accroche}
          </button>
          <button type="button" onClick={() => setAccroche(null)} aria-label={a.masquerAccroche} className="absolute top-0.5 right-0.5 flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
            <XIcon aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      )}

      <button
        ref={bouton}
        type="button"
        onClick={ouvert ? fermer : ouvrir}
        aria-expanded={ouvert}
        aria-label={ouvert ? a.fermer : a.ouvrir}
        className={cn(
          "relative flex size-14 items-center justify-center rounded-full border border-border bg-card shadow-lift transition-transform duration-200 hover:scale-105 focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none active:scale-95",
          saut && !ouvert && "assistant-saut",
        )}
      >
        {saut && !ouvert && <span aria-hidden="true" className="assistant-halo absolute inset-0 rounded-full bg-primary" />}
        {ouvert ? <XIcon aria-hidden="true" className="relative size-6" /> : <Image src={embleme} alt="" priority className="relative size-9 object-contain" />}
        {!ouvert && <span aria-hidden="true" className="absolute top-0.5 right-0.5 size-3 rounded-full border-2 border-card bg-mint-strong" />}
      </button>
    </div>
  )
}
