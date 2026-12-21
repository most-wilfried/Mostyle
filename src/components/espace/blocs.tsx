import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRightIcon, CalendarIcon, MessageCircleIcon } from "lucide-react"

import type { Service } from "@/data/services"
import type { Langue } from "@/i18n/config"
import { lien } from "@/i18n/config"
import type { Dictionnaire } from "@/i18n/dictionnaires/fr"
import { accorderVous, cn } from "@/lib/utils"

/* Briques communes aux espaces client, professionnel et administrateur. */

export function Chargement() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-10 sm:px-6" aria-hidden="true">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-muted" />
      <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      <div className="h-40 animate-pulse rounded-2xl bg-muted" />
    </div>
  )
}

export function Bloc({ titre, action, children, className, id }: { titre: string; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-24 rounded-2xl border border-border bg-card p-5 sm:p-6", className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{titre}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function LienFleche({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-accent-strong hover:underline">
      {children}
      <ArrowRightIcon aria-hidden="true" className="size-4" />
    </Link>
  )
}

type Conv = { id: string; nomAutre: string; dernier: { texte: string; type: string; creeLe: Date } | null; nonLus: number }

export function ListeConversations({ convs, langue, t, moiId }: { convs: (Conv & { dernier: (Conv["dernier"] & { auteurId: string }) | null })[]; langue: Langue; t: Dictionnaire; moiId: string }) {
  if (!convs.length) return <p className="text-muted-foreground">{t.espace.aucunMessage}</p>
  const heure = (d: Date) =>
    new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d)
  const apercu = (c: Conv & { dernier: (Conv["dernier"] & { auteurId: string }) | null }) => {
    if (!c.dernier) return ""
    const qui = c.dernier.auteurId === moiId ? `${t.messagerie.vous} : ` : ""
    const parMoi = c.dernier.auteurId === moiId
    const evenement = (phrase: string) => (parMoi ? `${t.messagerie.vous} ${accorderVous(phrase, t.messagerie.accordVous)}` : `${c.nomAutre} ${phrase}`)
    if (c.dernier.type === "texte") return qui + c.dernier.texte
    if (c.dernier.type === "image") return `${qui}📷 ${t.messagerieImages.photo}`
    if (c.dernier.type === "demande") return `${c.dernier.auteurId === moiId ? t.messagerie.vous : c.nomAutre} · ${t.demande.carteTitre}`
    if (c.dernier.type === "demande_etat") {
      const etat = c.dernier.texte.split(":")[0] as keyof typeof t.demande.evenements
      return evenement(t.demande.evenements[etat] ?? "")
    }
    if (c.dernier.type === "realisation") return evenement(t.messagerie.realisationDemandee)
    return evenement(t.messagerie.evenements[c.dernier.texte as keyof typeof t.messagerie.evenements] ?? "")
  }
  return (
    <ul className="divide-y divide-border">
      {convs.map((c) => (
        <li key={c.id}>
          <Link href={lien(langue, `/messages/${c.id}`)} className="flex min-h-16 items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-muted">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sky font-bold">{c.nomAutre.slice(0, 1)}</span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className={cn("truncate", c.nonLus ? "font-bold" : "font-semibold")}>{c.nomAutre}</span>
                {c.dernier && <span className="shrink-0 text-[0.8125rem] text-muted-foreground">{heure(c.dernier.creeLe)}</span>}
              </span>
              <span className={cn("block truncate text-[0.875rem]", c.nonLus ? "font-semibold text-foreground" : "text-muted-foreground")}>{apercu(c)}</span>
            </span>
            {c.nonLus > 0 && (
              <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-accent-strong px-1.5 text-[0.8125rem] font-bold text-background">
                {c.nonLus}
                <span className="sr-only"> {c.nonLus > 1 ? t.espace.nonLus : t.espace.nonLu}</span>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}

type Rdv = {
  id: string
  conversationId: string
  prestation: string
  debut: Date
  statut: string
  lieu: string
  client: { prenom: string; nom: string }
  professionnel: { prenom: string; nom: string; professionnel: { nomSalon: string | null } | null }
}

export function ListeRendezVous({ rdvs, langue, t, cote }: { rdvs: Rdv[]; langue: Langue; t: Dictionnaire; cote: "client" | "pro" }) {
  if (!rdvs.length) return <p className="text-muted-foreground">{t.espace.aucunRdv}</p>
  const quand = (d: Date) =>
    new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(d)
  return (
    <ul className="space-y-2">
      {rdvs.map((r) => {
        const avec = cote === "client" ? (r.professionnel.professionnel?.nomSalon ?? `${r.professionnel.prenom} ${r.professionnel.nom}`) : `${r.client.prenom} ${r.client.nom}`
        return (
          <li key={r.id}>
            <Link href={lien(langue, `/messages/${r.conversationId}`)} className="flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-muted">
              <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", r.statut === "confirme" ? "bg-mint" : "bg-sky")}>
                <CalendarIcon aria-hidden="true" className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold first-letter:uppercase">{quand(r.debut)}</span>
                <span className="block truncate text-[0.875rem] text-muted-foreground">
                  {t.services.noms[r.prestation as Service] ?? r.prestation} · {t.espace.avec} {avec} · {t.messagerie.lieux[r.lieu as "salon" | "domicile"]}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[0.8125rem] font-semibold">
                {t.messagerie.statuts[r.statut as keyof typeof t.messagerie.statuts]}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function IconeMessages() {
  return <MessageCircleIcon aria-hidden="true" className="size-4" />
}
