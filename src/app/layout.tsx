import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { ViewTransition } from "react";
import {
  baseOpenGraph,
  SITE_DESCRIPTION,
  SITE_TITLE,
  TITLE_TEMPLATE,
} from "@/features/seo/metadata";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-plex-mono",
});

// No canonical here: it would be inherited by not-found pages. The homepage
// sets its own (src/app/(home)/page.tsx), as every other page does.
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: SITE_TITLE, template: TITLE_TEMPLATE },
  description: SITE_DESCRIPTION,
  openGraph: { ...baseOpenGraph, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="bg-surface text-ink flex min-h-full flex-col font-sans">
        {/* Cross-fades every client navigation, including dark ↔ light.
            Progressive enhancement: without browser support, pages swap. */}
        <ViewTransition default="page-fade">{children}</ViewTransition>
      </body>
    </html>
  );
}
