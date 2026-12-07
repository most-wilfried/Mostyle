import type { Metadata } from "next"

import { PageLegale } from "@/components/site/page-legale"
import { getDictionnaire } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).pages.legal.confidentialite.titre }
}

export default function Page() {
  return <PageLegale page="confidentialite" />
}
