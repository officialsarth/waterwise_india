import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { site } from "@/config/site";
import { AuthProvider } from "@/context/auth";
import { colors } from "@/design/colors";

// Atkinson Hyperlegible was drawn for legibility, which suits a site that is mostly numbers.
const sans = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-sans",
});

function resolveMetadataBase(rawUrl: string | undefined): URL {
  const trimmed = rawUrl?.trim();
  if (trimmed) {
    const normalized = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    try {
      return new URL(normalized);
    } catch {
      // Fall through to default URL.
    }
  }
  return new URL("https://waterwise-india.vercel.app");
}

const metadataBase = resolveMetadataBase(site.url);

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: colors.primary.DEFAULT,
};

export const metadata: Metadata = {
  metadataBase,
  applicationName: site.name,
  title: {
    default: `${site.name}: water test analysis for India`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    title: `${site.name}: water test analysis for India`,
    description: site.description,
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}: water test analysis for India`,
    description: site.description,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={sans.variable}>
      <body className="flex min-h-screen flex-col bg-canvas font-sans text-base text-ink antialiased">
        <AuthProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2 focus:font-bold focus:text-primary"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
