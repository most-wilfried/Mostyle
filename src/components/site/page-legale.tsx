import { getDictionnaire } from "@/i18n/serveur"

import { EnTetePage } from "./en-tete-page"

/* Pages légales : structure prête, contenu à faire valider par un juriste. */
export async function PageLegale({ page }: { page: "confidentialite" | "conditions" | "mentions" }) {
  const t = await getDictionnaire()
  const l = t.pages.legal
  const contenu = l[page]
  return (
    <>
      <EnTetePage surtitre={l.surtitre} titre={contenu.titre}>
        <p className="mt-4 inline-flex rounded-full bg-rose-soft px-3 py-1.5 text-[0.875rem] font-semibold text-rose-strong">{l.aCompleter}</p>
      </EnTetePage>
      <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10 sm:px-6">
        <p className="text-muted-foreground">{l.avertissement}</p>
        {contenu.sections.map((s) => (
          <section key={s.titre}>
            <h2 className="text-xl font-bold">{s.titre}</h2>
            <p className="mt-2 text-muted-foreground">{s.texte}</p>
          </section>
        ))}
      </div>
    </>
  )
}
