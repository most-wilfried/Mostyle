import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CheckCircle2Icon, ClockIcon, XCircleIcon } from "lucide-react"

import { Chargement } from "@/components/espace/blocs"
import { ActualisationAuto } from "@/components/paiements/actualisation-auto"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { actualiserPaiement } from "@/lib/paiements"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { fcfa } from "@/lib/site"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).paiements.retour.titreMeta, robots: { index: false } }
}

export default function PagePaiement({ params }: PageProps<"/[lang]/paiement/[id]">) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu params={params} />
    </Suspense>
  )
}

/* Retour depuis la page de paiement : l'état est redemandé au prestataire, jamais lu dans l'adresse. */
async function Contenu({ params }: { params: PageProps<"/[lang]/paiement/[id]">["params"] }) {
  const { id } = await params
  const langue = await getLangue()
  const t = await getDictionnaire()
  const r = t.paiements.retour
  const u = await exigerUtilisateur(langue, `/paiement/${id}`)
  const existe = await prisma.paiement.findUnique({ where: { id }, select: { userId: true } })
  if (!existe || existe.userId !== u.id) notFound()
  let p = await prisma.paiement.findUniqueOrThrow({ where: { id } })
  try {
    p = (await actualiserPaiement(id)) ?? p
  } catch (e) {
    console.error("Actualisation du paiement :", e instanceof Error ? e.message : e)
  }
  const jour = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Douala" }).format(d)
  const recharge = p.objet === "recharge_essais"
  const [fiche, compte] = await Promise.all([
    prisma.professionnel.findUnique({ where: { userId: u.id }, select: { misEnAvantJusquau: true } }),
    prisma.user.findUnique({ where: { id: u.id }, select: { soldeEssais: true } }),
  ])
  const texteReussi = recharge
    ? t.credits.reussiTexte.replace("{solde}", fcfa(compte?.soldeEssais ?? 0, langue))
    : r.reussiTexte.replace("{date}", fiche?.misEnAvantJusquau ? jour(fiche.misEnAvantJusquau) : "—")
  const retour = recharge ? { chemin: "/credits", texte: t.credits.retour } : { chemin: "/espace-pro/mise-en-avant", texte: r.retourEspace }
  
  const etat =
    p.statut === "reussi"
      ? { Icone: CheckCircle2Icon, titre: r.reussi, texte: texteReussi, couleur: "text-accent-strong" }
      : p.statut === "echoue"
        ? { Icone: XCircleIcon, titre: r.echoue, texte: r.echoueTexte, couleur: "text-destructive" }
        : p.statut === "expire"
          ? { Icone: XCircleIcon, titre: r.expire, texte: r.expireTexte, couleur: "text-destructive" }
          : { Icone: ClockIcon, titre: r.attente, texte: r.attenteTexte, couleur: "text-accent-strong" }
  const enAttente = p.statut === "cree" || p.statut === "en_attente"

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <div role="status" aria-live="polite" className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
        <etat.Icone aria-hidden="true" className={`mx-auto size-10 ${etat.couleur}`} />
        <h1 className="mt-3 text-2xl font-bold">{etat.titre}</h1>
        <p className="mt-1 text-lg font-semibold">{fcfa(p.montant, langue)}</p>
        <p className="mt-2 text-[0.9375rem] text-muted-foreground">{etat.texte}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {enAttente && (
            <Button asChild variant="outline">
              <Link href={lien(langue, `/paiement/${id}`)}>{r.verifier}</Link>
            </Button>
          )}
          <Button asChild variant={enAttente ? "ghost" : "default"}>
            <Link href={lien(langue, retour.chemin)}>{p.statut === "echoue" || p.statut === "expire" ? r.reessayer : retour.texte}</Link>
          </Button>
        </div>
      </div>
      {enAttente && <ActualisationAuto />}
    </div>
  )
}
