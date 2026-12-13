import type { Metadata, Viewport } from "next";
import { Fraunces, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
  variable: "--font-display-serif",
  display: "swap",
  preload: false,
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-ui-sans",
  display: "swap",
  preload: true,
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-archival-mono",
  display: "swap",
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://xii-kartini-8.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "XII Kartini 8 — Class of 2026 | Arsip Kenangan Murid",
  description:
    "Arsip kenangan digital interaktif murid XII Kartini 8 — Class of 2026. Timeline perjalanan, galeri arsip, profil 36 murid, wall of memories, dan time capsule reuni.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "XII Kartini 8 — Class of 2026 | Arsip Kenangan Murid",
    description:
      "Arsip kenangan digital interaktif murid XII Kartini 8 — Class of 2026. Timeline perjalanan, galeri arsip, profil 36 murid, wall of memories, dan time capsule reuni.",
    url: "/",
    siteName: "XII Kartini 8 — Class of 2026",
    locale: "id_ID",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${fraunces.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="antialiased selection:bg-orange-500/20 dark:selection:bg-amber-400/25">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
