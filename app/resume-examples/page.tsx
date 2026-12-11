import type { Metadata } from "next";
import { PAGES, breadcrumbLd, itemListLd, metaFor } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import ScaledResume from "@/components/ScaledResume";
import { FinalCta } from "@/components/Sections";
import { EXAMPLES, type RoleExample } from "@/lib/examples";
import "../builder.css";

const GROUPS: { id: string; title: string; slugs: string[] }[] = [
  { id: "freshers", title: "Freshers", slugs: ["fresher", "bcom-fresher", "mba-fresher"] },
  { id: "tech", title: "Software and IT", slugs: ["software-engineer", "java-developer", "frontend-developer", "full-stack-developer", "devops-engineer", "data-analyst", "business-analyst", "product-manager", "project-manager"] },
  { id: "engineering", title: "Engineering", slugs: ["mechanical-engineer", "civil-engineer", "electrical-engineer"] },
  { id: "finance", title: "Finance and accounts", slugs: ["accountant", "chartered-accountant", "financial-analyst"] },
  { id: "creative", title: "Design, content and marketing", slugs: ["graphic-designer", "ui-ux-designer", "content-writer", "digital-marketing-executive", "marketing-manager"] },
  { id: "business", title: "Sales, operations and people", slugs: ["sales-executive", "customer-support", "hr-executive", "operations-manager", "store-manager"] },
  { id: "care", title: "Teaching and healthcare", slugs: ["teacher", "staff-nurse"] },
];

export const metadata: Metadata = metaFor(PAGES.examples, {
  description: `Free resume examples for ${EXAMPLES.length} jobs in India, from freshers and engineers to accountants, nurses and teachers, with before-and-after bullets.`,
});

export default function Page() {
  const placed = new Set(GROUPS.flatMap((g) => g.slugs));
  const groups = [
    ...GROUPS.map((g) => ({ ...g, items: g.slugs.map((slug) => EXAMPLES.find((e) => e.slug === slug)).filter((e): e is RoleExample => !!e) })),
    { id: "more", title: "More roles", slugs: [], items: EXAMPLES.filter((e) => !placed.has(e.slug)) },
  ].filter((g) => g.items.length);
  return (
    <main>
      <JsonLd data={[breadcrumbLd([{ name: PAGES.examples.name, path: PAGES.examples.path }]), itemListLd("Resume examples", groups.flatMap((g) => g.items).map((e) => ({ name: `${e.role} resume example`, path: `/resume-examples/${e.slug}` })))]} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Resume examples</span></p>
          <h1>Resume examples that get <span className="em-accent">shortlisted.</span></h1>
          <p className="lede">CV Tweak&apos;s resume examples cover {EXAMPLES.length} of the jobs people in India apply for most. Each one shows what to write, the skills recruiters search for and how to turn weak bullet points into strong ones. Open any example in the builder and make it yours.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="wrap">
          <nav className="ex-jump" aria-label="Jump to a field">
            {groups.map((g) => <a key={g.id} href={`#${g.id}`} className="chip">{g.title}</a>)}
          </nav>
          {groups.map((g) => (
            <div key={g.id} id={g.id} className="ex-group">
              <h2>{g.title}</h2>
              <div className="tb-grid">
                {g.items.map((e) => (
                  <Link key={e.slug} href={`/resume-examples/${e.slug}`} className="tb-card">
                    <div className="tb-thumb ex-thumb"><ScaledResume resume={e.resume} template={e.template} /></div>
                    <div className="tb-meta"><strong>{e.role}</strong></div>
                    <p className="tb-best">{e.level}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <FinalCta title={<>Don&apos;t see your role?</>} body="Start from your own details or import your old resume. The builder and ATS checker work for any job." />
    </main>
  );
}
