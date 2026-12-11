import { FREE_COUNT } from "@/lib/templates";
import type { Metadata } from "next";
import Link from "next/link";
import { Faq, PricingPlans, faqJsonLd, type QA } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Pricing: Free Resume Builder, AI Rewrites from ₹99",
  description: "Build and download your resume free. AI rewrites tailored to each job start at ₹99 for 3 or ₹249 for 10, with premium templates included. One-time UPI payment.",
  alternates: { canonical: "/pricing" },
};

const FAQS: QA[] = [
  { q: "What counts as one AI rewrite?", a: "One rewrite is a full pass over your resume: summary, every experience and project bullet, and your skills order, tailored to one job description if you add it. You review each suggestion and accept only what you like." },
  { q: "What is a Spotlight Coach session?", a: "A short chat in the builder where our AI coach asks you questions about your experience, picked for the job you want, and turns your answers into stronger resume lines. Each pack credit can be used for either one coaching session or one AI rewrite." },
  { q: "Is this a subscription?", a: "No. Packs are a one-time payment by UPI. Your rewrites don't expire, and nothing renews automatically." },
  { q: "What do I get for free?", a: "The full resume builder, " + FREE_COUNT + " ATS-friendly templates, unlimited PDF downloads, three ATS score checks a day, one Spotlight Coach session and one AI rewrite to try. No sign-up needed." },
  { q: "What if the AI rewrite doesn't help?", a: "Tell us within 7 days and we'll refund your pack. We'd rather you leave happy than stuck with something that didn't work." },
  { q: "When is the headshot generator coming?", a: "We're building it now. It will turn a few everyday photos into a professional profile picture for LinkedIn and Naukri, and it will be included in every pack bought before launch at no extra cost." },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Pricing</span></p>
          <h1>Free to build. <span className="em-accent">₹99 to perfect.</span></h1>
          <p className="lede">The builder, templates and PDF download are free forever. Pay once, only when you want AI to tailor your resume to the jobs you&apos;re applying for.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap"><PricingPlans /></div>
      </section>
      <section className="block bg-2 ruled" id="faq">
        <div className="wrap">
          <div className="head center reveal"><h2>Pricing, <span className="em-accent">plainly.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
    </main>
  );
}
