import type { Metadata } from "next"
import { Suspense, type ReactNode } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, CheckIcon } from "lucide-react"

import { FormulaireModifierCompte, FormulaireMotDePasseCompte, SupprimerCompte } from "@/components/admin/comptes"
import { Bloc, Chargement, LienFleche } from "@/components/espace/blocs"
import { StatutPro } from "@/components/espace/statut-pro"
import { specialitesOrdonnees, type Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).comptesAdmin.titre, robots: { index: false } }
}

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }

export default function FicheCompte(props: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu {...props} />
    </Suspense>
  )
}

function Ligne({ nom, children }: { nom: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 py-2.5 sm:grid-cols-[12rem_1fr] sm:gap-4">
      <dt className="text-[0.875rem] text-muted-foreground">{nom}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

async function Contenu({ params, searchParams }: Props) {
  const [langue, t, { id }, sp] = await Promise.all([getLangue(), getDictionnaire(), params, searchParams])
  const moi = await exigerUtilisateur(langue, `/admin/utilisateurs/${id}`, ["admin"])
  const c = t.comptesAdmin
  const f = c.fiche
  // Jamais le mot de passe ni les jetons de session : seulement les champs ci-dessous.
  const compte = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      prenom: true,
      nom: true,
      email: true,
      emailVerified: true,
      telephone: true,
      genre: true,
      ville: true,
      role: true,
      createdAt: true,
      twoFactorEnabled: true,
      professionnel: { select: { id: true, nomSalon: true, services: true, specialites: true, deplacement: true, clientele: true, ville: true, quartier: true, statut: true } },
      sessions: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
      _count: { select: { essais: true, conversationsClient: true, conversationsPro: true, rendezVousClient: true, rendezVousPro: true, commentairesEcrits: true, commentairesRecus: true } },
    },
  })
  if (!compte) notFound()
  const quand = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "long", timeStyle: "short" }).format(d)
  const vide = <span className="text-muted-foreground">{f.nonRenseigne}</span>
  const admin = compte.role === "administrateur"
  const p = compte.professionnel
  const type = admin ? c.nouveau.types.admin : p ? c.nouveau.types.pro : c.nouveau.types.client
  const n = compte._count
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <Link href={lien(langue, "/admin/utilisateurs")} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent-strong hover:underline">
        <ArrowLeftIcon aria-hidden="true" className="size-4" />
        {f.retour}
      </Link>
      <div>
        <h1 className="text-2xl font-bold break-words">
          {compte.prenom} {compte.nom}
          {compte.id === moi.id && <span className="font-normal text-muted-foreground"> ({c.vous})</span>}
        </h1>
        <p className="mt-1 flex flex-wrap gap-2 text-[0.875rem]">
          <span className="rounded-full bg-sky px-2.5 py-0.5 font-semibold">{type}</span>
          {p && <span className="rounded-full bg-muted px-2.5 py-0.5 font-semibold">{t.espace.statut[p.statut as keyof typeof t.espace.statut]}</span>}
        </p>
      </div>
      {sp.cree === "1" && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-mint px-4 py-3 font-medium">
          <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
          {c.nouveau.cree}
        </p>
      )}

      <Bloc titre={f.informations}>
        <dl className="-mt-2 divide-y divide-border">
          <Ligne nom={f.prenom}>{compte.prenom}</Ligne>
          <Ligne nom={f.nom}>{compte.nom}</Ligne>
          <Ligne nom={f.email}>
            {compte.email} <span className="text-[0.875rem] text-muted-foreground">· {compte.emailVerified ? f.emailVerifie : f.emailNonVerifie}</span>
          </Ligne>
          <Ligne nom={f.telephone}>{compte.telephone ?? vide}</Ligne>
          <Ligne nom={f.genre}>{compte.genre ? t.espace.genres[compte.genre as "homme" | "femme"] : vide}</Ligne>
          <Ligne nom={f.ville}>{compte.ville ?? vide}</Ligne>
          <Ligne nom={f.role}>{type}</Ligne>
          <Ligne nom={f.inscrit}>{quand(compte.createdAt)}</Ligne>
          <Ligne nom={f.derniereConnexion}>{compte.sessions[0] ? quand(compte.sessions[0].createdAt) : f.jamais}</Ligne>
          {admin && <Ligne nom={f.deuxFacteurs}>{compte.twoFactorEnabled ? f.deuxFacteursOui : f.deuxFacteursNon}</Ligne>}
        </dl>
      </Bloc>

      {p && (
        <Bloc titre={f.pro} action={<LienFleche href={lien(langue, `/pro/${compte.id}`)}>{f.pagePublique}</LienFleche>}>
          <dl className="-mt-2 divide-y divide-border">
            <Ligne nom={f.salon}>{p.nomSalon ?? vide}</Ligne>
            <Ligne nom={f.prestations}>{p.services.map((s) => t.services.noms[s as Service] ?? s).join(", ")}</Ligne>
            {p.specialites.length > 0 && <Ligne nom={t.specialites.titre}>{specialitesOrdonnees(p.specialites).map((s) => t.specialites.noms[s]).join(", ")}</Ligne>}
            <Ligne nom={f.deplacement}>{t.pros.deplacements[p.deplacement as "salon" | "domicile" | "les-deux"] ?? p.deplacement}</Ligne>
            <Ligne nom={f.clientele}>{t.formulaires.inscription.clienteles[p.clientele as "hommes" | "femmes" | "tous"] ?? p.clientele}</Ligne>
            <Ligne nom={f.quartier}>
              {p.quartier}, {p.ville}
            </Ligne>
            <Ligne nom={f.statut}>
              <StatutPro id={p.id} statut={p.statut} />
            </Ligne>
          </dl>
        </Bloc>
      )}

      <Bloc titre={f.activite}>
        <ul className="-mt-1 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            [f.essais, n.essais],
            [f.conversations, n.conversationsClient + n.conversationsPro],
            [f.rendezVous, n.rendezVousClient + n.rendezVousPro],
            [f.avisEcrits, n.commentairesEcrits],
            [f.avisRecus, n.commentairesRecus],
          ].map(([nom, valeur]) => (
            <li key={String(nom)} className="rounded-xl bg-muted p-3">
              <p className="text-[0.8125rem] text-muted-foreground">{nom}</p>
              <p className="text-xl font-bold">{valeur}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[0.8125rem] text-muted-foreground">{f.prive}</p>
      </Bloc>

      <Bloc titre={c.modifier.titre}>
        <FormulaireModifierCompte
          compte={{
            id: compte.id,
            prenom: compte.prenom,
            nom: compte.nom,
            telephone: compte.telephone,
            genre: compte.genre,
            ville: compte.ville,
            admin,
            pro: p ? { nomSalon: p.nomSalon, quartier: p.quartier } : null,
          }}
        />
      </Bloc>

      {admin && (
        <Bloc titre={c.motDePasse.titre}>
          <FormulaireMotDePasseCompte id={compte.id} />
        </Bloc>
      )}

      <Bloc titre={c.supprimer.titre}>
        {compte.id === moi.id ? <p className="text-muted-foreground">{c.supprimer.soiMeme}</p> : <SupprimerCompte id={compte.id} nom={`${compte.prenom} ${compte.nom}`} email={compte.email} />}
      </Bloc>
    </div>
  )
}
