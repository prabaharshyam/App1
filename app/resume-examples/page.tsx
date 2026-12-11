import type { Metadata } from "next";
import Link from "next/link";
import ScaledResume from "@/components/ScaledResume";
import { FinalCta } from "@/components/Sections";
import { EXAMPLES } from "@/lib/examples";
import "../builder.css";

export const metadata: Metadata = {
  title: "Resume Examples for Every Job in India (2026)",
  description:
    "Free resume examples for software engineers, freshers, data analysts, accountants, sales, HR, teachers, nurses and more. See what to write, with before-and-after bullet points, then edit the example in the free builder.",
  alternates: { canonical: "/resume-examples" },
  keywords: ["resume examples", "resume samples", "cv examples india", "resume format for freshers", "sample resume"],
};

export default function Page() {
  return (
    <main>
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Resume examples</span></p>
          <h1>Resume examples that get <span className="em-accent">shortlisted.</span></h1>
          <p className="lede">Real-world examples for the jobs people in India apply for most. Each one shows what to write, the skills recruiters search for and how to turn weak bullet points into strong ones. Open any example in the builder and make it yours.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="wrap">
          <div className="tb-grid">
            {EXAMPLES.map((e) => (
              <Link key={e.slug} href={`/resume-examples/${e.slug}`} className="tb-card">
                <div className="tb-thumb ex-thumb"><ScaledResume resume={e.resume} template={e.template} /></div>
                <div className="tb-meta"><strong>{e.role}</strong></div>
                <p className="tb-best">{e.level}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <FinalCta title={<>Don&apos;t see your role?</>} body="Start from your own details or import your old resume. The builder and ATS checker work for any job." />
    </main>
  );
}
