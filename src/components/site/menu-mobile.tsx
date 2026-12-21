"use client"

import { Suspense } from "react"
import { usePathname } from "next/navigation"
import { ArrowRightIcon, MenuIcon } from "lucide-react"

import { Logo } from "@/components/marque/logo"
import { BoutonInstaller } from "@/components/pwa/bouton-installer"
import { BoutonTheme } from "@/components/theme/bouton-theme"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { LienLocal, useLangue } from "@/i18n/client"
import { cheminSansLangue } from "@/i18n/config"
import { cn } from "@/lib/utils"
import type { Lien } from "@/lib/site"

import { BoutonDeconnexion } from "./bouton-deconnexion"
import { ChoixLangue } from "./choix-langue"

/*
 * Entrée de chaque élément : il glisse depuis la droite, l'un après l'autre.
 * Sortie : tous repartent ensemble, un peu plus vite, pendant que le panneau se ferme.
 */
const ENTREE = "animate-in fade-in-0 slide-in-from-right-6 [animation-fill-mode:both] duration-500 ease-(--ease-douce)"
const SORTIE = "group-data-[state=closed]/menu:animate-out group-data-[state=closed]/menu:fade-out-0 group-data-[state=closed]/menu:slide-out-to-right-6 group-data-[state=closed]/menu:duration-200 group-data-[state=closed]/menu:[animation-delay:0ms]"
const delai = (i: number) => ({ animationDelay: `${120 + i * 55}ms` })

export function MenuMobile({ liens, compte }: { liens: Lien[]; compte?: { prenom: string; espace: string } }) {
  const { t } = useLangue()
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="xl:hidden" aria-label={t.site.ouvrirMenu}>
          <MenuIcon className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="group/menu w-[86%] max-w-sm gap-0 bg-card p-0 duration-300 ease-(--ease-douce)">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Logo />
        </div>
        <SheetTitle className="sr-only">{t.site.menu}</SheetTitle>
        <SheetDescription className="sr-only">{t.site.menuDescription}</SheetDescription>
        <nav aria-label={t.site.navMobile} className="flex-1 overflow-y-auto px-3 py-4">
          <Suspense fallback={<ListeLiens liens={liens} chemin={null} />}>
            <ListeLiensActive liens={liens} />
          </Suspense>
          <p className={cn("mt-6 px-4 text-[0.8125rem] font-bold text-muted-foreground", ENTREE, SORTIE)} style={delai(liens.length)}>
            {t.site.reglages}
          </p>
          <div className={cn("mt-1 flex flex-col", ENTREE, SORTIE)} style={delai(liens.length + 1)}>
            <ChoixLangue avecTexte className="h-12 px-4 font-medium" />
            <BoutonTheme avecTexte className="h-12 px-4 font-medium" />
            <BoutonInstaller variant="ghost" className="h-12 justify-start px-4 font-medium" />
          </div>
        </nav>
        <div className={cn("flex flex-col gap-2 border-t border-border p-4", ENTREE, SORTIE)} style={delai(liens.length + 2)}>
          {compte ? (
            <>
              <SheetClose asChild>
                <Button asChild size="lg">
                  <LienLocal href={compte.espace}>
                    {t.site.monEspace} · {compte.prenom}
                  </LienLocal>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button asChild variant="outline" size="lg">
                  <LienLocal href="/essai/mes-essais">{t.site.mesEssais}</LienLocal>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button asChild variant="outline" size="lg">
                  <LienLocal href="/compte">{t.compte.titre}</LienLocal>
                </Button>
              </SheetClose>
              <BoutonDeconnexion variant="ghost" size="lg" className="w-full" />
            </>
          ) : (
            <>
              <SheetClose asChild>
                <Button asChild variant="outline" size="lg">
                  <LienLocal href="/connexion">{t.site.connexion}</LienLocal>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button asChild size="lg">
                  <LienLocal href="/inscription">{t.site.inscription}</LienLocal>
                </Button>
              </SheetClose>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

/* Lit l'adresse courante (pour marquer la page active) : isolé dans un Suspense,
   car cette lecture n'est pas possible pendant le pré-rendu des pages dynamiques. */
function ListeLiensActive({ liens }: { liens: Lien[] }) {
  return <ListeLiens liens={liens} chemin={cheminSansLangue(usePathname())} />
}

function ListeLiens({ liens, chemin }: { liens: Lien[]; chemin: string | null }) {
  return (
    <ul className="flex flex-col gap-2">
      {liens.map((l, i) => {
        const actif = !l.href.includes("#") && l.href === chemin
        return (
          <li key={l.href} className={cn(ENTREE, SORTIE)} style={delai(i)}>
            <SheetClose asChild>
              <LienLocal
                href={l.href}
                aria-current={actif ? "page" : undefined}
                className={cn(
                  "group/lien flex min-h-12 items-center justify-between rounded-full border px-5 text-base font-medium transition-[background-color,border-color,transform] duration-200 active:scale-[0.98]",
                  actif ? "border-accent-strong bg-sky" : "border-border bg-card hover:border-input hover:bg-muted",
                )}
              >
                {l.label}
                <ArrowRightIcon aria-hidden="true" className="size-4 text-muted-foreground transition-transform duration-200 group-hover/lien:translate-x-0.5" />
              </LienLocal>
            </SheetClose>
          </li>
        )
      })}
    </ul>
  )
}
