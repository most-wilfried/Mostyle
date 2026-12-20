import { getDictionnaire } from "@/i18n/serveur"

export async function CommentCaMarche() {
  const t = await getDictionnaire()
  const ETAPES = t.etapes.liste
  return (
    <section id="comment-ca-marche" aria-labelledby="titre-etapes" className="bg-card py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="titre-etapes" className="titre-section">
          {t.etapes.titre}
        </h2>
        {/* Une liste numérotée simple, séparée par des filets : pas de cartes ni de pastilles. */}
        <ol className="mt-8 grid gap-x-10 md:grid-cols-3">
          {ETAPES.map((e, i) => (
            <li key={e.titre} className="apparition flex gap-4 border-t border-border py-6">
              <span className="text-3xl leading-none font-bold text-accent-strong tabular-nums" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl font-bold">
                  <span className="sr-only">
                    {t.etapes.etape} {i + 1} :{" "}
                  </span>
                  {e.titre}
                </h3>
                <p className="mt-1.5 text-muted-foreground">{e.texte}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
