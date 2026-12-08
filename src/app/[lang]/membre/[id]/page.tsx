import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound, redirect } from "next/navigation"
import { MapPinIcon } from "lucide-react"

import { SectionCommentaires } from "@/components/commentaires/section-commentaires"
import { Chargement } from "@/components/espace/blocs"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { commentairesDe, ontEchange } from "@/lib/commentaires"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).membre.titre, robots: { index: false } }
}

type Props = { params: Promise<{ id: string }> }

export default function PageMembre({ params }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu params={params} />
    </Suspense>
  )
}

/*
 * Profil public d'un client : prénom, initiale du nom, ville, ancienneté et commentaires reçus.
 * Visible seulement des membres connectés (jamais des moteurs de recherche).
 */
async function Contenu({ params }: Props) {
  const { id } = await params
  const langue = await getLangue()
  const t = await getDictionnaire()
  const moi = await exigerUtilisateur(langue, `/membre/${id}`)
  const membre = await prisma.user.findUnique({ where: { id }, select: { id: true, prenom: true, nom: true, ville: true, createdAt: true, professionnel: { select: { id: true } } } })
  if (!membre) notFound()
  // Un professionnel a sa propre page publique.
  if (membre.professionnel) redirect(lien(langue, `/pro/${id}`))
  const soi = moi.id === id
  const [commentaires, aEchange] = await Promise.all([commentairesDe(id, moi.id), soi ? Promise.resolve(false) : ontEchange(moi.id, id)])
  const depuis = new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", month: "long", year: "numeric" }).format(membre.createdAt)
  return (
    <>
      <div className="border-b border-border bg-gradient-to-br from-sky via-background to-rose-soft/60">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-10 sm:px-6">
          <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-card text-3xl font-bold shadow-soft">{membre.prenom.slice(0, 1)}</span>
          <div className="min-w-0">
            <p className="surtitre">{t.membre.titre}</p>
            <h1 className="titre-hero mt-1">
              {membre.prenom} {membre.nom.slice(0, 1)}.
            </h1>
            <p className="mt-1 flex flex-wrap gap-x-4 text-muted-foreground">
              {membre.ville && (
                <span className="inline-flex items-center gap-1">
                  <MapPinIcon aria-hidden="true" className="size-4" />
                  {membre.ville}
                </span>
              )}
              <span>
                {t.membre.membreDepuis} {depuis}
              </span>
            </p>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-4xl space-y-3 px-4 py-8 sm:px-6">
        <p className="text-[0.8125rem] text-muted-foreground">{t.membre.prive}</p>
        <SectionCommentaires cibleId={id} commentaires={commentaires} moiId={moi.id} peutCommenter={aEchange} estTitulaire={soi} titre={t.membre.commentairesRecus} cheminRetour={`/membre/${id}`} />
      </div>
    </>
  )
}
