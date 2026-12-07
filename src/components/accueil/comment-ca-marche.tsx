import { CalendarCheckIcon, ScanFaceIcon, SearchIcon } from "lucide-react"

import { getDictionnaire } from "@/i18n/serveur"

const DECOR = [
  { icone: SearchIcon, fond: "bg-sky" },
  { icone: ScanFaceIcon, fond: "bg-rose-soft" },
  { icone: CalendarCheckIcon, fond: "bg-mint" },
]

export async function CommentCaMarche() {
  const t = await getDictionnaire()
  const ETAPES = t.etapes.liste.map((e, i) => ({ ...e, ...DECOR[i] }))
  return (
    <section id="comment-ca-marche" aria-labelledby="titre-etapes" className="bg-card py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="surtitre">{t.etapes.surtitre}</p>
        <h2 id="titre-etapes" className="titre-section mt-2">
          {t.etapes.titre}
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {ETAPES.map((e, i) => (
            <li key={e.titre} className="apparition relative rounded-2xl border border-border bg-background p-6">
              <div className="flex items-center gap-3">
                <span className={`flex size-12 items-center justify-center rounded-2xl ${e.fond}`}>
                  <e.icone aria-hidden="true" className="size-6" />
                </span>
                <span className="text-[0.8125rem] font-bold text-muted-foreground">
                  {t.etapes.etape} {i + 1}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-bold">{e.titre}</h3>
              <p className="mt-1.5 text-muted-foreground">{e.texte}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
