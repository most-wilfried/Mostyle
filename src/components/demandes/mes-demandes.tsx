import Link from "next/link"

import { BoutonFermer } from "@/components/demandes/actions-demande"
import { PastilleStatut, ResumeDemande } from "@/components/demandes/resume-demande"
import { LienFleche } from "@/components/espace/blocs"
import { Button } from "@/components/ui/button"
import { lien, type Langue } from "@/i18n/config"
import type { Dictionnaire } from "@/i18n/dictionnaires/fr"
import { versFil, type demandesEnvoyees } from "@/lib/demandes"

/* Les demandes du ou de la client(e), de la plus récente à la plus ancienne. */
export function MesDemandes({ demandes, langue, t }: { demandes: Awaited<ReturnType<typeof demandesEnvoyees>>; langue: Langue; t: Dictionnaire }) {
  const dm = t.demande
  if (!demandes.length)
    return (
      <div>
        <p className="text-[0.9375rem] text-muted-foreground">{dm.aucuneEnvoyee}</p>
        <p className="mt-2">
          <LienFleche href={lien(langue, "/professionnels")}>{dm.trouverPro}</LienFleche>
        </p>
      </div>
    )
  const date = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", timeZone: "Africa/Douala" }).format(d)
  return (
    <>
      <p className="-mt-2 mb-4 text-[0.9375rem] text-muted-foreground">{dm.mesDemandesTexte}</p>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {demandes.map((d) => {
          const nomPro = d.professionnel.professionnel?.nomSalon ?? `${d.professionnel.prenom} ${d.professionnel.nom}`
          const ouverte = d.statut === "nouvelle" || d.statut === "en_discussion"
          return (
            <li key={d.id} className="flex flex-col rounded-xl border border-border p-4">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold">
                    <Link href={lien(langue, `/pro/${d.professionnel.id}`)} className="hover:underline">
                      {nomPro}
                    </Link>
                  </p>
                  <p className="text-[0.8125rem] text-muted-foreground">{dm.envoyeeLe.replace("{date}", date(d.creeLe))}</p>
                </div>
                <PastilleStatut statut={versFil(d, langue).statut} />
              </div>
              <ResumeDemande demande={versFil(d, langue)} photo={false} />
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Button asChild variant={ouverte ? "default" : "outline"}>
                  <Link href={lien(langue, `/messages/${d.conversationId}`)}>{dm.voirDiscussion}</Link>
                </Button>
                {ouverte && <BoutonFermer id={d.id} role="client" nom={nomPro} />}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
