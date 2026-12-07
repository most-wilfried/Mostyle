import type { ReactNode } from "react"

/* Haut de page commun aux pages secondaires. */
export function EnTetePage({ surtitre, titre, intro, children }: { surtitre?: string; titre: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden border-b border-border bg-gradient-to-br from-sky via-background to-rose-soft/60">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {surtitre && <p className="surtitre">{surtitre}</p>}
        <h1 className="titre-hero mt-2 max-w-3xl text-balance">{titre}</h1>
        {intro && <div className="mt-3 max-w-2xl text-lg text-muted-foreground">{intro}</div>}
        {children}
      </div>
    </div>
  )
}
