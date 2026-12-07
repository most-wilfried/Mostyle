import { ChevronDownIcon } from "lucide-react"

import Link from "next/link"

import { QUESTIONS } from "@/data/questions"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export async function QuestionsFrequentes() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  return (
    <section id="questions" aria-labelledby="titre-questions" className="py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div>
          <p className="surtitre">{t.faq.surtitre}</p>
          <h2 id="titre-questions" className="titre-section mt-2">
            {t.faq.titre}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {t.faq.autre}{" "}
            <Link href={lien(langue, "/contact")} className="font-semibold text-accent-strong underline underline-offset-4">
              {t.faq.ecrire}
            </Link>
            .
          </p>
        </div>
        <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-soft">
          {QUESTIONS[langue].map((q) => (
            <details key={q.question} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-bold">
                {q.question}
                <ChevronDownIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-muted-foreground">{q.reponse}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
