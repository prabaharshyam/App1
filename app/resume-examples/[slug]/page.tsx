import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ScaledResume from "@/components/ScaledResume";
import { Arrow, Check, Cross, Gauge } from "@/components/Icons";
import { Faq, FinalCta, faqJsonLd } from "@/components/Sections";
import { EXAMPLES, getExample, type RoleExample } from "@/lib/examples";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import "../../builder.css";

const GUIDES = [
  { href: "/blog/resume-summary-examples", label: "Resume summary examples" },
  { href: "/blog/skills-to-put-on-resume", label: "Skills to put on a resume" },
  { href: "/blog/resume-headline-examples", label: "Resume headline examples" },
];
const FRESHER_GUIDES = [
  { href: "/blog/resume-format-for-freshers", label: "Resume format for freshers" },
  { href: "/blog/career-objective-for-freshers", label: "Career objective for freshers" },
  { href: "/blog/skills-to-put-on-resume", label: "Skills to put on a resume" },
];

export function generateStaticParams() {
  return EXAMPLES.map((e) => ({ slug: e.slug }));
}

// Shorter names for titles, where the on-page role label is long.
const TITLE_ROLE: Record<string, string> = { fresher: "Engineering Fresher", "project-manager": "IT Project Manager", "store-manager": "Retail Store Manager" };

/** "<Role> Resume Example & Format", trimmed to fit 60 characters with the brand. Fresher pages skip
 *  "Format" because /blog/resume-format-for-freshers owns "resume format for freshers". */
function exampleTitle(e: RoleExample) {
  const role = TITLE_ROLE[e.slug] || e.role;
  const long = `${role} Resume Example & Format`;
  return e.slug.includes("fresher") || long.length > 48 ? `${role} Resume Example` : long;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = getExample((await params).slug);
  if (!e) return {};
  const role = (TITLE_ROLE[e.slug] || e.role).toLowerCase();
  return pageMeta({
    title: exampleTitle(e),
    description: `${TITLE_ROLE[e.slug] || e.role} resume example for India: a ready-to-edit sample, the skills recruiters search for and stronger bullet points. Free.`,
    path: `/resume-examples/${e.slug}`,
    ownImage: true,
    keywords: [`${role} resume`, `${role} resume example`, `${role} resume sample`, `${role} cv`, ...(e.slug.includes("fresher") ? [] : [`${role} resume format`])],
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const e = getExample((await params).slug);
  if (!e) notFound();
  // The next 6 examples after this one (wrapping), so every example page gets linked from others.
  const i = EXAMPLES.findIndex((x) => x.slug === e.slug);
  const others = Array.from({ length: 6 }, (_, k) => EXAMPLES[(i + 1 + k) % EXAMPLES.length]);
  const guides = e.slug.includes("fresher") ? FRESHER_GUIDES : GUIDES;
  const crumbs = breadcrumbLd([{ name: "Resume examples", path: "/resume-examples" }, { name: `${e.role} resume example`, path: `/resume-examples/${e.slug}` }]);
  return (
    <main>
      <JsonLd data={[crumbs, faqJsonLd(e.faqs)]} />
      <section className="page-head" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <Link href="/resume-examples">Resume examples</Link> / <span>{e.role}</span></p>
          <h1>{e.role} resume <span className="em-accent">example.</span></h1>
          <p className="lede">{e.intro}</p>
          <div className="ex-cta">
            <Link href={`/resume-builder?example=${e.slug}`} className="btn btn-accent btn-lg">Edit this example <Arrow /></Link>
            <Link href="/ats-score-checker" className="btn btn-ghost btn-lg"><Gauge /> Check my resume</Link>
          </div>
          <p className="hint" style={{ marginTop: 12 }}>Best for: {e.level}. Opens as a new copy, so your own resume stays as it is.</p>
        </div>
      </section>

      <section style={{ paddingBottom: 80 }}>
        <div className="wrap ex-layout">
          <div className="ex-doc">
            <ScaledResume resume={e.resume} template={e.template} />
            <p className="hint">Fictional example. Names, companies and numbers are made up.</p>
          </div>
          <div className="ex-guide">
            <div className="ex-block">
              <h2>Summary</h2>
              <p>{e.summaryTip}</p>
              <blockquote>{e.resume.summary}</blockquote>
            </div>
            <div className="ex-block">
              <h2>Bullet points: before and after</h2>
              <p>Swap duties for results. Each strong version says what you did and what changed.</p>
              {e.bullets.map((b) => (
                <div className="ex-ba" key={b.weak}>
                  <p className="weak"><Cross /> {b.weak}</p>
                  <p className="strong"><Check /> {b.strong}</p>
                </div>
              ))}
            </div>
            <div className="ex-block">
              <h2>Skills recruiters search for</h2>
              <p>Use the ones you really have, in the words the job post uses.</p>
              <div className="pf-chips">{e.skills.map((s) => <span key={s}>{s}</span>)}</div>
            </div>
            <div className="ex-block">
              <h2>Tips for a {e.role.toLowerCase()} resume</h2>
              <ul className="pf-wins">{e.tips.map((t) => <li key={t}><Check /> {t}</li>)}</ul>
            </div>
            <div className="ex-next">
              <strong>Want to know how yours compares?</strong>
              <p>Get your ATS score and a recruiter&apos;s 6-second read, free.</p>
              <Link href="/ats-score-checker" className="btn btn-glow btn-sm">Check my resume <Arrow /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="block bg-2 ruled" style={{ paddingBlock: 80 }}>
        <div className="wrap">
          <div className="head center"><h2>Quick <span className="em-accent">answers.</span></h2></div>
          <Faq items={e.faqs} />
        </div>
      </section>

      <section className="block" style={{ paddingBottom: 0 }}>
        <div className="wrap">
          <div className="head"><h2>More resume examples</h2></div>
          <div className="ex-more">
            {others.map((o) => <Link key={o.slug} href={`/resume-examples/${o.slug}`}>{o.role} <Arrow /></Link>)}
            <Link href="/resume-examples">All examples <Arrow /></Link>
          </div>
          <div className="head" style={{ marginTop: 48 }}><h2>Guides for this step</h2></div>
          <div className="ex-more">
            {guides.map((g) => <Link key={g.href} href={g.href}>{g.label} <Arrow /></Link>)}
            <Link href="/blog">All guides <Arrow /></Link>
          </div>
        </div>
      </section>
      <FinalCta title={<>Make this example yours.</>} body="Open it in the free builder, swap in your details, and download a PDF or Word file." />
    </main>
  );
}
