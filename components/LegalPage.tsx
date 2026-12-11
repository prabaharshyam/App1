import Link from "next/link";
import type { ReactNode } from "react";

export const LEGAL_UPDATED = "10 December 2026";
export const LEGAL_UPDATED_ISO = "2026-12-10"; // keep in step with LEGAL_UPDATED (sitemap)

export default function LegalPage({ crumb, title, accent, children }: { crumb: string; title: string; accent: string; children: ReactNode }) {
  return (
    <main>
      <section className="page-head" style={{ paddingBottom: 24 }}>
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>{crumb}</span></p>
          <h1>{title} <span className="em-accent">{accent}</span></h1>
          <p className="lede">Last updated: {LEGAL_UPDATED}</p>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap">
          <div className="prose">{children}</div>
        </div>
      </section>
    </main>
  );
}
