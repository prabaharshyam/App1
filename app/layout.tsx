import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./resume.css";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import Motion from "@/components/Motion";
import { SITE_NAME, SITE_URL } from "@/lib/site";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Free Resume Builder & ATS Score Checker | CV Tweak", template: "%s | CV Tweak" },
  description:
    "Build an ATS-friendly resume online for free. Pick a template, see your ATS score as you type, and download a clean PDF. Made for job seekers in India.",
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
  };
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable} ${brand.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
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
