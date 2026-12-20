import { Suspense } from "react"
import Link from "next/link"
import { BellIcon, ImagesIcon, SettingsIcon, UserRoundIcon } from "lucide-react"

import { Logo } from "@/components/marque/logo"
import { BoutonTheme } from "@/components/theme/bouton-theme"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { nombreNonLus } from "@/lib/messagerie"
import { utilisateurCourant, CHEMIN_ESPACE } from "@/lib/session"
import { navigation, type Lien } from "@/lib/site"

import { BoutonDeconnexion } from "./bouton-deconnexion"
import { ChoixLangue } from "./choix-langue"
import { MenuMobile } from "./menu-mobile"

export async function EnTete() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const liens = navigation(t)

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-3 focus:shadow-lift"
      >
        {t.site.allerAuContenu}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:h-[4.5rem] xl:gap-6">
        <Link href={lien(langue, "/")} className="-ml-1 flex min-h-11 shrink-0 items-center rounded-lg px-1" aria-label={t.site.accueilAria}>
          <Logo prioritaire />
        </Link>

        <nav aria-label={t.site.navPrincipale} className="hidden min-w-0 xl:block">
          <ul className="flex items-center gap-0.5">
            {/* « Accueil » est déjà le logo : on gagne la place pour les boutons du compte. */}
            {liens.filter((l) => l.href !== "/").map((l) => (
              <li key={l.href}>
                <Link
                  href={lien(langue, l.href)}
                  className="inline-flex min-h-11 items-center rounded-lg px-2 text-[0.9375rem] font-medium whitespace-nowrap text-foreground/85 transition-colors hover:bg-muted hover:text-foreground 2xl:px-2.5"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <div className="hidden items-center sm:flex">
            <ChoixLangue />
            <BoutonTheme />
          </div>
          <Suspense fallback={<BoutonsInvite liens={liens} />}>
            <ZoneCompte liens={liens} />
          </Suspense>
        </div>
      </div>
    </header>
  )
}

/* Visiteur non connecté (aussi affiché pendant la lecture de la session). */
async function BoutonsInvite({ liens }: { liens: Lien[] }) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  return (
    <>
      <Button asChild variant="ghost" className="hidden xl:inline-flex">
        <Link href={lien(langue, "/connexion")}>{t.site.connexion}</Link>
      </Button>
      <Button asChild size="sm" className="sm:h-11 sm:px-5">
        <Link href={lien(langue, "/inscription")}>{t.site.inscription}</Link>
      </Button>
      <MenuMobile liens={liens} />
    </>
  )
}

/* Lit la session (cookie vérifié côté serveur) : « Mon espace » et « Déconnexion » si connecté. */
async function ZoneCompte({ liens }: { liens: Lien[] }) {
  const u = await utilisateurCourant()
  if (!u) return <BoutonsInvite liens={liens} />
  const langue = await getLangue()
  const t = await getDictionnaire()
  const espace = CHEMIN_ESPACE[u.espace]
  const nonLus = await nombreNonLus(u.id)
  return (
    <>
      <BoutonDeconnexion icone className="hidden xl:inline-flex" />
      <Link href={lien(langue, "/compte")} aria-label={t.compte.titre} className="hidden size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-muted sm:flex">
        <SettingsIcon aria-hidden="true" className="size-5" />
      </Link>
      {/* Mes essais, visible sur tous les écrans : la personne retrouve ses essais en un geste. */}
      <Link
        href={lien(langue, "/essai/mes-essais")}
        aria-label={t.site.mesEssais}
        className="flex size-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-[0.9375rem] md:w-auto md:px-2.5 xl:w-11 xl:px-0 font-medium transition-colors hover:bg-muted"
      >
        <ImagesIcon aria-hidden="true" className="size-5" />
        <span aria-hidden="true" className="hidden md:inline xl:hidden">
          {t.site.mesEssais}
        </span>
      </Link>
      <Link
        href={lien(langue, "/messages")}
        aria-label={nonLus ? `${t.espace.messages} : ${nonLus} ${nonLus > 1 ? t.espace.nonLus : t.espace.nonLu}` : t.espace.messages}
        className="relative flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-muted"
      >
        <BellIcon aria-hidden="true" className="size-5" />
        {nonLus > 0 && (
          <span aria-hidden="true" className="absolute top-1 right-1 flex h-5 min-w-5 animate-in items-center justify-center rounded-full bg-accent-strong px-1 text-[0.6875rem] font-bold text-background duration-300 zoom-in-50">
            {nonLus > 99 ? "99+" : nonLus}
          </span>
        )}
      </Link>
      <Button asChild size="sm" className="sm:h-11 sm:px-5">
        <Link href={lien(langue, espace)}>
          <UserRoundIcon aria-hidden="true" />
          <span className="hidden max-w-[9rem] truncate min-[400px]:inline">{t.site.monEspace}</span>
          <span className="sr-only min-[400px]:hidden">{t.site.monEspace}</span>
        </Link>
      </Button>
      <MenuMobile liens={liens} compte={{ prenom: u.prenom, espace }} />
    </>
  )
}
