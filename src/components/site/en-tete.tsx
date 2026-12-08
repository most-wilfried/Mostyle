import { Suspense } from "react"
import Link from "next/link"
import { UserRoundIcon } from "lucide-react"

import { Logo } from "@/components/marque/logo"
import { BoutonTheme } from "@/components/theme/bouton-theme"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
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
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[4.5rem]">
        <Link href={lien(langue, "/")} className="-ml-1 flex min-h-11 items-center rounded-lg px-1" aria-label={t.site.accueilAria}>
          <Logo prioritaire />
        </Link>

        <nav aria-label={t.site.navPrincipale} className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {liens.map((l) => (
              <li key={l.href}>
                <Link
                  href={lien(langue, l.href)}
                  className="inline-flex min-h-11 items-center rounded-lg px-2.5 text-[0.9375rem] font-medium whitespace-nowrap text-foreground/85 transition-colors hover:bg-muted hover:text-foreground"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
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
  return (
    <>
      <BoutonDeconnexion className="hidden xl:inline-flex" />
      <Button asChild size="sm" className="sm:h-11 sm:px-5">
        <Link href={lien(langue, espace)}>
          <UserRoundIcon aria-hidden="true" />
          <span className="max-w-[9rem] truncate">{t.site.monEspace}</span>
        </Link>
      </Button>
      <MenuMobile liens={liens} compte={{ prenom: u.prenom, espace }} />
    </>
  )
}
