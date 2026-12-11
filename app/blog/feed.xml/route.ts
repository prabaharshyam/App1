import { getAllPosts } from "@/lib/blog";
import { SITE_NAME } from "@/lib/site";
import { abs } from "@/lib/seo";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rfc822 = (d: string) => new Date(`${d}T00:00:00+05:30`).toUTCString();

/** RSS feed of the blog, for feed readers and answer engines that discover new posts by feed. */
export function GET() {
  const posts = getAllPosts();
  const items = posts
    .map((p) => `    <item>\n      <title>${esc(p.title)}</title>\n      <link>${abs(`/blog/${p.slug}`)}</link>\n      <guid isPermaLink="true">${abs(`/blog/${p.slug}`)}</guid>\n      <description>${esc(p.description)}</description>\n      <category>${esc(p.category)}</category>\n      <pubDate>${rfc822(p.date)}</pubDate>\n    </item>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE_NAME} blog</title>
    <link>${abs("/blog")}</link>
    <atom:link href="${abs("/blog/feed.xml")}" rel="self" type="application/rss+xml" />
    <description>Resume and interview guides for job seekers in India.</description>
    <language>en-IN</language>
    ${posts.length ? `<lastBuildDate>${rfc822(posts.map((p) => p.updated || p.date).sort().pop()!)}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
