import type { Metadata } from "next";
import Link from "next/link";
import JobMatch from "@/components/JobMatch";
import { Faq, FinalCta, faqJsonLd, type QA } from "@/components/Sections";
import "../builder.css";

export const metadata: Metadata = {
  title: "Jobs That Match Your Resume: Live Openings in India",
  description:
    "Upload your resume and see live openings in India that fit you, from company career pages, with a fit score and the reason for each. Tailor your resume to any job in one click. Free.",
  alternates: { canonical: "/jobs" },
  keywords: ["jobs matching my resume", "job search india", "jobs for me", "resume job match", "tech jobs bangalore"],
};

const FAQS: QA[] = [
  { q: "Where do these jobs come from?", a: "Straight from the public careers pages of companies hiring in India, such as Razorpay, Paytm, Meesho, Groww and Stripe. We refresh them every few hours and you always apply on the company's own site, so there are no middlemen or fake listings." },
  { q: "How is the fit score worked out?", a: "We first narrow thousands of openings to the role you want, then our AI reads your resume against each one, weighing the role, your level and your skills. 80 or more is a strong match; 50–64 is a stretch worth trying." },
  { q: "What does “Tailor my resume” do?", a: "It saves the job to your job tracker with its full description and makes a copy of your resume just for it. Then the ATS score, AI rewrite and Spotlight Coach all work against that job, and your main resume stays as it is." },
  { q: "Will you apply for me?", a: "No. You review every job and apply yourself on the company's site. That keeps you in control and keeps your applications genuine." },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Jobs for you</span></p>
          <h1>Jobs that fit <span className="em-accent">your resume.</span></h1>
          <p className="lede">Live openings from company career pages across India, ranked by how well you fit, with the reason for each. Tailor your resume to any of them in one click.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="wrap"><JobMatch /></div>
      </section>
      <section className="block">
        <div className="wrap">
          <div className="head center reveal"><h2>About job <span className="em-accent">matching.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
      <FinalCta title={<>Found a job? Make your resume fit it.</>} body="Tailor a version for each application and track every one, free." />
    </main>
  );
}
