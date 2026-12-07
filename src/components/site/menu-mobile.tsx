"use client"

import Link from "next/link"
import { MenuIcon } from "lucide-react"

import { Logo } from "@/components/marque/logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { NAVIGATION } from "@/lib/site"

export function MenuMobile() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Ouvrir le menu">
          <MenuIcon className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[86%] max-w-sm gap-0 bg-card p-0">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Logo />
        </div>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Liens vers les sections du site, connexion et inscription.</SheetDescription>
        <nav aria-label="Navigation mobile" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {NAVIGATION.map((lien) => (
              <li key={lien.href}>
                <SheetClose asChild>
                  <Link
                    href={lien.href}
                    className="flex min-h-12 items-center rounded-lg px-4 text-base font-medium hover:bg-muted"
                  >
                    {lien.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-2 border-t border-border p-4">
          <SheetClose asChild>
            <Button asChild variant="outline" size="lg">
              <Link href="/connexion">Connexion</Link>
            </Button>
          </SheetClose>
          <SheetClose asChild>
            <Button asChild size="lg">
              <Link href="/inscription">Inscription</Link>
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  )
}
