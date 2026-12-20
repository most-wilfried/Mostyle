import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ArrowDownRightIcon, ArrowRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react"

import { Colonnes, Courbe } from "@/components/admin/graphiques"
import { Bloc, Chargement } from "@/components/espace/blocs"
import { lien, type Langue } from "@/i18n/config"
import type { Dictionnaire } from "@/i18n/dictionnaires/fr"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { exigerUtilisateur } from "@/lib/session"
import { PERIODES, periodeValide, statistiques, type Periode } from "@/lib/statistiques"
import { cn } from "@/lib/utils"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).tableauDeBord.titre, robots: { index: false } }
}

type Props = { searchParams: Promise<{ periode?: string }> }

export default function TableauDeBord({ searchParams }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu searchParams={searchParams} />
    </Suspense>
  )
}

async function Contenu({ searchParams }: Props) {
  const [langue, t, sp] = await Promise.all([getLangue(), getDictionnaire(), searchParams])
  await exigerUtilisateur(langue, "/admin", ["admin"])
  const d = t.tableauDeBord
  const periode = periodeValide(sp.periode)
  const s = await statistiques(periode)
  const loc = langue === "fr" ? "fr-FR" : "en-GB"
  const nombre = (n: number) => new Intl.NumberFormat(loc).format(n)
  const dollars = (n: number) => (langue === "fr" ? `${new Intl.NumberFormat(loc, { maximumFractionDigits: 2 }).format(n)} $` : `$${new Intl.NumberFormat(loc, { maximumFractionDigits: 2 }).format(n)}`)
  const k = s.indicateurs
  const tuiles: { nom: string; valeurs: [number, number]; format?: (n: number) => string; neutre?: boolean }[] = [
    { nom: d.indicateurs.visites, valeurs: k.visites },
    { nom: d.indicateurs.visiteurs, valeurs: k.visiteurs },
    { nom: d.indicateurs.comptes, valeurs: k.comptes },
    { nom: d.indicateurs.pros, valeurs: k.pros },
    { nom: d.indicateurs.discussions, valeurs: k.discussions },
    { nom: d.indicateurs.rdv, valeurs: k.rdv },
    { nom: d.indicateurs.essais, valeurs: k.essais },
    { nom: d.indicateurs.depense, valeurs: k.depense, format: dollars, neutre: true },
  ]
  const pas = s.pas
  const g = d.graphiques
  const sr = d.series
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{d.titre}</h1>
        <p className="mt-1 text-muted-foreground">{d.intro}</p>
      </div>

      <ChoixPeriode langue={langue} t={t} periode={periode} />

      <ATraiter langue={langue} t={t} pros={s.aTraiter.pros} signalements={s.aTraiter.signalements} />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tuiles.map((x) => (
          <li key={x.nom} className="rounded-2xl border border-border bg-card p-4">
            <p className="text-[0.875rem] text-muted-foreground">{x.nom}</p>
            <p className="mt-1 text-[1.75rem] leading-tight font-bold">{(x.format ?? nombre)(x.valeurs[0])}</p>
            <Ecart actuel={x.valeurs[0]} avant={x.valeurs[1]} neutre={x.neutre} t={t} periode={periode} loc={loc} />
          </li>
        ))}
      </ul>

      <p className="text-[0.9375rem] text-muted-foreground">
        <span className="font-semibold text-foreground">{d.totaux} :</span> {nombre(s.totaux.comptes)} {d.totauxListe.comptes} · {nombre(s.totaux.prosActifs)} {d.totauxListe.prosActifs} ·{" "}
        {nombre(s.totaux.essais)} {d.totauxListe.essais} · {nombre(s.totaux.avis)} {d.totauxListe.avis}
        {k.noteMoyenne[0] != null && (
          <>
            {" "}
            · {d.indicateurs.noteMoyenne} {new Intl.NumberFormat(loc).format(k.noteMoyenne[0])}/5
          </>
        )}
      </p>

      <Bloc titre={g.visites}>
        <p className="-mt-2 mb-3 text-[0.875rem] text-muted-foreground">{pas === "month" ? g.visitesTexteMois : g.visitesTexte}</p>
        <Courbe
          titre={g.visites}
          pas={pas}
          points={s.visites}
          series={[
            { nom: sr.pagesVues, couleur: "serie-1" },
            { nom: sr.visiteurs, couleur: "serie-2" },
          ]}
        />
        <p className="mt-2 text-[0.8125rem] text-muted-foreground">{d.noteMesure}</p>
      </Bloc>

      <div className="grid gap-5 lg:grid-cols-2">
        <Bloc titre={g.affluence}>
          <p className="-mt-2 mb-3 text-[0.875rem] text-muted-foreground">{g.affluenceTexte}</p>
          <Colonnes titre={g.affluence} pas="hour" points={s.parHeure} series={[{ nom: sr.pagesVues, couleur: "serie-1" }]} />
        </Bloc>
        <Bloc titre={g.inscriptions}>
          <p className="-mt-2 mb-3 text-[0.875rem] text-muted-foreground">{g.inscriptionsTexte}</p>
          <Colonnes
            titre={g.inscriptions}
            pas={pas}
            points={s.inscriptions}
            series={[
              { nom: sr.clients, couleur: "serie-1" },
              { nom: sr.pros, couleur: "serie-2" },
            ]}
          />
        </Bloc>
        <Bloc titre={g.essais}>
          <p className="-mt-2 mb-3 text-[0.875rem] text-muted-foreground">{g.essaisTexte}</p>
          <Colonnes
            titre={g.essais}
            pas={pas}
            points={s.essais}
            series={[
              { nom: sr.coiffure, couleur: "serie-1" },
              { nom: sr.ongles, couleur: "serie-2" },
            ]}
          />
        </Bloc>
        <Bloc titre={g.depense}>
          <p className="-mt-2 mb-3 text-[0.875rem] text-muted-foreground">{g.depenseTexte}</p>
          <Colonnes titre={g.depense} pas={pas} format="dollars" points={s.depense} series={[{ nom: sr.depense, couleur: "serie-1" }]} />
        </Bloc>
        <Bloc titre={g.pages}>
          <ListeBarres lignes={s.pages.map((p) => ({ nom: p.cle === "/" ? d.accueil : p.cle, n: p.n }))} t={t} loc={loc} />
        </Bloc>
        <Bloc titre={g.sources}>
          <ListeBarres lignes={s.sources.map((p) => ({ nom: p.cle ?? g.direct, n: p.n }))} t={t} loc={loc} />
          <h3 className="mt-6 mb-3 font-bold">{g.appareils}</h3>
          <ListeBarres lignes={s.appareils.map((p) => ({ nom: d.appareils[p.cle as keyof typeof d.appareils] ?? p.cle, n: p.n }))} t={t} loc={loc} pourcentage />
        </Bloc>
      </div>
    </div>
  )
}

function ChoixPeriode({ langue, t, periode }: { langue: Langue; t: Dictionnaire; periode: Periode }) {
  const d = t.tableauDeBord
  return (
    <nav aria-label={d.periode}>
      <ul className="flex flex-wrap gap-2">
        {PERIODES.map((p) => (
          <li key={p}>
            <Link
              href={lien(langue, p === "30" ? "/admin" : `/admin?periode=${p}`)}
              aria-current={p === periode ? "page" : undefined}
              scroll={false}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors",
                p === periode ? "border-accent-strong bg-sky text-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {d.periodes[p]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function ATraiter({ langue, t, pros, signalements }: { langue: Langue; t: Dictionnaire; pros: number; signalements: number }) {
  const d = t.tableauDeBord
  const lignes = [
    pros > 0 && { texte: d.prosAVerifier.replace("{n}", String(pros)), href: "/admin/professionnels" },
    signalements > 0 && { texte: d.signalementsEnAttente.replace("{n}", String(signalements)), href: "/admin/avis" },
  ].filter(Boolean) as { texte: string; href: string }[]
  return (
    <section aria-labelledby="a-traiter" className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h2 id="a-traiter" className="font-bold">
        {d.aTraiter}
      </h2>
      {lignes.length ? (
        <ul className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {lignes.map((l) => (
            <li key={l.href}>
              <Link href={lien(langue, l.href)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-rose-soft px-3 font-semibold text-foreground hover:underline">
                {l.texte}
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-[0.9375rem] text-muted-foreground">{d.rienATraiter}</p>
      )}
    </section>
  )
}

function Ecart({ actuel, avant, neutre, t, periode, loc }: { actuel: number; avant: number; neutre?: boolean; t: Dictionnaire; periode: Periode; loc: string }) {
  const d = t.tableauDeBord
  const vers = d.versPeriodePrecedente.replace("{periode}", d.periodes[periode])
  if (actuel === avant)
    return (
      <p className="mt-1 flex items-center gap-1 text-[0.8125rem] text-muted-foreground">
        <MinusIcon aria-hidden="true" className="size-3.5 shrink-0" />
        {d.stable}
      </p>
    )
  const hausse = actuel > avant
  const texte = avant === 0 ? d.nouveau : `${hausse ? "+" : "−"}${new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(Math.abs(((actuel - avant) / avant) * 100))} %`
  const Icone = hausse ? ArrowUpRightIcon : ArrowDownRightIcon
  return (
    <p className="mt-1 text-[0.8125rem] text-muted-foreground">
      <span className={cn("inline-flex items-center gap-0.5 font-semibold", neutre ? "text-foreground" : hausse ? "text-mint-strong" : "text-rose-strong")}>
        <Icone aria-hidden="true" className="size-3.5 shrink-0" />
        {texte}
      </span>{" "}
      {vers}
    </p>
  )
}

/** Classement horizontal : nom, nombre, et une fine barre proportionnelle. */
function ListeBarres({ lignes, t, loc, pourcentage }: { lignes: { nom: string; n: number }[]; t: Dictionnaire; loc: string; pourcentage?: boolean }) {
  if (!lignes.length) return <p className="rounded-xl bg-muted px-4 py-6 text-center text-[0.9375rem] text-muted-foreground">{t.tableauDeBord.aucuneDonnee}</p>
  const max = Math.max(...lignes.map((l) => l.n))
  const total = lignes.reduce((a, l) => a + l.n, 0)
  return (
    <ul className="space-y-3">
      {lignes.map((l) => (
        <li key={l.nom}>
          <p className="flex items-baseline justify-between gap-3 text-[0.9375rem]">
            <span className="min-w-0 truncate">{l.nom}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {pourcentage ? `${new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format((l.n / total) * 100)} %` : new Intl.NumberFormat(loc).format(l.n)}
            </span>
          </p>
          <span aria-hidden="true" className="mt-1 block h-2 rounded-full bg-muted">
            <span className="block h-2 rounded-full bg-serie-1" style={{ width: `${Math.max((l.n / max) * 100, 2)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}
