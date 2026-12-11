import type { Metadata } from "next";
import Link from "next/link";
import BlogCover from "@/components/BlogCover";
import { notFound } from "next/navigation";
import { getAllPosts, getPost } from "@/lib/blog";
import { Faq, FinalCta, faqJsonLd } from "@/components/Sections";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) return {};
  return {
    title: { absolute: p.title.length > 50 ? p.title : `${p.title} | ${SITE_NAME}` },
    description: p.description,
    keywords: p.keywords,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.description, publishedTime: p.date, url: `/blog/${p.slug}` },
  };
}

const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) notFound();
  // The next 3 posts after this one (wrapping), so every post gets linked from others.
  const all = getAllPosts();
  const at = all.findIndex((x) => x.slug === p.slug);
  const related = all.length > 1 ? Array.from({ length: Math.min(3, all.length - 1) }, (_, k) => all[(at + 1 + k) % all.length]) : [];

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.description,
    datePublished: p.date,
    dateModified: p.date,
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.svg` } },
    mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: p.title, item: `${SITE_URL}/blog/${p.slug}` },
    ],
  };
  const ld = [article, crumbs, ...(p.faqs.length ? [faqJsonLd(p.faqs.map((f) => ({ q: f.q, a: f.a })))] : [])];

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="page-head" style={{ paddingBottom: 36 }}>
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <Link href="/blog">Blog</Link> / <span>{p.category}</span></p>
          <h1 style={{ maxWidth: "22ch" }}>{p.title}</h1>
          <p className="lede">{p.description}</p>
          <p className="hint mono" style={{ marginTop: 18 }}>{fmt(p.date)} · {p.readingTime} min read · By the {SITE_NAME} team</p>
          <BlogCover slug={p.slug} className="post-hero-cover" />
        </div>
      </section>
      <section style={{ paddingBottom: 80 }}>
        <div className="wrap article-wrap">
          <article className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
          <aside>
            {p.toc.length > 2 && (
              <nav aria-label="On this page">
                <p className="toc-title">On this page</p>
                <div className="toc">{p.toc.map((t) => <a key={t.id} href={`#${t.id}`}>{t.text}</a>)}</div>
              </nav>
            )}
            <div className="aside-cta">
              <h4>Is your resume ATS-ready?</h4>
              <p>Get a free score and the exact keywords you&apos;re missing.</p>
              <Link href="/ats-score-checker" className="btn btn-glow btn-sm">Check free</Link>
            </div>
          </aside>
        </div>
      </section>

      {p.faqs.length > 0 && (
        <section className="block bg-2 ruled" style={{ paddingBlock: 80 }}>
          <div className="wrap">
            <div className="head center"><h2>Quick <span className="em-accent">answers.</span></h2></div>
            <Faq items={p.faqs} />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="block" style={{ paddingBottom: 0 }}>
          <div className="wrap">
            <div className="head"><h2>Keep reading</h2></div>
            <div className="post-grid">
              {related.map((r) => (
                <Link key={r.slug} href={`/blog/${r.slug}`} className="post-card">
                  <BlogCover slug={r.slug} className="post-cover" />
                  <span className="tag">{r.category}</span>
                  <h3>{r.title}</h3>
                  <span className="meta"><span>{r.readingTime} min read</span></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <FinalCta title={<>Put this advice to work.</>} body="Build an ATS-friendly resume in minutes with the free CV Tweak builder." />
    </main>
  );
}
