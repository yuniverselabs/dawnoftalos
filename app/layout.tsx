import type { Metadata, Viewport } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { SITE_DESCRIPTION, SITE_INDEXING_ENABLED, SITE_NAME, SITE_URL, SOCIAL_IMAGE, absoluteUrl } from "@/config/site";
import { globalStructuredData } from "@/lib/structured-data";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Dawn of Talos editorial team" }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  manifest: "/manifest.webmanifest",
  alternates: { canonical: absoluteUrl("/"), types: { "application/rss+xml": absoluteUrl("/feed.xml") } },
  robots: SITE_INDEXING_ENABLED ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } } : { index: false, follow: false },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: absoluteUrl("/"), title: SITE_NAME, description: SITE_DESCRIPTION, images: [{ url: SOCIAL_IMAGE, width: 1200, height: 630, alt: "Dawn of Talos — clear intelligence on artificial intelligence" }] },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: SITE_DESCRIPTION, images: [SOCIAL_IMAGE] },
  formatDetection: { address: false, email: false, telephone: false },
};

export const viewport: Viewport = { themeColor: "#f6f7fb", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <JsonLd data={globalStructuredData()} />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
