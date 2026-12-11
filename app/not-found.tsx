import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "Page not found | CV Tweak" },
  description: "This page doesn't exist. Try the free resume builder, ATS score checker, resume templates, resume examples or career guides.",
  robots: { index: false, follow: true },
};

const LINKS = [
  { href: "/resume-builder", label: "Free resume builder" },
  { href: "/ats-score-checker", label: "ATS score checker" },
  { href: "/resume-templates", label: "Resume templates" },
  { href: "/resume-examples", label: "Resume examples by role" },
  { href: "/interview-prep", label: "Interview prep" },
  { href: "/blog", label: "Resume and interview guides" },
];

export default function NotFound() {
  return (
    <main>
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Page not found</span></p>
          <h1>This page <span className="em-accent">doesn&apos;t exist.</span></h1>
          <p className="lede">The link may be old or mistyped. Here are the most useful places to go instead.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap">
          <div className="prose">
            <ul>
              {LINKS.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}
            </ul>
            <p><Link href="/">Back to the CV Tweak home page</Link></p>
          </div>
        </div>
      </section>
    </main>
  );
}
