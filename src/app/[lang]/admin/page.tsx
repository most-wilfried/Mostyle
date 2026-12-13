import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"

import { Bloc, Chargement } from "@/components/espace/blocs"
import { DecisionSignalement } from "@/components/espace/decision-signalement"
import { StatutPro } from "@/components/espace/statut-pro"
import { EnTetePage } from "@/components/site/en-tete-page"
import type { Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).espace.admin.titre, robots: { index: false } }
}

export default function Admin() {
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
  await exigerUtilisateur(langue, "/admin", ["admin"])
  const [nbComptes, nbPros, nbConvs, nbRdv, pros, comptes, notifications, signalements] = await Promise.all([
    prisma.user.count(),
    prisma.professionnel.count(),
    prisma.conversation.count(),
    prisma.rendezVous.count(),
    prisma.professionnel.findMany({ orderBy: [{ statut: "asc" }, { creeLe: "desc" }], include: { user: { select: { prenom: true, nom: true, email: true } } }, take: 100 }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 20, select: { id: true, prenom: true, nom: true, email: true, role: true, createdAt: true, professionnel: { select: { id: true } } } }),
    prisma.notification.findMany({ orderBy: { creeLe: "desc" }, take: 20, include: { user: { select: { prenom: true, nom: true } } } }),
    prisma.signalement.findMany({
      where: { statut: "en_attente" },
      orderBy: { creeLe: "asc" },
      take: 50,
      include: {
        auteur: { select: { prenom: true, nom: true } },
        commentaire: { include: { auteur: { select: { prenom: true, nom: true } }, cible: { select: { id: true, prenom: true, nom: true, professionnel: { select: { id: true } } } } } },
      },
    }),
  ])
  const heure = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "short", timeStyle: "short" }).format(d)
  const date = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "medium" }).format(d)
  const aVerifier = pros.filter((p) => p.statut === "a_verifier")
  const LignePro = ({ p }: { p: (typeof pros)[number] }) => (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <Link href={lien(langue, `/pro/${p.userId}`)} className="font-semibold hover:underline">
          {p.nomSalon ?? `${p.user.prenom} ${p.user.nom}`}
        </Link>
        <p className="truncate text-[0.875rem] text-muted-foreground">
          {p.user.email} · {p.services.map((s) => t.services.noms[s as Service] ?? s).join(", ")} · {p.quartier}, {p.ville}
        </p>
        <span className="mt-1 inline-block rounded-full bg-muted px-2.5 py-0.5 text-[0.8125rem] font-semibold">{e.statut[p.statut as keyof typeof e.statut]}</span>
      </div>
      <StatutPro id={p.id} statut={p.statut} />
    </li>
  )
  return (
    <>
      <EnTetePage titre={e.admin.titre} intro={e.admin.intro} />
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            [e.adminComptes, nbComptes],
            [e.adminPros, nbPros],
            [e.adminConversations, nbConvs],
            [e.adminRdv, nbRdv],
          ].map(([l, n]) => (
            <li key={String(l)} className="rounded-2xl border border-border bg-card p-4">
              <p className="text-[0.875rem] text-muted-foreground">{l}</p>
              <p className="text-3xl font-bold">{n}</p>
            </li>
          ))}
        </ul>
        <Bloc titre={`${e.signalements} (${signalements.length})`}>
          {signalements.length ? (
            <ul className="divide-y divide-border">
              {signalements.map((s) => (
                <li key={s.id} className="space-y-2 py-4">
                  <blockquote className="rounded-xl bg-muted px-4 py-3 text-[0.9375rem] break-words whitespace-pre-wrap">« {s.commentaire.texte} »</blockquote>
                  <p className="text-[0.8125rem] text-muted-foreground">
                    {s.commentaire.auteur.prenom} {s.commentaire.auteur.nom} {e.surLeProfil}{" "}
                    <Link href={lien(langue, s.commentaire.cible.professionnel ? `/pro/${s.commentaire.cible.id}` : `/membre/${s.commentaire.cible.id}`)} className="font-semibold underline">
                      {s.commentaire.cible.prenom} {s.commentaire.cible.nom}
                    </Link>{" "}
                    · {e.signalePar} {s.auteur.prenom} {s.auteur.nom} · <span className="font-semibold text-foreground">{t.commentaires.motifs[s.motif as keyof typeof t.commentaires.motifs] ?? s.motif}</span> · {heure(s.creeLe)}
                  </p>
                  <DecisionSignalement id={s.id} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">{e.aucunSignalement}</p>
          )}
        </Bloc>
        <Bloc titre={`${e.aVerifier} (${aVerifier.length})`}>
          <p className="-mt-2 mb-2 text-[0.875rem] text-muted-foreground">{e.noteAdmin}</p>
          {aVerifier.length ? (
            <ul className="divide-y divide-border">{aVerifier.map((p) => <LignePro key={p.id} p={p} />)}</ul>
          ) : (
            <p className="text-muted-foreground">{e.aucunAVerifier}</p>
          )}
        </Bloc>
        <Bloc titre={e.tousLesPros}>
          <ul className="divide-y divide-border">{pros.filter((p) => p.statut !== "a_verifier").map((p) => <LignePro key={p.id} p={p} />)}</ul>
        </Bloc>
        <Bloc titre={e.notifications}>
          <p className="-mt-2 mb-1 text-[0.875rem] text-muted-foreground">{e.notificationsTexte}</p>
          <p className="mb-3 text-[0.875rem]">
            {e.numeroEnvoi} : <span className="font-semibold">{process.env.MOSTYLE_WHATSAPP_NUMERO ?? e.nonConfigure}</span>
          </p>
          {notifications.length ? (
            <ul className="divide-y divide-border">
              {notifications.map((n) => (
                <li key={n.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[0.875rem]">
                  <span className="min-w-0">
                    <span className="font-semibold">{e.canaux[n.canal as keyof typeof e.canaux] ?? n.canal}</span> · {n.modele} · {n.user ? `${n.user.prenom} ${n.user.nom}` : "—"}{" "}
                    <span className="text-muted-foreground">({n.destination})</span>
                    {n.erreur && <span className="block text-[0.8125rem] text-destructive">{n.erreur}</span>}
                  </span>
                  <span className="flex items-center gap-2 text-[0.8125rem] text-muted-foreground">
                    <span className={n.statut === "envoye" ? "rounded-full bg-mint px-2 py-0.5 font-semibold text-foreground" : n.statut === "echec" ? "rounded-full bg-rose-soft px-2 py-0.5 font-semibold text-foreground" : "rounded-full bg-muted px-2 py-0.5 font-semibold text-foreground"}>
                      {e.statutsNotification[n.statut as keyof typeof e.statutsNotification] ?? n.statut}
                    </span>
                    {heure(n.creeLe)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">{e.aucuneNotification}</p>
          )}
        </Bloc>
        <Bloc titre={e.derniersComptes}>
          <ul className="divide-y divide-border">
            {comptes.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[0.9375rem]">
                <span className="min-w-0">
                  <span className="font-semibold">
                    {c.prenom} {c.nom}
                  </span>{" "}
                  <span className="break-all text-muted-foreground">{c.email}</span>
                </span>
                <span className="text-[0.8125rem] text-muted-foreground">
                  {c.role === "administrateur" ? e.roles.administrateur : c.professionnel ? t.formulaires.inscription.pro : t.formulaires.inscription.client} · {date(c.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </Bloc>
      </div>
    </>
  )
}
