"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { HeartIcon } from "lucide-react"

import { basculerJaime } from "@/app/actions/jaimes"
import { useLangue } from "@/i18n/client"
import { lien } from "@/i18n/config"
import { cn } from "@/lib/utils"

type Etat = { compteurs: Record<string, number>; miens: Set<string>; connecte: boolean }
type Contexte = Etat & { basculer: (slug: string) => void; trier: <T extends { slug: string }>(liste: T[]) => T[] }

const ContexteJaimes = createContext<Contexte | null>(null)

/*
 * « J'aime » des coiffures, chargés une fois par page (les pages restent statiques).
 * Les coiffures les plus aimées remontent en premier dans l'accueil et le catalogue.
 */
export function FournisseurJaimes({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<Etat>({ compteurs: {}, miens: new Set(), connecte: false })
  useEffect(() => {
    let annule = false
    fetch("/api/jaimes")
      .then((r) => r.json())
      .then((d: { compteurs: Record<string, number>; miens: string[]; connecte: boolean }) => {
        if (!annule) setEtat({ compteurs: d.compteurs, miens: new Set(d.miens), connecte: d.connecte })
      })
      .catch(() => {})
    return () => {
      annule = true
    }
  }, [])

  const basculer = useCallback(async (slug: string) => {
    // Mise à jour immédiate, corrigée par la réponse du serveur.
    setEtat((e) => {
      const miens = new Set(e.miens)
      const aime = miens.has(slug)
      if (aime) miens.delete(slug)
      else miens.add(slug)
      return { ...e, miens, compteurs: { ...e.compteurs, [slug]: Math.max(0, (e.compteurs[slug] ?? 0) + (aime ? -1 : 1)) } }
    })
    const r = await basculerJaime(slug)
    if (r.total !== undefined)
      setEtat((e) => {
        const miens = new Set(e.miens)
        if (r.jaime) miens.add(slug)
        else miens.delete(slug)
        return { ...e, miens, compteurs: { ...e.compteurs, [slug]: r.total! } }
      })
  }, [])

  const trier = useCallback(<T extends { slug: string },>(liste: T[]) => [...liste].sort((a, b) => (etat.compteurs[b.slug] ?? 0) - (etat.compteurs[a.slug] ?? 0)), [etat.compteurs])

  return <ContexteJaimes.Provider value={{ ...etat, basculer, trier }}>{children}</ContexteJaimes.Provider>
}

export function useJaimes() {
  return useContext(ContexteJaimes)
}

/* Bouton cœur : sans compte, il mène à la connexion puis revient sur la page. */
export function BoutonJaime({ slug, nom, className }: { slug: string; nom: string; className?: string }) {
  const j = useJaimes()
  const { langue, t } = useLangue()
  const router = useRouter()
  const chemin = usePathname()
  const [pulse, setPulse] = useState(false)
  if (!j) return null
  const aime = j.miens.has(slug)
  const total = j.compteurs[slug] ?? 0
  return (
    <button
      type="button"
      aria-pressed={aime}
      aria-label={`${aime ? t.jaimes.retirer : t.jaimes.aimer} : ${nom} (${total})`}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!j.connecte) return router.push(lien(langue, `/connexion?suite=${encodeURIComponent(chemin.replace(/^\/en(?=\/|$)/, "") || "/")}`))
        if (!aime) {
          setPulse(true)
          window.setTimeout(() => setPulse(false), 450)
        }
        j.basculer(slug)
      }}
      className={cn(
        "relative z-10 inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border bg-card/95 px-3 text-[0.875rem] font-semibold shadow-soft backdrop-blur transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none",
        aime ? "border-rose-strong/40 text-rose-strong" : "border-border text-foreground hover:border-input",
        className,
      )}
    >
      <HeartIcon aria-hidden="true" className={cn("size-4 transition-transform duration-300", aime && "fill-current", pulse && "scale-125")} />
      {total > 0 && <span>{total}</span>}
    </button>
  )
}
