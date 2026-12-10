import type { Metadata } from "next";
import Link from "next/link";
import { Faq, FinalCta, faqJsonLd, type QA } from "@/components/Sections";
import TemplateBrowser from "@/components/TemplateBrowser";
import { FREE_COUNT, TEMPLATES } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Resume Templates & Formats (ATS-Friendly, Free PDF)",
  description:
    `${TEMPLATES.length} ATS-friendly resume templates designed to catch a recruiter's eye, for freshers and experienced professionals in India. ${FREE_COUNT} are free. Fill one in online and download a PDF.`,
  alternates: { canonical: "/resume-templates" },
  keywords: ["resume templates", "resume format", "resume format for freshers", "cv format", "ats friendly resume template", "resume format pdf"],
};

const FAQS: QA[] = [
  { q: "Which resume format is best for freshers?", a: "A one-page, reverse-chronological format with education and projects near the top works best for freshers. Keep it single-column with standard headings so applicant tracking systems can read it. CV Tweak does this automatically: if you have no full-time experience yet, your education and projects move up." },
  { q: "Are these resume templates ATS-friendly?", a: "Yes. Every template keeps one reading order, real text (not images) and standard section headings like Experience, Education and Skills, which is what applicant tracking systems parse most reliably. The design work goes into what a human notices: hierarchy, spacing and making your numbers stand out." },
  { q: "Can I download my resume as a PDF for free?", a: `Yes. ${FREE_COUNT} templates download as a clean, text-based PDF with no watermark. All premium templates are included in any paid pack.` },
  { q: "Should I use a two-column resume template?", a: "Two-column designs can look striking but some applicant tracking systems read columns out of order, which scrambles your experience. If you're applying online, a single-column template is the safer choice." },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Resume templates</span></p>
          <h1>Pass the software. <span className="em-accent">Catch the recruiter&apos;s eye.</span></h1>
          <p className="lede">{TEMPLATES.length} resume templates built for the 6-second scan: clear hierarchy, your results in bold, and a layout every ATS can read. {FREE_COUNT} are free forever.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap"><TemplateBrowser /></div>
      </section>
      <section className="block bg-2 ruled">
        <div className="wrap">
          <div className="head center reveal"><h2>Resume format <span className="em-accent">questions.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
      <FinalCta title={<>Pick a template. Fill it in.</>} body={`Every template is free to try, and ${FREE_COUNT} are free to download forever.`} />
    </main>
  );
}
