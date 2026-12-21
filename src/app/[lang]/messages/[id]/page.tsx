import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { Chargement } from "@/components/espace/blocs"
import { FilConversation, type MessageFil } from "@/components/messagerie/fil-conversation"
import { estService, recoitAuSalon, seDeplace, type Deplacement } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { conversationDetail } from "@/lib/messagerie"
import { versFil } from "@/lib/demandes"
import { absencesAVenir } from "@/lib/disponibilites"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).messagerie.titre, robots: { index: false } }
}

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ proposer?: string }> }

export default function PageConversation({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu params={params} searchParams={searchParams} />
    </Suspense>
  )
}

async function Contenu({ params, searchParams }: Props) {
  const { id } = await params
  const { proposer } = await searchParams
  const langue = await getLangue()
  const t = await getDictionnaire()
  const u = await exigerUtilisateur(langue, `/messages/${id}`)
  const c = await conversationDetail(id, u.id)
  if (!c) notFound()

  const estClient = c.clientId === u.id
  const profil = c.professionnel.professionnel
  const nomAutre = estClient ? (profil?.nomSalon ?? `${c.professionnel.prenom} ${c.professionnel.nom}`) : `${c.client.prenom} ${c.client.nom}`
  const deplacement = (profil?.deplacement ?? "salon") as Deplacement
  const lieux = [...(recoitAuSalon(deplacement) ? (["salon"] as const) : []), ...(seDeplace(deplacement) ? (["domicile"] as const) : [])]
  const messages: MessageFil[] = c.messages.map((m) => ({
    id: m.id,
    auteurId: m.auteurId,
    type: m.type,
    texte: m.texte,
    creeLe: m.creeLe.toISOString(),
    luLe: m.luLe?.toISOString() ?? null,
    fichier: m.fichier,
    largeur: m.largeur,
    hauteur: m.hauteur,
    rdv: m.rendezVous
      ? {
          id: m.rendezVous.id,
          statut: m.rendezVous.statut,
          prestation: m.rendezVous.prestation,
          debut: m.rendezVous.debut.toISOString(),
          dureeMinutes: m.rendezVous.dureeMinutes,
          lieu: m.rendezVous.lieu,
          prix: m.rendezVous.prix,
          proposePar: m.rendezVous.proposePar,
          professionnelId: m.rendezVous.professionnelId,
        }
      : null,
  }))

  // Réalisations citées dans la conversation (« Je veux cette réalisation »).
  const ids = c.messages.filter((m) => m.type === "realisation").map((m) => m.texte)
  const citees = ids.length
    ? await prisma.realisation.findMany({ where: { id: { in: ids } }, include: { vues: { orderBy: { creeLe: "asc" } } } })
    : []
  const realisations = Object.fromEntries(
    citees.map((r) => {
      const photo = r.vues.find((v) => ["face", "main", "pied"].includes(v.vue)) ?? r.vues[0]
      return [r.id, { titre: r.titre, service: r.service, photo: photo?.fichier ?? null, prix: r.prix }]
    }),
  )
  const servicesPro = (profil?.services ?? ["coiffure"]).filter(estService)
  const listeDemandes = await prisma.demande.findMany({ where: { conversationId: c.id } })
  const demandes = Object.fromEntries(listeDemandes.map((d) => [d.id, versFil(d, langue)]))
  // Repères pour la proposition de prix : tarifs, horaires et absences du ou de la pro, budget de la dernière demande ouverte.
  const fichePro = await prisma.professionnel.findUnique({
    where: { userId: c.professionnelId },
    select: { id: true, tarifs: { select: { service: true, libelle: true, prixMin: true, prixMax: true, type: true }, orderBy: { prixMin: "asc" } }, horaires: { select: { jour: true, debut: true, fin: true } } },
  })
  const absences = fichePro ? (await absencesAVenir(fichePro.id)).map(({ debut, fin }) => ({ debut, fin })) : []
  const derniereOuverte = [...listeDemandes].sort((a, b) => b.creeLe.getTime() - a.creeLe.getTime()).find((d) => d.statut === "nouvelle" || d.statut === "en_discussion")

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-4 sm:px-6">
      <div className="sticky top-16 z-10 -mx-4 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:top-[4.5rem]">
        <Link href={lien(langue, "/messages")} aria-label={t.messagerie.retour} className="flex size-11 items-center justify-center rounded-full hover:bg-muted">
          <ArrowLeftIcon aria-hidden="true" className="size-5" />
        </Link>
        <span className="flex size-10 items-center justify-center rounded-full bg-sky font-bold">{nomAutre.slice(0, 1)}</span>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold">
            <Link href={lien(langue, estClient ? `/pro/${c.professionnelId}` : `/membre/${c.clientId}`)} className="hover:underline">
              {nomAutre}
            </Link>
          </h1>
          <p className="text-[0.8125rem] text-muted-foreground">{t.messagerie.miseAJour}</p>
        </div>
      </div>
      <p className="my-4 rounded-xl bg-secondary px-4 py-2.5 text-[0.8125rem] text-secondary-foreground">{t.messagerie.conservation}</p>
      <FilConversation
        conversationId={c.id}
        moiId={u.id}
        nomAutre={nomAutre}
        messages={messages}
        services={servicesPro}
        realisations={realisations}
        lienPro={lien(langue, `/pro/${c.professionnelId}`)}
        proposerInitial={estService(proposer) && servicesPro.includes(proposer) ? proposer : undefined}
        lieux={lieux.length ? lieux : ["salon"]}
        demandes={demandes}
        estPro={!estClient}
        reperes={{ tarifs: fichePro?.tarifs ?? [], budget: derniereOuverte?.budget ?? null }}
        horaires={fichePro?.horaires ?? []}
        absences={absences}
      />
    </div>
  )
}
