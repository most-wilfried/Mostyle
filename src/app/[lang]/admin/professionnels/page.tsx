import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"

import { Bloc, Chargement } from "@/components/espace/blocs"
import { StatutPro } from "@/components/espace/statut-pro"
import type { Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).tableauDeBord.menu.pros, robots: { index: false } }
}

export default function AdminPros() {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu />
    </Suspense>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const e = t.espace
  await exigerUtilisateur(langue, "/admin/professionnels", ["admin"])
  const pros = await prisma.professionnel.findMany({
    orderBy: [{ statut: "asc" }, { creeLe: "desc" }],
    include: { user: { select: { prenom: true, nom: true, email: true } } },
    take: 200,
  })
  const aVerifier = pros.filter((p) => p.statut === "a_verifier")
  const LignePro = ({ p }: { p: (typeof pros)[number] }) => (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <Link href={lien(langue, `/pro/${p.userId}`)} className="font-semibold hover:underline">
          {p.nomSalon ?? `${p.user.prenom} ${p.user.nom}`}
        </Link>
        <p className="text-[0.875rem] break-words text-muted-foreground">
          {p.user.email} · {p.services.map((s) => t.services.noms[s as Service] ?? s).join(", ")} · {p.quartier}, {p.ville}
        </p>
        <span className="mt-1 inline-block rounded-full bg-muted px-2.5 py-0.5 text-[0.8125rem] font-semibold">{e.statut[p.statut as keyof typeof e.statut]}</span>
      </div>
      <StatutPro id={p.id} statut={p.statut} />
    </li>
  )
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">{t.tableauDeBord.menu.pros}</h1>
      <Bloc titre={`${e.aVerifier} (${aVerifier.length})`}>
        <p className="-mt-2 mb-2 text-[0.875rem] text-muted-foreground">{e.noteAdmin}</p>
        {aVerifier.length ? <ul className="divide-y divide-border">{aVerifier.map((p) => <LignePro key={p.id} p={p} />)}</ul> : <p className="text-muted-foreground">{e.aucunAVerifier}</p>}
      </Bloc>
      <Bloc titre={e.tousLesPros}>
        <ul className="divide-y divide-border">{pros.filter((p) => p.statut !== "a_verifier").map((p) => <LignePro key={p.id} p={p} />)}</ul>
      </Bloc>
    </div>
  )
}
