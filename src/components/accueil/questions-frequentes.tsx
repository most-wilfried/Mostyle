import { ChevronDownIcon } from "lucide-react"

import { QUESTIONS } from "@/data/questions"

export function QuestionsFrequentes() {
  return (
    <section id="questions" aria-labelledby="titre-questions" className="py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div>
          <p className="surtitre">Questions fréquentes</p>
          <h2 id="titre-questions" className="titre-section mt-2">
            Ce que l&apos;on nous demande souvent
          </h2>
          <p className="mt-3 text-muted-foreground">
            Une autre question ?{" "}
            <a href="/contact" className="font-semibold text-accent-strong underline underline-offset-4">
              Écrivez-nous
            </a>
            .
          </p>
        </div>
        <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-soft">
          {QUESTIONS.map((q) => (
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
