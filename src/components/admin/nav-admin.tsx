"use client"

import { usePathname } from "next/navigation"
import { BadgeCheckIcon, BellIcon, LayoutDashboardIcon, MessageSquareWarningIcon, ScissorsIcon, ScrollTextIcon, ShieldCheckIcon, UsersIcon } from "lucide-react"

import { LienLocal, useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

/* Menu de l'administration : une rangée d'onglets, qui défile sur elle-même sur petit écran. */
export function NavAdmin() {
  const { t } = useLangue()
  const m = t.tableauDeBord.menu
  const chemin = (usePathname() ?? "").replace(/^\/(en|fr)(?=\/|$)/, "") || "/"
  const liens = [
    { href: "/admin", nom: m.vue, Icone: LayoutDashboardIcon },
    { href: "/admin/professionnels", nom: m.pros, Icone: ScissorsIcon },
    { href: "/admin/verifications", nom: m.verifications, Icone: BadgeCheckIcon },
    { href: "/admin/utilisateurs", nom: m.utilisateurs, Icone: UsersIcon },
    { href: "/admin/avis", nom: m.avis, Icone: MessageSquareWarningIcon },
    { href: "/admin/notifications", nom: m.notifications, Icone: BellIcon },
    { href: "/admin/journal", nom: m.journal, Icone: ScrollTextIcon },
    { href: "/admin/securite", nom: m.securite, Icone: ShieldCheckIcon },
  ]
  return (
    <nav aria-label={t.tableauDeBord.menuAria} className="border-b border-border bg-card">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
        {liens.map(({ href, nom, Icone }) => {
          const actif = href === "/admin" ? chemin === "/admin" : chemin.startsWith(href)
          return (
            <li key={href} className="shrink-0">
              <LienLocal
                href={href}
                aria-current={actif ? "page" : undefined}
                className={cn(
                  "flex min-h-12 items-center gap-2 border-b-2 px-3 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors",
                  actif ? "border-accent-strong text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <Icone aria-hidden="true" className="size-4" />
                {nom}
              </LienLocal>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
