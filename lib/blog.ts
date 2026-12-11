import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const DIR = path.join(process.cwd(), "content", "blog");

export type Faq = { q: string; a: string };
export type PostMeta = {
  slug: string;
  title: string;
  /** Shorter <title> for search results (≤ 49 chars); the H1 keeps `title`. */
  seoTitle?: string;
  description: string;
  date: string;
  /** Last meaningful edit (YYYY-MM-DD). Drives dateModified and the sitemap. */
  updated?: string;
  category: string;
  primaryKeyword: string;
  keywords: string[];
  readingTime: number;
  faqs: Faq[];
};
export type Post = PostMeta & { html: string; toc: { id: string; text: string }[] };

const slugify = (s: string) =>
  s.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function readMeta(slug: string, data: Record<string, unknown>): PostMeta {
  return {
    slug,
    title: String(data.title || slug),
    ...(data.seoTitle ? { seoTitle: String(data.seoTitle) } : {}),
    description: String(data.description || ""),
    date: String(data.date || "2026-12-10"),
    ...(data.updated ? { updated: String(data.updated) } : {}),
    category: String(data.category || "Resume"),
    primaryKeyword: String(data.primaryKeyword || ""),
    keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
    readingTime: Number(data.readingTime || 8),
    faqs: Array.isArray(data.faqs) ? (data.faqs as Faq[]).map((f) => ({ q: String(f.q), a: String(f.a) })) : [],
  };
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      const { data } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
      return readMeta(slug, data);
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

/** The post body as Markdown (for /llms-full.txt). */
export function getPostMarkdown(slug: string): string {
  const file = path.join(DIR, `${slug}.md`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return "";
  return matter(fs.readFileSync(file, "utf8")).content.trim();
}

export function getPost(slug: string): Post | null {
  const file = path.join(DIR, `${slug}.md`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const toc: Post["toc"] = [];
  const seen = new Map<string, number>();
  let html = marked.parse(content, { async: false }) as string;
  html = html.replace(/<h([23])>(.*?)<\/h\1>/g, (_m, level: string, inner: string) => {
    let id = slugify(inner) || "section";
    const n = seen.get(id) || 0;
    seen.set(id, n + 1);
    if (n) id = `${id}-${n}`;
    if (level === "2") toc.push({ id, text: inner.replace(/<[^>]+>/g, "") });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
  // Internal links stay in-tab; external links open safely in a new tab.
  html = html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"');
  return { ...readMeta(slug, data), html, toc };
}
