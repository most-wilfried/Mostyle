import type { Metadata } from "next"
import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, DownloadIcon } from "lucide-react"

import { DossierEquipe } from "@/components/verification/dossier-equipe"
import { Chargement } from "@/components/espace/blocs"
import type { Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { estPiece, purgerPiecesExpirees } from "@/lib/verification"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).verification.admin.titreMeta, robots: { index: false } }
}

type Props = { params: Promise<{ id: string }> }

export default function AdminDossier({ params }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu params={params} />
    </Suspense>
  )
}

async function Contenu({ params }: Props) {
  const { id } = await params
  const langue = await getLangue()
  const t = await getDictionnaire()
  const v = t.verification
  const a = v.admin
  await exigerUtilisateur(langue, `/admin/verifications/${id}`, ["admin"])
  await purgerPiecesExpirees()
  const d = await prisma.dossierVerification.findUnique({
    where: { id },
    include: { professionnel: { include: { user: { select: { id: true, prenom: true, nom: true, email: true, telephone: true } } } }, messages: { orderBy: { creeLe: "asc" }, take: 300 } },
  })
  if (!d) notFound()
  // L'équipe a lu les messages du ou de la pro.
  await prisma.messageDossier.updateMany({ where: { dossierId: id, equipe: false, luLe: null }, data: { luLe: new Date() } })
  const p = d.professionnel
  const nom = p.nomSalon ?? `${p.user.prenom} ${p.user.nom}`
  const date = (x: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Douala" }).format(x)
  const pieces = d.pieces.filter(estPiece)

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <Link href={lien(langue, "/admin/verifications")} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent-strong hover:underline">
        <ArrowLeftIcon aria-hidden="true" className="size-4" />
        {a.retour}
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold break-words">{nom}</h1>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[0.8125rem] font-semibold">{v.statuts[d.statut as keyof typeof v.statuts]}</span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_22rem]">
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-bold">{a.piecesTitre}</h2>
          {d.typePiece && <p className="mt-0.5 text-[0.9375rem] text-muted-foreground">{v.types[d.typePiece as keyof typeof v.types]}</p>}
          {d.piecesSupprimees ? (
            <p className="mt-3 text-muted-foreground">{a.piecesEffacees}</p>
          ) : pieces.length === 0 ? (
            <p className="mt-3 text-muted-foreground">{a.aucunePiece}</p>
          ) : (
            <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {pieces.map((piece) => (
                <li key={piece}>
                  <p className="mb-1.5 text-[0.875rem] font-semibold">{v.pieces[piece]}</p>
                  <a href={`/dossiers/${d.id}/${piece}.jpg?v=${d.majLe.getTime()}`} target="_blank" rel="noopener" className="relative block aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
                    <Image src={`/dossiers/${d.id}/${piece}.jpg?v=${d.majLe.getTime()}`} alt={v.pieces[piece]} fill unoptimized sizes="(min-width: 1024px) 360px, 100vw" className="object-contain" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {d.supprimerPiecesLe && !d.piecesSupprimees && <p className="mt-3 text-[0.8125rem] text-muted-foreground">{a.effacementLe.replace("{date}", date(d.supprimerPiecesLe))}</p>}
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold">{a.profil}</h2>
            <dl className="mt-3 space-y-2 text-[0.9375rem]">
              <div>
                <dt className="text-muted-foreground">{a.personne}</dt>
                <dd className="font-semibold">{p.user.prenom} {p.user.nom}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{a.contact}</dt>
                <dd className="font-semibold break-all">{p.user.email}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{a.prestations}</dt>
                <dd className="font-semibold">{p.services.map((s) => t.services.noms[s as Service] ?? s).join(", ")}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{a.lieu}</dt>
                <dd className="font-semibold">{[p.quartier, p.ville].filter(Boolean).join(", ")}</dd>
              </div>
            </dl>
            <div className="mt-3 flex flex-wrap gap-x-4">
              <Link href={lien(langue, `/admin/utilisateurs/${p.user.id}`)} className="inline-flex min-h-11 items-center font-semibold text-accent-strong hover:underline">
                {a.voirCompte}
              </Link>
              <Link href={lien(langue, `/pro/${p.user.id}`)} className="inline-flex min-h-11 items-center font-semibold text-accent-strong hover:underline">
                {a.voirPage}
              </Link>
            </div>
          </section>
          {d.decideLe && (
            <section className="rounded-2xl border border-border bg-card p-5 text-[0.9375rem]">
              <h2 className="text-lg font-bold">{a.decision}</h2>
              <p className="mt-1 text-muted-foreground">{a.decidePar.replace("{nom}", d.decideurNom ?? "—").replace("{date}", date(d.decideLe))}</p>
              {d.attestationNumero && (
                <a href={`/attestations/${d.attestationNumero}.pdf`} target="_blank" rel="noopener" className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent-strong hover:underline">
                  <DownloadIcon aria-hidden="true" className="size-4" />
                  {a.attestationNumero.replace("{numero}", d.attestationNumero)}
                </a>
              )}
            </section>
          )}
        </aside>
      </div>

      <DossierEquipe
        dossierId={d.id}
        statut={d.statut}
        nomPro={nom}
        messages={d.messages.map((m) => ({ id: m.id, equipe: m.equipe, type: m.type, texte: m.texte, creeLe: m.creeLe.toISOString() }))}
      />
    </div>
  )
}
