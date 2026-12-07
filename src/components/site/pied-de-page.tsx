import Link from "next/link"

import { Logo } from "@/components/marque/logo"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { piedDePage } from "@/lib/site"

export async function PiedDePage() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.3fr_2fr] lg:py-16">
        <div className="max-w-xs">
          <Link href={lien(langue, "/")} className="inline-flex min-h-11 items-center rounded-lg" aria-label={t.site.accueilAria}>
            <Logo />
          </Link>
          <p className="mt-3 text-[0.9375rem] text-muted-foreground">{t.site.phrase}</p>
          <div className="mt-5 flex gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-8 rounded-full bg-primary" />
            <span className="h-1.5 w-5 rounded-full bg-rose" />
            <span className="h-1.5 w-3 rounded-full bg-mint" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {piedDePage(t).map((colonne) => (
            <nav key={colonne.titre} aria-label={colonne.titre}>
              <h2 className="text-sm font-bold">{colonne.titre}</h2>
              <ul className="mt-1.5">
                {colonne.liens.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={lien(langue, l.href)}
                      className="inline-block py-2.5 text-[0.9375rem] leading-snug text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-5 text-[0.8125rem] text-muted-foreground sm:px-6">{t.site.copyright}</p>
      </div>
    </footer>
  )
}
