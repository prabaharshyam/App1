import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const DIR = path.join(process.cwd(), "content", "blog");

export type Faq = { q: string; a: string };
export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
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
    description: String(data.description || ""),
    date: String(data.date || "2026-12-10"),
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
