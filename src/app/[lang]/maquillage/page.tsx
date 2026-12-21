import type { Metadata } from "next"

import { CatalogueBeaute } from "@/components/catalogue/catalogue-beaute"
import { getDictionnaire } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getDictionnaire()).pages.beaute.maquillage
  return { title: p.titreMeta, description: p.descriptionMeta }
}

export default function PageMaquillage() {
  return <CatalogueBeaute categorie="maquillage" />
}
