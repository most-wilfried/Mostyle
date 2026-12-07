import { CalendarCheckIcon, ScanFaceIcon, SearchIcon } from "lucide-react"

const ETAPES = [
  {
    icone: SearchIcon,
    titre: "Choisir",
    texte: "Cherchez une coiffure par son nom, ou parcourez les modèles homme et femme.",
    fond: "bg-sky",
  },
  {
    icone: ScanFaceIcon,
    titre: "Essayer",
    texte: "Voyez le modèle sur votre visage, comparez l'avant et l'après, demandez d'autres idées.",
    fond: "bg-rose-soft",
  },
  {
    icone: CalendarCheckIcon,
    titre: "Réserver",
    texte: "Trouvez un professionnel qui réalise ce modèle, discutez du prix et choisissez le lieu.",
    fond: "bg-mint",
  },
]

export function CommentCaMarche() {
  return (
    <section id="comment-ca-marche" aria-labelledby="titre-etapes" className="bg-card py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="surtitre">Comment ça marche</p>
        <h2 id="titre-etapes" className="titre-section mt-2">
          Trois étapes, de l&apos;idée au rendez-vous
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {ETAPES.map((e, i) => (
            <li key={e.titre} className="apparition relative rounded-2xl border border-border bg-background p-6">
              <div className="flex items-center gap-3">
                <span className={`flex size-12 items-center justify-center rounded-2xl ${e.fond}`}>
                  <e.icone aria-hidden="true" className="size-6" />
                </span>
                <span className="text-[0.8125rem] font-bold text-muted-foreground">Étape {i + 1}</span>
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
