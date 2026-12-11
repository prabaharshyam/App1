import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { EXAMPLES } from "@/lib/examples";
import { LEGAL_UPDATED_ISO } from "@/components/LegalPage";
import { PAGES, PAGES_UPDATED, abs } from "@/lib/seo";

type Freq = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
const d = (s: string) => s; // YYYY-MM-DD, written as-is (no time-zone shift)

// lastModified uses real content dates (not the build time), so search engines can trust it.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const newestPost = posts.map((p) => p.updated || p.date).sort().pop() || PAGES_UPDATED;
  const latest = (a: string, b: string) => (a > b ? a : b);

  const pages: [keyof typeof PAGES, Freq, number, string?][] = [
    ["home", "weekly", 1, latest(PAGES_UPDATED, newestPost)],
    ["builder", "weekly", 0.95],
    ["ats", "weekly", 0.95],
    ["templates", "monthly", 0.9],
    ["examples", "monthly", 0.9],
    ["jobs", "daily", 0.85],
    ["interview", "monthly", 0.85],
    ["linkedin", "monthly", 0.85],
    ["tracker", "monthly", 0.8],
    ["blog", "weekly", 0.8, latest(PAGES_UPDATED, newestPost)],
    ["pricing", "monthly", 0.6],
    ["contact", "yearly", 0.3],
    ["terms", "yearly", 0.2, LEGAL_UPDATED_ISO],
    ["refund", "yearly", 0.2, LEGAL_UPDATED_ISO],
    ["shipping", "yearly", 0.2, LEGAL_UPDATED_ISO],
    ["privacy", "yearly", 0.2],
  ];
  return [
    ...pages.map(([k, changeFrequency, priority, date]) => ({ url: abs(PAGES[k].path), lastModified: d(date || PAGES_UPDATED), changeFrequency, priority })),
    ...EXAMPLES.map((e) => ({ url: abs(`/resume-examples/${e.slug}`), lastModified: d(PAGES_UPDATED), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...posts.map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: d(p.updated || p.date), changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
