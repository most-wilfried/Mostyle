import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { SearchIcon } from "lucide-react"

import { Bloc, Chargement } from "@/components/espace/blocs"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import type { Prisma } from "@/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { cn } from "@/lib/utils"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).tableauDeBord.menu.utilisateurs, robots: { index: false } }
}

const FILTRES = ["tous", "clients", "pros", "admins"] as const
type Filtre = (typeof FILTRES)[number]
type Props = { searchParams: Promise<{ q?: string; filtre?: string }> }

export default function AdminUtilisateurs({ searchParams }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu searchParams={searchParams} />
    </Suspense>
  )
}

async function Contenu({ searchParams }: Props) {
  const [langue, t, sp] = await Promise.all([getLangue(), getDictionnaire(), searchParams])
  await exigerUtilisateur(langue, "/admin/utilisateurs", ["admin"])
  const u = t.tableauDeBord.utilisateurs
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : ""
  const filtre: Filtre = (FILTRES as readonly string[]).includes(sp.filtre ?? "") ? (sp.filtre as Filtre) : "tous"
  const where: Prisma.UserWhereInput = {
    ...(q
      ? {
          OR: [
            { prenom: { contains: q, mode: "insensitive" } },
            { nom: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { telephone: { contains: q.replace(/\s/g, "") } },
          ],
        }
      : {}),
    ...(filtre === "clients" ? { professionnel: null, role: { not: "administrateur" } } : {}),
    ...(filtre === "pros" ? { professionnel: { isNot: null } } : {}),
    ...(filtre === "admins" ? { role: "administrateur" } : {}),
  }
  const comptes = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      prenom: true,
      nom: true,
      email: true,
      telephone: true,
      role: true,
      ville: true,
      createdAt: true,
      professionnel: { select: { statut: true } },
      _count: { select: { essais: true } },
    },
  })
  const date = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "medium" }).format(d)
  const adresse = (f: Filtre) => lien(langue, `/admin/utilisateurs?${new URLSearchParams({ ...(q ? { q } : {}), ...(f !== "tous" ? { filtre: f } : {}) })}`)
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">{u.titre}</h1>
      <form action={lien(langue, "/admin/utilisateurs")} className="flex flex-col gap-2 sm:flex-row">
        {filtre !== "tous" && <input type="hidden" name="filtre" value={filtre} />}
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
      <ul className="flex flex-wrap gap-2">
        {FILTRES.map((f) => (
          <li key={f}>
            <Link
              href={adresse(f)}
              aria-current={f === filtre ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-[0.9375rem] font-semibold",
                f === filtre ? "border-accent-strong bg-sky text-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {u.filtres[f]}
            </Link>
          </li>
        ))}
      </ul>
      <Bloc titre={`${u.titre} (${comptes.length})`}>
        {comptes.length ? (
          <ul className="divide-y divide-border">
            {comptes.map((c) => (
              <li key={c.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0">
                  <span className="block font-semibold">
                    {c.professionnel ? (
                      <Link href={lien(langue, `/pro/${c.id}`)} className="hover:underline">
                        {c.prenom} {c.nom}
                      </Link>
                    ) : (
                      `${c.prenom} ${c.nom}`
                    )}
                  </span>
                  <span className="block text-[0.875rem] break-all text-muted-foreground">
                    {c.email}
                    {c.telephone ? ` · ${c.telephone}` : ""}
                    {c.ville ? ` · ${c.ville}` : ""}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-2 text-[0.8125rem] text-muted-foreground">
                  <span className="rounded-full bg-muted px-2.5 py-0.5 font-semibold text-foreground">
                    {c.role === "administrateur" ? t.espace.roles.administrateur : c.professionnel ? t.formulaires.inscription.pro : t.formulaires.inscription.client}
                  </span>
                  {c.professionnel && <span className="rounded-full bg-muted px-2.5 py-0.5 font-semibold text-foreground">{t.espace.statut[c.professionnel.statut as keyof typeof t.espace.statut]}</span>}
                  <span>{u.essais.replace("{n}", String(c._count.essais))}</span>
                  <span>· {u.inscritLe.replace("{date}", date(c.createdAt))}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">{u.aucun}</p>
        )}
        {comptes.length === 100 && <p className="mt-3 text-[0.875rem] text-muted-foreground">{u.plus}</p>}
      </Bloc>
    </div>
  )
}
