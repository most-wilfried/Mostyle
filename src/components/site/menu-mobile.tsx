"use client"

import { MenuIcon } from "lucide-react"

import { Logo } from "@/components/marque/logo"
import { BoutonTheme } from "@/components/theme/bouton-theme"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { LienLocal, useLangue } from "@/i18n/client"
import type { Lien } from "@/lib/site"

import { ChoixLangue } from "./choix-langue"

export function MenuMobile({ liens }: { liens: Lien[] }) {
  const { t } = useLangue()
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="xl:hidden" aria-label={t.site.ouvrirMenu}>
          <MenuIcon className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[86%] max-w-sm gap-0 bg-card p-0">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Logo />
        </div>
        <SheetTitle className="sr-only">{t.site.menu}</SheetTitle>
        <SheetDescription className="sr-only">{t.site.menuDescription}</SheetDescription>
        <nav aria-label={t.site.navMobile} className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {liens.map((l) => (
              <li key={l.href}>
                <SheetClose asChild>
                  <LienLocal href={l.href} className="flex min-h-12 items-center rounded-lg px-4 text-base font-medium hover:bg-muted">
                    {l.label}
                  </LienLocal>
                </SheetClose>
              </li>
            ))}
          </ul>
          <p className="mt-5 px-4 text-[0.8125rem] font-bold text-muted-foreground">{t.site.reglages}</p>
          <div className="mt-1 flex flex-col">
            <ChoixLangue avecTexte className="h-12 px-4 font-medium" />
            <BoutonTheme avecTexte className="h-12 px-4 font-medium" />
          </div>
        </nav>
        <div className="flex flex-col gap-2 border-t border-border p-4">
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
        </div>
      </SheetContent>
    </Sheet>
  )
}
