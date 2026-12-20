import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { StarIcon } from "lucide-react"

import { Bloc, Chargement } from "@/components/espace/blocs"
import { DecisionSignalement } from "@/components/espace/decision-signalement"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).tableauDeBord.menu.avis, robots: { index: false } }
}

export default function AdminAvis() {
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
  const a = t.tableauDeBord.avis
  await exigerUtilisateur(langue, "/admin/avis", ["admin"])
  const personne = { select: { id: true, prenom: true, nom: true, professionnel: { select: { id: true } } } }
  const [signalements, avis] = await Promise.all([
    prisma.signalement.findMany({
      where: { statut: "en_attente" },
      orderBy: { creeLe: "asc" },
      take: 50,
      include: { auteur: { select: { prenom: true, nom: true } }, commentaire: { include: { auteur: { select: { prenom: true, nom: true } }, cible: personne } } },
    }),
    prisma.commentaire.findMany({ orderBy: { creeLe: "desc" }, take: 50, include: { auteur: { select: { prenom: true, nom: true } }, cible: personne } }),
  ])
  const heure = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "short", timeStyle: "short" }).format(d)
  const profil = (c: { id: string; professionnel: { id: string } | null }) => lien(langue, c.professionnel ? `/pro/${c.id}` : `/membre/${c.id}`)
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">{t.tableauDeBord.menu.avis}</h1>
      <Bloc titre={`${e.signalements} (${signalements.length})`}>
        {signalements.length ? (
          <ul className="divide-y divide-border">
            {signalements.map((s) => (
              <li key={s.id} className="space-y-2 py-4">
                <blockquote className="rounded-xl bg-muted px-4 py-3 text-[0.9375rem] break-words whitespace-pre-wrap">« {s.commentaire.texte} »</blockquote>
                <p className="text-[0.8125rem] text-muted-foreground">
                  {s.commentaire.auteur.prenom} {s.commentaire.auteur.nom} {e.surLeProfil}{" "}
                  <Link href={profil(s.commentaire.cible)} className="font-semibold underline">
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
      <Bloc titre={a.derniers}>
        {avis.length ? (
          <ul className="divide-y divide-border">
            {avis.map((c) => (
              <li key={c.id} className="space-y-1.5 py-4">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.875rem] text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {c.auteur.prenom} {c.auteur.nom}
                  </span>
                  {a.sur}
                  <Link href={profil(c.cible)} className="font-semibold text-foreground underline">
                    {c.cible.prenom} {c.cible.nom}
                  </Link>
                  {c.note != null && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 font-semibold text-foreground">
                      <StarIcon aria-hidden="true" className="size-3.5" />
                      {a.note.replace("{n}", String(c.note))}
                    </span>
                  )}
                  {c.masque && <span className="rounded-full bg-rose-soft px-2 py-0.5 font-semibold text-foreground">{a.masque}</span>}
                  <span>· {heure(c.creeLe)}</span>
                </p>
                <p className="text-[0.9375rem] break-words whitespace-pre-wrap">{c.texte}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">{a.aucun}</p>
        )}
      </Bloc>
    </div>
  )
}
