import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { CheckIcon, CircleIcon, ClipboardListIcon, EyeIcon, ImagesIcon, MegaphoneIcon, ShieldCheckIcon, UserRoundPenIcon } from "lucide-react"

import { ActiverNotifications } from "@/components/espace/activer-notifications"
import { Bloc, Chargement, LienFleche, ListeConversations, ListeRendezVous } from "@/components/espace/blocs"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import type { Deplacement, Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { nombreDemandesNouvelles } from "@/lib/demandes"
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
  const [convs, rdvs, nbRealisations, nbTarifs, nbHoraires, nbNouvelles] = await Promise.all([
    conversationsDe(u.id),
    rendezVousAVenir(u.id, 8),
    prisma.realisation.count({ where: { professionnelId: pro.id } }),
    prisma.tarif.count({ where: { professionnelId: pro.id } }),
    prisma.horaire.count({ where: { professionnelId: pro.id } }),
    nombreDemandesNouvelles(u.id),
  ])
  const p = t.profilPro
  const etapes = [
    { cle: "photo", fait: !!pro.photo, ancre: "photo" },
    { cle: "presentation", fait: !!pro.presentation, ancre: "informations" },
    { cle: "tarifs", fait: nbTarifs > 0, ancre: "tarifs" },
    { cle: "horaires", fait: nbHoraires > 0, ancre: "horaires" },
    { cle: "realisations", fait: nbRealisations > 0, ancre: "" },
  ] as const
  const pourcentage = Math.round((etapes.filter((x) => x.fait).length / etapes.length) * 100)
  const statut = pro.statut as keyof typeof e.statut
  return (
    <>
      <EnTetePage surtitre={pro.nomSalon ?? e.pro.titre} titre={e.bonjour.replace("{prenom}", u.prenom)} intro={e.pro.intro}>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild>
            <Link href={lien(langue, "/espace-pro/demandes")}>
              <ClipboardListIcon aria-hidden="true" />
              {t.demande.recuesTitre}
              {nbNouvelles > 0 && <span className="rounded-full bg-rose-soft px-2 text-[0.8125rem] font-bold text-foreground">{nbNouvelles}</span>}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={lien(langue, "/espace-pro/profil")}>
              <UserRoundPenIcon aria-hidden="true" />
              {p.titre}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={lien(langue, "/espace-pro/realisations")}>
              <ImagesIcon aria-hidden="true" />
              {e.gererRealisations}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={lien(langue, "/espace-pro/mise-en-avant")}>
              <MegaphoneIcon aria-hidden="true" />
              {t.paiements.titre}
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
          {statut !== "actif" ? (
            <Button asChild className="shrink-0">
              <Link href={lien(langue, "/espace-pro/verification")}>
                <ShieldCheckIcon aria-hidden="true" />
                {e.verifierIdentite}
              </Link>
            </Button>
          ) : (
            <LienFleche href={lien(langue, "/espace-pro/verification")}>{t.verification.attestation}</LienFleche>
          )}
        </section>
        {pourcentage < 100 && (
          <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">{p.completude.replace("{n}", String(pourcentage))}</h2>
              <LienFleche href={lien(langue, "/espace-pro/profil")}>{p.completer}</LienFleche>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pourcentage} aria-valuemin={0} aria-valuemax={100} aria-label={p.completude.replace("{n}", String(pourcentage))}>
              <div className="h-full rounded-full bg-accent-strong transition-[width] duration-700 ease-(--ease-douce)" style={{ width: `${pourcentage}%` }} />
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {etapes.map((x) => (
                <li key={x.cle}>
                  <Link
                    href={lien(langue, x.cle === "realisations" ? "/espace-pro/realisations" : `/espace-pro/profil#${x.ancre}`)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-[0.875rem] font-medium transition-colors",
                      x.fait ? "border-mint bg-mint/50" : "border-border hover:bg-muted",
                    )}
                  >
                    {x.fait ? <CheckIcon aria-hidden="true" className="size-4 text-mint-strong" /> : <CircleIcon aria-hidden="true" className="size-4 text-muted-foreground" />}
                    {p.etapes[x.cle]}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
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
