import type { Metadata } from "next";
import { PAGES, breadcrumbLd, itemListLd, metaFor } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import BlogCover from "@/components/BlogCover";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = metaFor(PAGES.blog);

export default function Page() {
  const posts = getAllPosts();
  // After the full-width feature, the first few cards go two-up so the three-up rows end even (no orphan card).
  const rest = posts.length - 1;
  const wide = rest % 3 === 1 && rest >= 4 ? 4 : rest % 3 === 2 ? 2 : 0;
  return (
    <main>
      <JsonLd data={[breadcrumbLd([{ name: PAGES.blog.name, path: PAGES.blog.path }]), itemListLd("CV Tweak career guides", posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}` })))]} />
      <section className="page-head blog-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Blog</span></p>
          <h1>Resume and interview guides that <span className="em-accent">get to the point.</span></h1>
          <p className="lede">The CV Tweak blog has practical resume advice and interview answers for job seekers in India, from campus placements to your next big move.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap">
          <div className="post-grid blog-index">
            {posts.map((p, i) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className={`post-card reveal${i === 0 ? " feature" : i <= wide ? " wide" : ""}`} data-d={String((i % 3) + 1)}>
                <BlogCover slug={p.slug} className="post-cover" />
                <span className="tag">{p.category}</span>
                <h2>{p.title}</h2>
                <p>{p.description}</p>
                <span className="meta"><span>{p.readingTime} min read</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
