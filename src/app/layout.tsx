import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"

import { EnTete } from "@/components/site/en-tete"
import { PiedDePage } from "@/components/site/pied-de-page"
import { SITE } from "@/lib/site"

import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Mostyle — Voyez la coiffure sur vous avant de la faire",
    template: "%s · Mostyle",
  },
  description: SITE.description,
  applicationName: "Mostyle",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Mostyle",
    title: "Mostyle — Voyez la coiffure sur vous avant de la faire",
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = {
  themeColor: "#e1f0f9",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${jakarta.variable} h-full`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <EnTete />
        <main id="contenu" className="flex flex-1 flex-col">
          {children}
        </main>
        <PiedDePage />
      </body>
    </html>
  )
}
