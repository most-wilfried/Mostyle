import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ChevronRightIcon, PlusIcon, SearchIcon } from "lucide-react"

import { Bloc, Chargement } from "@/components/espace/blocs"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import type { Prisma } from "@/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).comptesAdmin.titre, robots: { index: false } }
}

type Props = { searchParams: Promise<{ q?: string }> }

export default function AdminComptes({ searchParams }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu searchParams={searchParams} />
    </Suspense>
  )
}

const CHAMPS = {
  id: true,
  prenom: true,
  nom: true,
  email: true,
  telephone: true,
  ville: true,
  createdAt: true,
  twoFactorEnabled: true,
  professionnel: { select: { statut: true, nomSalon: true } },
} satisfies Prisma.UserSelect

async function Contenu({ searchParams }: Props) {
  const [langue, t, sp] = await Promise.all([getLangue(), getDictionnaire(), searchParams])
  const moi = await exigerUtilisateur(langue, "/admin/utilisateurs", ["admin"])
  const c = t.comptesAdmin
  const u = t.tableauDeBord.utilisateurs
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : ""
  const recherche: Prisma.UserWhereInput = q
    ? {
        OR: [
          { prenom: { contains: q, mode: "insensitive" } },
          { nom: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { telephone: { contains: q.replace(/\s/g, "") } },
          { professionnel: { nomSalon: { contains: q, mode: "insensitive" } } },
        ],
      }
    : {}
  const liste = (where: Prisma.UserWhereInput) => prisma.user.findMany({ where: { AND: [recherche, where] }, orderBy: { createdAt: "desc" }, take: 100, select: CHAMPS })
  const [admins, pros, clients] = await Promise.all([
    liste({ role: "administrateur" }),
    liste({ role: { not: "administrateur" }, professionnel: { isNot: null } }),
    liste({ role: { not: "administrateur" }, professionnel: null }),
  ])
  const date = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "medium" }).format(d)
  const sections = [
    { cle: "admins", titre: c.sections.admins, comptes: admins },
    { cle: "pros", titre: c.sections.pros, comptes: pros },
    { cle: "clients", titre: c.sections.clients, comptes: clients },
  ] as const
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{c.titre}</h1>
          <p className="mt-1 text-muted-foreground">{c.intro}</p>
        </div>
        <Button asChild size="lg">
          <Link href={lien(langue, "/admin/utilisateurs/nouveau")}>
            <PlusIcon aria-hidden="true" />
            {c.ajouter}
          </Link>
        </Button>
      </div>
      <form action={lien(langue, "/admin/utilisateurs")} className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="recherche-comptes">
          {u.recherche}
        </label>
        <input
          id="recherche-comptes"
          name="q"
          defaultValue={q}
          type="search"
          placeholder={u.recherche}
          className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-card px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button type="submit" className="h-11">
          <SearchIcon aria-hidden="true" />
          {u.rechercher}
        </Button>
      </form>
      {q && !admins.length && !pros.length && !clients.length && <p className="text-muted-foreground">{c.rechercheVide}</p>}
      {sections.map((s) => (
        <Bloc key={s.cle} titre={`${s.titre} (${s.comptes.length})`}>
          {s.comptes.length ? (
            <ul className="divide-y divide-border">
              {s.comptes.map((x) => (
                <li key={x.id}>
                  <Link
                    href={lien(langue, `/admin/utilisateurs/${x.id}`)}
                    aria-label={c.voirFiche.replace("{nom}", `${x.prenom} ${x.nom}`)}
                    className="-mx-2 flex min-h-16 items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-muted"
                  >
                    <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sky font-bold">
                      {x.prenom.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        {x.professionnel?.nomSalon ?? `${x.prenom} ${x.nom}`}
                        {x.id === moi.id && <span className="font-normal text-muted-foreground"> ({c.vous})</span>}
                      </span>
                      <span className="block text-[0.875rem] break-all text-muted-foreground">
                        {x.email}
                        {x.telephone ? ` · ${x.telephone}` : ""}
                      </span>
                    </span>
                    <span className="hidden shrink-0 flex-col items-end gap-1 text-[0.8125rem] text-muted-foreground sm:flex">
                      {x.professionnel && (
                        <span className="rounded-full bg-muted px-2.5 py-0.5 font-semibold text-foreground">{t.espace.statut[x.professionnel.statut as keyof typeof t.espace.statut]}</span>
                      )}
                      {s.cle === "admins" && (
                        <span className={x.twoFactorEnabled ? "rounded-full bg-mint px-2.5 py-0.5 font-semibold text-foreground" : "rounded-full bg-rose-soft px-2.5 py-0.5 font-semibold text-foreground"}>
                          {c.fiche.deuxFacteurs} : {x.twoFactorEnabled ? c.fiche.deuxFacteursOui : c.fiche.deuxFacteursNon}
                        </span>
                      )}
                      <span>{u.inscritLe.replace("{date}", date(x.createdAt))}</span>
                    </span>
                    <ChevronRightIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">{c.aucun}</p>
          )}
          {s.comptes.length === 100 && <p className="mt-3 text-[0.875rem] text-muted-foreground">{u.plus}</p>}
        </Bloc>
      ))}
    </div>
  )
}
