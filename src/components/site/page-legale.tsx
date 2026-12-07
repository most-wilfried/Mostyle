import { EnTetePage } from "./en-tete-page"

/* Pages légales : structure prête, contenu à faire valider par un juriste. */
export function PageLegale({ titre, sections }: { titre: string; sections: { titre: string; texte: string }[] }) {
  return (
    <>
      <EnTetePage surtitre="Informations" titre={titre}>
        <p className="mt-4 inline-flex rounded-full bg-rose-soft px-3 py-1.5 text-[0.875rem] font-semibold text-rose-strong">À compléter</p>
      </EnTetePage>
      <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10 sm:px-6">
        <p className="text-muted-foreground">
          Cette page sera rédigée et validée par un juriste avant l&apos;ouverture au public, notamment au regard de la loi camerounaise n° 2024/017 sur les données personnelles.
        </p>
        {sections.map((s) => (
          <section key={s.titre}>
            <h2 className="text-xl font-bold">{s.titre}</h2>
            <p className="mt-2 text-muted-foreground">{s.texte}</p>
          </section>
        ))}
      </div>
    </>
  )
}
