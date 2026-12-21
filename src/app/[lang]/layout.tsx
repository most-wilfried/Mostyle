import type { Metadata, Viewport } from "next"
import { Suspense } from "react"
import { Plus_Jakarta_Sans } from "next/font/google"

import { EnTete } from "@/components/site/en-tete"
import { PiedDePage } from "@/components/site/pied-de-page"
import { Assistant } from "@/components/assistant/assistant"
import { FournisseurJaimes } from "@/components/coiffures/jaimes"
import { FournisseurLangue } from "@/i18n/client"
import { LANGUES } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { ScriptEnLigne } from "@/components/site/script-en-ligne"
import { GardienTheme } from "@/components/theme/gardien-theme"
import { MesureAudience } from "@/components/site/mesure-audience"
import { EnregistrementPwa } from "@/components/pwa/enregistrement"
import { SCRIPT_THEME } from "@/components/theme/script-theme"

import "../globals.css"

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
})

export function generateStaticParams() {
  return LANGUES.map((lang) => ({ lang }))
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionnaire()
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: t.meta.titre, template: "%s · Mostyle" },
    description: t.meta.description,
    applicationName: "Mostyle",
    appleWebApp: { capable: true, title: "Mostyle", statusBarStyle: "default" },
    openGraph: {
      type: "website",
      locale: t.meta.locale,
      siteName: "Mostyle",
      title: t.meta.titre,
      description: t.meta.description,
    },
    twitter: { card: "summary_large_image" },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafcfe" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1824" },
  ],
}

export default async function RacineLangue({ children }: LayoutProps<"/[lang]">) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  return (
    <html lang={langue} className={`${jakarta.variable} h-full`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <ScriptEnLigne html={SCRIPT_THEME} />
      </head>
      <body className="flex min-h-full flex-col">
        <GardienTheme />
        <EnregistrementPwa />
        <Suspense fallback={null}>
          <MesureAudience />
        </Suspense>
        <FournisseurLangue langue={langue} t={t}>
          <FournisseurJaimes>
          <EnTete />
          <main id="contenu" className="flex flex-1 flex-col">
            {children}
          </main>
          <PiedDePage />
          <Assistant />
          </FournisseurJaimes>
        </FournisseurLangue>
      </body>
    </html>
  )
}
