import type { ReactNode } from "react"

/*
 * Haut de page commun aux pages secondaires.
 * Le sur-titre n'est utilisé que s'il apporte une information (nom du salon, espace).
 */
export function EnTetePage({ surtitre, titre, intro, children }: { surtitre?: string; titre: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-b border-border bg-sky/40">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {surtitre && <p className="surtitre">{surtitre}</p>}
        <h1 className={`titre-page max-w-3xl ${surtitre ? "mt-2" : ""}`}>{titre}</h1>
        {intro && <div className="mt-3 max-w-2xl text-lg text-muted-foreground">{intro}</div>}
        {children}
      </div>
    </div>
  )
}
