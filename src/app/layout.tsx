import "./globals.css";
import { draftMode } from 'next/headers'
import { VisualEditing } from 'next-sanity/visual-editing'
import { DisableDraftMode } from './components/disable-draft-mode'
import { SanityLive } from '@/sanity/lib/live'
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider } from "./components/theme-provider";
import { Footer } from "./components/footer";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  // ── Core ──────────────────────────────────────────────────────────────────
  // IMPORTANT: Replace this with your real production domain once deployed.
  // Next.js uses metadataBase to resolve relative OG image URLs.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://spilledcode.vercel.app"
  ),
  alternates: { canonical: "/" },
  title: { default: "Byron Mandela", template: "%s | Byron Mandela" },
  description:
    "Software dev and writer. Building products, shipping code, and sharing ideas",
  keywords: ["Byron Mandela", "software engineer", "portfolio", "writing", "spilledcode"],

  // ── Open Graph (Facebook, LinkedIn, iMessage, Slack, etc.) ────────────────
  // The opengraph-image.png placed at app/opengraph-image.png is automatically
  // picked up by Next.js as the OG image for the root route. The fields below
  // supply the title, description, and site name shown in link previews.
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Byron Mandela",
    title: "Byron Mandela",
    description:
      "Software dev and writer. Building products, shipping code, and sharing ideas",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Byron Mandela — engineer and writer",
      },
    ],
  },

  // ── Twitter / X Card ──────────────────────────────────────────────────────
  // "summary_large_image" renders the banner-style card with a big image.
  // The twitter-image.png at app/twitter-image.png is also auto-picked-up,
  // but we include the explicit fields so the description appears correctly.
  twitter: {
    card: "summary_large_image",
    title: "Byron Mandela",
    description:
      "Software dev and writer. Building products, shipping code, and sharing ideas",
    images: ["/twitter-image.png"],
  },

  // ── Robots ────────────────────────────────────────────────────────────────
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground font-[family-name:var(--font-poppins)]">
        
        {/* Keep your layout pristine and script-free */}
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex flex-col min-h-screen">
            <main className="translate-none rotate-none scale-none">
              {children}
              <Footer />
            </main>
            <Analytics />
          </div>
        </ThemeProvider>

        {/* 🚀 MOVE THESE HERE: Outside of layout wrappers & Theme Providers */}
        <SanityLive />

        {(await draftMode()).isEnabled && (
          <>
            <DisableDraftMode />
            <VisualEditing />
          </>
        )}
        
      </body>
    </html>
  );
}

