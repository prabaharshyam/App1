import Link from "next/link";
import ScaledResume from "./ScaledResume";
import { Arrow, Check, Plus } from "./Icons";
import { sampleResume } from "@/lib/resume";
import { FEATURED, FREE_COUNT, PREMIUM_COUNT, getTemplate } from "@/lib/templates";
import { PAY_LINKS, PRICING, FREE_ATS_PER_DAY, FREE_REWRITES } from "@/lib/site";

const SAMPLE = sampleResume();

export function TemplateGallery() {
  const list = FEATURED.map(getTemplate);
  return (
    <div className="tpl-grid">
      {list.map((t, i) => (
        <Link key={t.id} href={`/resume-builder?template=${t.id}`} className="tpl-card reveal" data-d={String((i % 3) + 1)}>
          <div className="tpl-thumb">
            <ScaledResume resume={SAMPLE} template={t.id} />
            <span className="open"><span className="btn btn-accent btn-sm">Use this template</span></span>
          </div>
          <div className="tpl-meta">
            <h3>{t.name}</h3>
            {t.premium ? <span className="pill gold">Premium</span> : <span className="pill green">Free</span>}
          </div>
          <p className="tpl-best" style={{ marginTop: -6 }}>{t.bestFor}. {t.blurb}</p>
        </Link>
      ))}
    </div>
  );
}

export type QA = { q: string; a: string };
export function Faq({ items, compact }: { items: QA[]; compact?: boolean }) {
  return (
    <div className={`faq${compact ? " compact" : ""}`}>
      {items.map((f, i) => (
        <details key={i} open={!compact && i === 0}>
          <summary>{f.q}<Plus /></summary>
          <p className="ans">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
export const faqJsonLd = (items: QA[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

function BuyButton({ link, label, featured }: { link: string; label: string; featured?: boolean }) {
  const cls = `btn ${featured ? "btn-glow" : "btn-ink"}`;
  if (link) return <a className={cls} href={link} target="_blank" rel="noopener noreferrer">{label}</a>;
  return <button className={cls} disabled title="UPI payments open very soon">Payments opening soon</button>;
}

export function PricingPlans() {
  return (
    <div className="price-grid">
      <div className="plan reveal" data-d="1">
        <h3>Free</h3>
        <p className="for">Everything you need to build and download a strong resume.</p>
        <div className="amt">₹0</div>
        <p className="per">Free forever. No card needed.</p>
        <ul>
          <li><Check /> Full resume builder</li>
          <li><Check /> {FREE_COUNT} ATS-friendly templates</li>
          <li><Check /> Unlimited PDF downloads</li>
          <li><Check /> {FREE_ATS_PER_DAY} ATS score checks a day</li>
          <li><Check /> {FREE_REWRITES} AI rewrite to try</li>
        </ul>
        <Link className="btn btn-ghost" href="/resume-builder">Start building</Link>
      </div>

      <div className="plan featured reveal" data-d="2">
        <span className="ribbon pill gold">Most popular</span>
        <h3>{PRICING.starter.name}</h3>
        <p className="for">For a focused round of applications.</p>
        <div className="amt">₹{PRICING.starter.price}</div>
        <p className="per">One-time. About ₹33 per rewrite.</p>
        <ul>
          <li><Check /> {PRICING.starter.rewrites} AI rewrites, tailored to each job</li>
          <li><Check /> All {PREMIUM_COUNT} premium templates</li>
          <li><Check /> Unlimited ATS score checks</li>
          <li><Check /> AI headshot generator (coming soon)</li>
          <li><Check /> Refund if it doesn&apos;t help</li>
        </ul>
        <BuyButton link={PAY_LINKS.starter} label={`Get ${PRICING.starter.rewrites} rewrites for ₹${PRICING.starter.price}`} featured />
      </div>

      <div className="plan reveal" data-d="3">
        <h3>{PRICING.pro.name}</h3>
        <p className="for">For a full job hunt across many openings.</p>
        <div className="amt">₹{PRICING.pro.price}</div>
        <p className="per">One-time. About ₹25 per rewrite.</p>
        <ul>
          <li><Check /> {PRICING.pro.rewrites} AI rewrites, tailored to each job</li>
          <li><Check /> All {PREMIUM_COUNT} premium templates</li>
          <li><Check /> Unlimited ATS score checks</li>
          <li><Check /> AI headshot generator (coming soon)</li>
          <li><Check /> Refund if it doesn&apos;t help</li>
        </ul>
        <BuyButton link={PAY_LINKS.pro} label={`Get ${PRICING.pro.rewrites} rewrites for ₹${PRICING.pro.price}`} />
      </div>
    </div>
  );
}

export function FinalCta({ title, body }: { title: React.ReactNode; body: string }) {
  return (
    <section className="block">
      <div className="wrap">
        <div className="final-card reveal">
          <div>
            <h2>{title}</h2>
            <p>{body}</p>
            <div className="cta">
              <Link href="/resume-builder" className="btn btn-accent btn-lg">Build my resume <Arrow /></Link>
              <Link href="/ats-score-checker" className="btn btn-ghost-light btn-lg">Check my ATS score</Link>
            </div>
          </div>
          <div className="final-sheets" aria-hidden="true">
            <div className="fs"><ScaledResume resume={SAMPLE} template="elegant" /></div>
            <div className="fs"><ScaledResume resume={SAMPLE} template="bold" /></div>
            <div className="fs"><ScaledResume resume={SAMPLE} template="classic" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
