import type { Metadata } from "next";
import { PAGES, breadcrumbLd, metaFor, webAppLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Builder from "@/components/Builder";
import "../builder.css";

export const metadata: Metadata = metaFor(PAGES.builder);

// Static page: the builder reads ?template= and ?example= in the browser, so the HTML
// (and its <head> metadata) is the same for every visitor and crawler.
export default function Page() {
  return (
    <main>
      <JsonLd data={[webAppLd({ name: "CV Tweak Resume Builder", path: PAGES.builder.path, description: PAGES.builder.summary, features: ["Live A4 preview", "ATS-friendly templates", "Import a PDF or Word resume", "PDF and Word download, no watermark", "ATS score and AI rewrite", "Spotlight Coach"] }), breadcrumbLd([{ name: PAGES.builder.name, path: PAGES.builder.path }])]} />
      <Builder />
    </main>
  );
}
