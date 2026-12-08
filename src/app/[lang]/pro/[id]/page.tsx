import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { HeartHandshakeIcon, HouseIcon, MapPinIcon, MessageCircleIcon, StoreIcon } from "lucide-react"

import { demanderRealisation, demarrerConversation } from "@/app/actions/messagerie"
import { Chargement } from "@/components/espace/blocs"
import { EssayerSurMoi } from "@/components/realisations/essayer-sur-moi"
import { Button } from "@/components/ui/button"
import { VisionneuseVues, type PhotoVue } from "@/components/vues/visionneuse-vues"
import { estService, recoitAuSalon, seDeplace, vuesPour, type Deplacement, type Service, type Vue } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"
import { fcfa } from "@/lib/site"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).navigation.professionnels }
}

export default function PagePro({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu params={params} />
    </Suspense>
  )
}

async function Contenu({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.pagePro
  const [moi, pro] = await Promise.all([
    utilisateurCourant(),
    prisma.professionnel.findUnique({
      where: { userId: id },
      include: { user: { select: { prenom: true, nom: true } }, realisations: { orderBy: { creeLe: "desc" }, include: { vues: true } } },
    }),
  ])
  const soi = moi?.id === id
  // Un profil non actif n'est visible que par son propriétaire et l'équipe.
  if (!pro || (pro.statut !== "actif" && !soi && moi?.role !== "administrateur")) notFound()
  const nom = pro.nomSalon ?? `${pro.user.prenom} ${pro.user.nom}`
  const d = pro.deplacement as Deplacement

  return (
    <>
      <div className="border-b border-border bg-gradient-to-br from-sky via-background to-rose-soft/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <p className="surtitre">{pro.services.map((s) => t.services.noms[s as Service] ?? s).join(" · ")}</p>
            <h1 className="titre-hero mt-2">{nom}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPinIcon aria-hidden="true" className="size-4" />
                {pro.quartier}, {pro.ville}
              </span>
              {recoitAuSalon(d) && (
                <span className="inline-flex items-center gap-1">
                  <StoreIcon aria-hidden="true" className="size-4" />
                  {t.pros.recoitSalon}
                </span>
              )}
              {seDeplace(d) && (
                <span className="inline-flex items-center gap-1">
                  <HouseIcon aria-hidden="true" className="size-4" />
                  {t.pros.seDeplace}
                </span>
              )}
            </p>
          </div>
          {soi ? (
            <p className="rounded-xl bg-card px-4 py-3 text-[0.9375rem] font-medium shadow-soft">{p.soi}</p>
          ) : moi ? (
            <form action={demarrerConversation}>
              <input type="hidden" name="pro" value={id} />
              <input type="hidden" name="langue" value={langue} />
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                <MessageCircleIcon aria-hidden="true" />
                {p.contacter}
              </Button>
            </form>
          ) : (
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href={lien(langue, `/connexion?suite=${encodeURIComponent(`/pro/${id}`)}`)}>
                <MessageCircleIcon aria-hidden="true" />
                {p.seConnecter}
              </Link>
            </Button>
          )}
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {pro.presentation && (
          <section>
            <h2 className="text-lg font-bold">{p.presentation}</h2>
            <p className="mt-1 max-w-2xl text-[0.9375rem]">{pro.presentation}</p>
          </section>
        )}
        <section>
          <h2 className="text-lg font-bold">{p.realisations}</h2>
          {pro.realisations.length === 0 ? (
            <p className="mt-2 text-muted-foreground">{p.aucuneRealisation}</p>
          ) : (
            <ul className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pro.realisations.map((r) => {
                const service: Service = estService(r.service) ? r.service : "coiffure"
                const vues: PhotoVue[] = vuesPour(service).map((v: Vue) => {
                  const x = r.vues.find((y) => y.vue === v)
                  return x ? { vue: v, src: x.fichier, largeur: x.largeur, hauteur: x.hauteur } : { vue: v }
                })
                return (
                  <li key={r.id} className="space-y-3">
                    <VisionneuseVues vues={vues} alt={r.titre} />
                    <div>
                      <p className="font-bold">{r.titre}</p>
                      <p className="text-[0.875rem] text-muted-foreground">
                        {t.services.noms[service]}
                        {r.prix !== null && <> · {fcfa(r.prix, langue)}</>}
                      </p>
                      {r.description && <p className="mt-1 text-[0.9375rem]">{r.description}</p>}
                    </div>
                    {!soi && (
                      <div className="flex flex-wrap items-start gap-2">
                        <form action={demanderRealisation}>
                          <input type="hidden" name="realisation" value={r.id} />
                          <input type="hidden" name="langue" value={langue} />
                          <Button type="submit" size="sm">
                            <HeartHandshakeIcon aria-hidden="true" />
                            {p.demander}
                          </Button>
                        </form>
                        <EssayerSurMoi />
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
