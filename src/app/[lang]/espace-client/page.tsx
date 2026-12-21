import type { Metadata } from "next"
import { Suspense } from "react"

import { ActiverNotifications } from "@/components/espace/activer-notifications"
import { Bloc, Chargement, LienFleche, ListeConversations, ListeRendezVous } from "@/components/espace/blocs"
import { CarteProInscrit } from "@/components/professionnels/carte-pro-inscrit"
import { EnTetePage } from "@/components/site/en-tete-page"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { MesDemandes } from "@/components/demandes/mes-demandes"
import { demandesEnvoyees } from "@/lib/demandes"
import { conversationsDe, rendezVousAVenir } from "@/lib/messagerie"
import { prosActifs } from "@/lib/pros"
import { exigerUtilisateur } from "@/lib/session"
import { trierPourGenre } from "@/lib/suggestions"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).espace.client.titre, robots: { index: false } }
}

export default function EspaceClient() {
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
  const u = await exigerUtilisateur(langue, "/espace-client", ["client"])
  const [convs, rdvs, pros, demandes] = await Promise.all([conversationsDe(u.id), rendezVousAVenir(u.id), prosActifs(), demandesEnvoyees(u.id, 10)])
  const suggestions = trierPourGenre(pros, u.genre).slice(0, 6)
  const genre = u.genre === "homme" || u.genre === "femme" ? u.genre : "aucun"
  return (
    <>
      <EnTetePage surtitre={e.client.titre} titre={e.bonjour.replace("{prenom}", u.prenom)} intro={e.client.intro} />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 py-8 sm:px-6 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <ActiverNotifications />
        </div>
        <Bloc titre={e.rendezVous}>
          <ListeRendezVous rdvs={rdvs} langue={langue} t={t} cote="client" />
        </Bloc>
        <Bloc titre={e.messages} action={<LienFleche href={lien(langue, "/messages")}>{e.voirMessages}</LienFleche>}>
          <ListeConversations convs={convs.slice(0, 4)} langue={langue} t={t} moiId={u.id} />
        </Bloc>
        <Bloc id="demandes" titre={t.demande.mesDemandes} className="lg:col-span-2">
          <MesDemandes demandes={demandes} langue={langue} t={t} />
        </Bloc>
        <Bloc titre={t.essaiPhoto.mesEssais} className="lg:col-span-2" action={<LienFleche href={lien(langue, "/essai/mes-essais")}>{t.essaiPhoto.mesEssais}</LienFleche>}>
          <p className="-mt-2 text-[0.9375rem] text-muted-foreground">{t.essaiPhoto.mesEssaisIntro}</p>
          <p className="mt-3 flex flex-wrap gap-x-6">
            <LienFleche href={lien(langue, "/essai")}>{t.essaiPhoto.faireEssai}</LienFleche>
            <LienFleche href={lien(langue, "/essai/ongles")}>{t.essaiOngles.formulaireTitre}</LienFleche>
          </p>
        </Bloc>
        <Bloc titre={e.suggestions} className="lg:col-span-2" action={<LienFleche href={lien(langue, "/professionnels")}>{e.trouverPro}</LienFleche>}>
          <p className="-mt-2 mb-4 text-[0.9375rem] text-muted-foreground">{e.suggestionsTexte[genre]}</p>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((p) => (
              <li key={p.userId}>
                <CarteProInscrit pro={p} langue={langue} t={t} />
              </li>
            ))}
          </ul>
        </Bloc>
        <Bloc titre={e.monProfil} className="lg:col-span-2" action={<LienFleche href={lien(langue, "/compte")}>{t.compte.titre}</LienFleche>}>
          <dl className="grid grid-cols-1 gap-3 text-[0.9375rem] sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">{e.email}</dt>
              <dd className="font-semibold break-all">{u.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{e.telephone}</dt>
              <dd className="font-semibold">{u.telephone ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{e.genre}</dt>
              <dd className="font-semibold">{e.genres[genre]}</dd>
            </div>
          </dl>
        </Bloc>
      </div>
    </>
  )
}
