import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { EyeIcon, ImagesIcon, LayoutDashboardIcon, MailIcon, MessageCircleIcon, ShieldIcon, UserRoundPenIcon, WalletIcon } from "lucide-react"

import { ChangementEmail, ReglageAlertesTelephone, ReglageEmails } from "@/components/comptes-codes/reglages-email"
import { FormulaireInformations, FormulaireMotDePasse } from "@/components/compte/formulaires-compte"
import { ActiverNotifications } from "@/components/espace/activer-notifications"
import { Bloc, Chargement } from "@/components/espace/blocs"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { nombreNonLus } from "@/lib/messagerie"
import { prisma } from "@/lib/prisma"
import { CHEMIN_ESPACE, exigerUtilisateur } from "@/lib/session"
import { fcfa } from "@/lib/site"
import { canalTelephone } from "@/lib/telephone"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).compte.titre, robots: { index: false } }
}

export default async function PageCompte() {
  const t = await getDictionnaire()
  return (
    <>
      <EnTetePage titre={t.compte.titre} intro={t.compte.intro} />
      <Suspense fallback={<Chargement />}>
        <Contenu />
      </Suspense>
    </>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const c = t.compte
  const u = await exigerUtilisateur(langue, "/compte")
  const canal = canalTelephone()
  const [nonLus, cree] = await Promise.all([nombreNonLus(u.id), prisma.user.findUnique({ where: { id: u.id }, select: { createdAt: true, emailsNotifications: true, alertesTelephone: true, soldeEssais: true } })])
  const depuis = cree ? new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "long" }).format(cree.createdAt) : ""

  const raccourcis = [
    { href: CHEMIN_ESPACE[u.espace], label: u.espace === "admin" ? c.administration : c.monEspace, icone: u.espace === "admin" ? ShieldIcon : LayoutDashboardIcon },
    { href: "/messages", label: nonLus ? `${c.messagerie} (${nonLus})` : c.messagerie, icone: MessageCircleIcon },
    ...(u.espace === "pro"
      ? [
          { href: "/espace-pro/profil", label: c.profilPro, icone: UserRoundPenIcon },
          { href: "/espace-pro/realisations", label: c.realisations, icone: ImagesIcon },
        ]
      : []),
    ...(u.espace !== "admin" ? [{ href: u.espace === "pro" ? `/pro/${u.id}` : `/membre/${u.id}`, label: t.membre.monProfilPublic, icone: EyeIcon }] : []),
  ]

  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-5 px-4 py-8 sm:px-6">
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-sky text-accent-strong text-xl font-bold">
          {u.prenom.slice(0, 1)}
          {u.nom.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold">
            {u.prenom} {u.nom}
          </p>
          <p className="truncate text-[0.9375rem] text-muted-foreground">{u.email}</p>
          <p className="text-[0.8125rem] text-muted-foreground">
            {c.roles[u.espace]} · {c.membreDepuis} {depuis}
          </p>
        </div>
      </section>

      <Bloc titre={c.raccourcis}>
        <ul className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          {raccourcis.map((r) => (
            <li key={r.href}>
              <Link href={lien(langue, r.href)} className="flex min-h-12 items-center gap-3 rounded-xl border border-border px-4 font-semibold transition-colors hover:bg-muted">
                <r.icone aria-hidden="true" className="size-5 text-accent-strong" />
                {r.label}
              </Link>
            </li>
          ))}
        </ul>
      </Bloc>

      <Bloc titre={c.informations}>
        <p className="-mt-2 mb-4 text-[0.875rem] text-muted-foreground">{c.informationsAide}</p>
        <div className="mb-5 rounded-xl bg-muted px-4 py-3">
          <p className="text-[0.875rem] text-muted-foreground">{c.email}</p>
          <p className="font-semibold break-all">{u.email}</p>
          <p className="mt-1 text-[0.8125rem] text-muted-foreground">{c.emailNonModifiable}</p>
          <ChangementEmail />
        </div>
        <FormulaireInformations infos={{ prenom: u.prenom, nom: u.nom, telephone: u.telephone, genre: u.genre, ville: u.ville }} />
      </Bloc>

      <Bloc titre={c.securite}>
        <FormulaireMotDePasse />
      </Bloc>

      <ActiverNotifications />

      <Bloc titre={t.credits.titre}>
        <p className="text-[0.9375rem]">
          {t.credits.solde} <span className="font-bold">{fcfa(cree?.soldeEssais ?? 0, langue)}</span>
        </p>
        <Button asChild variant="outline" className="mt-3">
          <Link href={lien(langue, "/credits")}>
            <WalletIcon aria-hidden="true" />
            {t.credits.recharger}
          </Link>
        </Button>
      </Bloc>

      <Bloc id="emails" titre={t.codesEmail.reglages.titre}>
        <ReglageEmails actif={cree?.emailsNotifications ?? true} />
        {canal !== "aucun" && u.telephone && <ReglageAlertesTelephone actif={cree?.alertesTelephone ?? false} canal={canal} />}
      </Bloc>

      <Bloc titre={c.donnees}>
        <p className="text-[0.9375rem] text-muted-foreground">{c.donneesTexte}</p>
        <Button asChild variant="outline" className="mt-3">
          <Link href={lien(langue, "/contact")}>
            <MailIcon aria-hidden="true" />
            {c.nousEcrire}
          </Link>
        </Button>
      </Bloc>
    </div>
  )
}
