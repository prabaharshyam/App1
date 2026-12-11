import type { Metadata } from "next";
import Link from "next/link";
import BlogCover from "@/components/BlogCover";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Resume & Interview Guides for Job Seekers in India",
  description: "Practical guides on writing a resume that passes ATS, and answering interview questions like 'tell me about yourself' and 'strengths and weaknesses'.",
  alternates: { canonical: "/blog" },
};

export default function Page() {
  const posts = getAllPosts();
  return (
    <main>
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Blog</span></p>
          <h1>Career guides that <span className="em-accent">get to the point.</span></h1>
          <p className="lede">Resume advice and interview answers written for real job seekers in India, from campus placements to your next big move.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap">
          <div className="post-grid">
            {posts.map((p, i) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className={`post-card reveal${i === 0 ? " feature" : ""}`} data-d={String((i % 3) + 1)}>
                <BlogCover slug={p.slug} className="post-cover" />
                <span className="tag">{p.category}</span>
                <h3>{p.title}</h3>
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
