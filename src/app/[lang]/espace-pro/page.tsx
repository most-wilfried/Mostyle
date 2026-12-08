import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { EyeIcon, ImagesIcon, ShieldCheckIcon } from "lucide-react"

import { ActiverNotifications } from "@/components/espace/activer-notifications"
import { Bloc, Chargement, LienFleche, ListeConversations, ListeRendezVous } from "@/components/espace/blocs"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Deplacement, Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { conversationsDe, rendezVousAVenir } from "@/lib/messagerie"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { cn } from "@/lib/utils"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).espace.pro.titre, robots: { index: false } }
}

export default function EspacePro() {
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
  const u = await exigerUtilisateur(langue, "/espace-pro", ["pro"])
  const pro = u.professionnel!
  const [convs, rdvs, nbRealisations] = await Promise.all([conversationsDe(u.id), rendezVousAVenir(u.id, 8), prisma.realisation.count({ where: { professionnelId: pro.id } })])
  const statut = pro.statut as keyof typeof e.statut
  return (
    <>
      <EnTetePage surtitre={pro.nomSalon ?? e.pro.titre} titre={e.bonjour.replace("{prenom}", u.prenom)} intro={e.pro.intro}>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild>
            <Link href={lien(langue, "/espace-pro/realisations")}>
              <ImagesIcon aria-hidden="true" />
              {e.gererRealisations}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={lien(langue, `/pro/${u.id}`)}>
              <EyeIcon aria-hidden="true" />
              {e.maPage}
            </Link>
          </Button>
        </div>
      </EnTetePage>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 py-8 sm:px-6 lg:grid-cols-2">
        <section
          className={cn(
            "flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center lg:col-span-2",
            statut === "actif" ? "border-mint bg-mint/40" : "border-border bg-secondary",
          )}
        >
          <ShieldCheckIcon aria-hidden="true" className="size-6 shrink-0" />
          <div className="flex-1">
            <p className="font-bold">
              {e.statut[statut]} — <span className="font-normal">{e.statutTexte[statut]}</span>
            </p>
            {statut !== "actif" && <p className="text-[0.875rem] text-muted-foreground">{e.verifierIdentiteTexte}</p>}
          </div>
          {statut !== "actif" && <Badge variant="bientot">{e.verifierIdentite} · {e.bientot}</Badge>}
        </section>
        <div className="lg:col-span-2">
          <ActiverNotifications />
        </div>
        <Bloc titre={e.rendezVous}>
          <ListeRendezVous rdvs={rdvs} langue={langue} t={t} cote="pro" />
        </Bloc>
        <Bloc titre={e.messages} action={<LienFleche href={lien(langue, "/messages")}>{e.voirMessages}</LienFleche>}>
          <ListeConversations convs={convs.slice(0, 5)} langue={langue} t={t} moiId={u.id} />
        </Bloc>
        <Bloc titre={e.monProfil} className="lg:col-span-2" action={<LienFleche href={lien(langue, "/espace-pro/realisations")}>{`${nbRealisations} ${e.nbRealisations}`}</LienFleche>}>
          <dl className="grid grid-cols-1 gap-4 text-[0.9375rem] sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">{e.prestations}</dt>
              <dd className="font-semibold">{pro.services.map((s) => t.services.noms[s as Service] ?? s).join(", ")}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{e.deplacement}</dt>
              <dd className="font-semibold">{t.pros.deplacements[pro.deplacement as Deplacement]}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{e.clientele}</dt>
              <dd className="font-semibold">{t.formulaires.inscription.clienteles[pro.clientele as "hommes" | "femmes" | "tous"]}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t.formulaires.inscription.quartier}</dt>
              <dd className="font-semibold">
                {pro.quartier}, {pro.ville}
              </dd>
            </div>
          </dl>
        </Bloc>
      </div>
    </>
  )
}
