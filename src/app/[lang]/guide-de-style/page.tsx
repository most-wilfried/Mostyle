import type { Metadata } from "next"

import { Portrait, type Cheveux, type Coiffure, type Teinte } from "@/components/illustrations/portrait"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export const metadata: Metadata = {
  title: "Guide de style",
  robots: { index: false, follow: false },
}

const COIFFURES: Coiffure[] = [
  "ras", "degrade", "waves", "afro-court", "twists-homme", "locks-homme", "tresses-plaquees",
  "box-braids", "afro-volume", "chignon", "vanilles", "tissage-lisse", "coupe-courte", "nattes-collees", "naturel-attache",
  "raie-cote", "undercut", "quiff", "coupe-texturee", "mi-longs-ondules", "carre", "longs-lisses", "boucles", "queue-de-cheval",
  "tresse-classique", "pixie", "frange",
]
const TEINTES: Teinte[] = ["ebene", "brune", "caramel", "miel", "doree", "claire"]
const CHEVEUX: Cheveux[] = ["noir", "brun", "chatain", "blond", "roux", "acajou"]

export default function GuideDeStyle() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <div>
        <p className="surtitre">Outil interne</p>
        <h1 className="titre-hero mt-2">Guide de style</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Les éléments de base de l&apos;interface, réunis pour les vérifier sur tous les écrans.</p>
      </div>

      <section className="space-y-4">
        <h2 className="titre-section">Couleurs</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {["background", "card", "primary", "secondary", "sky", "rose", "rose-soft", "mint", "border", "foreground", "muted-foreground", "accent-strong"].map((c) => (
            <div key={c} className="overflow-hidden rounded-lg border border-border bg-card">
              <div className="h-14" style={{ background: `var(--${c})` }} />
              <p className="px-3 py-2 text-[0.8125rem]">{c}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="titre-section">Boutons et badges</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Essayer une coiffure</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="rose">Rose</Button>
          <Button variant="outline">Contour</Button>
          <Button variant="ghost">Discret</Button>
          <Button variant="link">Lien</Button>
          <Button size="lg">Grand bouton</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="fixe">Prix fixe</Badge>
          <Badge variant="discutable">Discutable</Badge>
          <Badge variant="simulation">Simulation</Badge>
          <Badge variant="bientot">Bientôt</Badge>
          <Badge variant="exemple">Exemple</Badge>
          <Badge variant="secondary">Homme</Badge>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Une carte</CardTitle>
            <CardDescription>Arrondis de 20 px, ombre douce.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="exemple">Nom de la coiffure</Label>
            <Input id="exemple" placeholder="Ex. box braids" />
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="titre-section">Illustrations</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {COIFFURES.map((c, i) => (
            <figure key={c} className="overflow-hidden rounded-lg border border-border bg-card">
              <Portrait teinte={TEINTES[i % 6]} cheveux={i >= 15 ? CHEVEUX[i % 6] : "noir"} coiffure={c} fond={(["sky", "rose-soft", "mint", "primary"] as const)[i % 4]} barbe={c === "degrade"} className="aspect-[6/7] w-full" />
              <figcaption className="px-3 py-2 text-[0.8125rem]">{c}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  )
}
