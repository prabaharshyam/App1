import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./resume.css";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import Motion from "@/components/Motion";
import JsonLd from "@/components/JsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { PAGES, organizationLd, websiteLd } from "@/lib/seo";
import localFont from "next/font/local";

const display = localFont({
  src: [
    { path: "./fonts/cabinet-grotesk-500.woff2", weight: "500" },
    { path: "./fonts/cabinet-grotesk-700.woff2", weight: "700" },
    { path: "./fonts/cabinet-grotesk-800.woff2", weight: "800" },
  ],
  variable: "--font-cabinet",
  display: "swap",
});
const body = localFont({
  src: [
    { path: "./fonts/general-sans-400.woff2", weight: "400" },
    { path: "./fonts/general-sans-500.woff2", weight: "500" },
    { path: "./fonts/general-sans-600.woff2", weight: "600" },
    { path: "./fonts/general-sans-700.woff2", weight: "700" },
  ],
  variable: "--font-general",
  display: "swap",
});

// Brand wordmark only (the "CV Tweak" name next to the logo).
const brand = localFont({ src: [{ path: "./fonts/zodiak-700.woff2", weight: "700" }], variable: "--font-brand", display: "swap" });

const gsc = process.env.NEXT_PUBLIC_GSC_VERIFICATION; // Google Search Console "HTML tag" content value
const bing = process.env.NEXT_PUBLIC_BING_VERIFICATION; // Bing Webmaster Tools msvalidate.01 value

// Defaults only. Every public page sets its own title, description, canonical and
// social tags through pageMeta() in lib/seo.ts. Don't add a canonical here: it would
// be inherited by any page that forgets its own and point it at the homepage.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${PAGES.home.title} | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: PAGES.home.description,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  ...(gsc || bing ? { verification: { ...(gsc ? { google: gsc } : {}), ...(bing ? { other: { "msvalidate.01": bing } } : {}) } } : {}),
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable} ${brand.variable}`}>
      <head>
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </head>
      <body>
        <SiteNav />
        {children}
        <SiteFooter />
        <Motion />
      </body>
    </html>
  );
}
