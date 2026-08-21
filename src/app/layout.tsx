import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "F2F Manager — Plateforme SaaS Face-to-Face Fundraising",
    template: "%s | F2F Manager",
  },
  description:
    "Pilotez la qualité de vos adhésions, pas juste le volume. Dashboard temps réel, Quality Engine, facturation automatique pour le fundraising terrain.",
  keywords: [
    "face to face",
    "fundraising",
    "F2F",
    "collecte terrain",
    "ONG",
    "adhésions",
    "quality engine",
    "attrition",
    "SaaS",
  ],
  authors: [{ name: "MS Conseils" }],
  creator: "MS Conseils",
  publisher: "MS Conseils",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "F2F Manager",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "F2F Manager",
    title: "F2F Manager — Plateforme SaaS Face-to-Face Fundraising",
    description:
      "La première plateforme qui combine gestion terrain, scoring qualité et pilotage financier pour les agences F2F et les ONG.",
  },
  twitter: {
    card: "summary_large_image",
    title: "F2F Manager",
    description: "Pilotez la qualité de vos adhésions, pas juste le volume.",
  },
  robots: {
    index: true,
    follow: true,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
}

export function generateViewport() {
  return {
    themeColor: "#2563eb",
    width: "device-width",
    initialScale: 1,
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Skip to main content — Accessibility */}
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>
        <div id="main-content">{children}</div>
        <ServiceWorkerRegistration />
      </body>
    </html>
  )
}

function ServiceWorkerRegistration() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
              navigator.serviceWorker.register('/sw.js').catch(() => {});
            });
          }
        `,
      }}
    />
  )
}
