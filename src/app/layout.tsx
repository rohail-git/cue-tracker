import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Cue — Unified Media Tracker",
    template: "%s | Cue",
  },
  description: "Track movies, shows, games, comics, manga, and novels in one unified queue. Atomic units, smart containers, cross-media progress.",
  keywords: ["media tracker", "movies", "tv shows", "games", "comics", "manga", "novels", "anime", "queue", "backlog"],
  authors: [{ name: "Cue" }],
  creator: "Cue",
  publisher: "Cue",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://cue.app",
    title: "Cue — Unified Media Tracker",
    description: "Track movies, shows, games, comics, manga, and novels in one unified queue.",
    siteName: "Cue",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cue — Unified Media Tracker",
    description: "Track movies, shows, games, comics, manga, and novels in one unified queue.",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://image.tmdb.org" />
        <link rel="preconnect" href="https://api.anilist.co" />
        <link rel="preconnect" href="https://api.mangadex.org" />
      </head>
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        {children}
      </body>
    </html>
  );
}