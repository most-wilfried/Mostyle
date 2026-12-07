import Link from "next/link"

import { Logo } from "@/components/marque/logo"
import { Button } from "@/components/ui/button"
import { NAVIGATION } from "@/lib/site"

import { MenuMobile } from "./menu-mobile"

export function EnTete() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-3 focus:shadow-lift"
      >
        Aller au contenu
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[4.5rem]">
        <Link href="/" className="-ml-1 flex min-h-11 items-center rounded-lg px-1" aria-label="Mostyle, accueil">
          <Logo prioritaire />
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAVIGATION.map((lien) => (
              <li key={lien.href}>
                <Link
                  href={lien.href}
                  className="inline-flex min-h-11 items-center rounded-lg px-3 text-[0.9375rem] font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-foreground"
                >
                  {lien.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden lg:inline-flex">
            <Link href="/connexion">Connexion</Link>
          </Button>
          <Button asChild size="sm" className="sm:h-11 sm:px-5">
            <Link href="/inscription">Inscription</Link>
          </Button>
          <MenuMobile />
        </div>
      </div>
    </header>
  )
}
