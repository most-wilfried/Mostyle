import Link from "next/link"

import { Portrait } from "@/components/illustrations/portrait"
import { Button } from "@/components/ui/button"

export default function PageIntrouvable() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Portrait teinte="brune" coiffure="afro-court" fond="rose-soft" className="size-36 rounded-3xl shadow-soft" />
      <h1 className="titre-section mt-6">Cette page n&apos;existe pas</h1>
      <p className="mt-2 text-muted-foreground">Le lien est peut-être ancien, ou l&apos;adresse contient une faute.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Retour à l&apos;accueil</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/coiffures">Voir les coiffures</Link>
        </Button>
      </div>
    </div>
  )
}
