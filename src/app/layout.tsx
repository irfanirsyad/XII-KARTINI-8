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
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ui-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-archival-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "XII Kartini 8 — Class of 2026 | Arsip Kenangan Murid",
  description:
    "Arsip kenangan digital interaktif murid XII Kartini 8 — Class of 2026. Timeline perjalanan, galeri arsip, profil 36 murid, wall of memories, dan time capsule reuni.",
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
