import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BRAND, BRAND_COLORS } from "@/lib/brand";
import "./globals.css";

/* Editorial headings in Instrument Serif (one weight: hierarchy comes from size, not bold), interface text in Inter, figures in Plex Mono. */
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], style: ["normal", "italic"], weight: "400" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"] });

/**
 * Absolute links in previews need the public address. APP_URL wins when set; on Vercel without it, the project's
 * production domain (or this deployment's address) that Vercel provides; localhost only in development.
 */
function publicSiteUrl(): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && URL.canParse(configured)) return configured;
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelHost) return `https://${vercelHost}`;
  return "http://localhost:3000";
}
const siteUrl = publicSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${BRAND.name}: ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.supporting,
};

export const viewport: Viewport = { themeColor: BRAND_COLORS.background };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${instrument.variable} ${inter.variable} ${plexMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
          Skip to content
        </a>
        <MotionRoot>
          <SiteHeader />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter />
        </MotionRoot>
      </body>
    </html>
  );
}
