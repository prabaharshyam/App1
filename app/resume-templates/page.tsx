import type { Metadata } from "next";
import Link from "next/link";
import { Faq, FinalCta, TemplateGallery, faqJsonLd, type QA } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Resume Templates & Formats (ATS-Friendly, Free PDF)",
  description:
    "Free ATS-friendly resume templates and resume formats for freshers and experienced professionals in India. Pick a design, fill it in online and download a PDF.",
  alternates: { canonical: "/resume-templates" },
  keywords: ["resume templates", "resume format", "resume format for freshers", "cv format", "ats friendly resume template", "resume format pdf"],
};

const FAQS: QA[] = [
  { q: "Which resume format is best for freshers?", a: "A one-page, reverse-chronological format with education and projects near the top works best for freshers. Keep it single-column with standard headings so applicant tracking systems can read it. The Classic and Modern templates are designed for exactly this." },
  { q: "Are these resume templates ATS-friendly?", a: "Yes. Every template uses a single column, real text (not images), and standard section headings like Experience, Education and Skills, which is what applicant tracking systems parse most reliably." },
  { q: "Can I download my resume as a PDF for free?", a: "Yes. The three standard templates download as a clean, text-based PDF with no watermark and no sign-up. Premium templates are included in any paid pack." },
  { q: "Should I use a two-column resume template?", a: "Two-column designs can look striking but some applicant tracking systems read columns out of order, which scrambles your experience. If you're applying online, a single-column template is the safer choice." },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Resume templates</span></p>
          <h1>Resume templates that pass the <span className="em-accent">ATS test.</span></h1>
          <p className="lede">Clean, professional resume formats for freshers and experienced professionals. Click any template to start filling it in. The preview updates as you type.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap"><TemplateGallery /></div>
      </section>
      <section className="block bg-2 ruled">
        <div className="wrap">
          <div className="head center reveal"><p className="tag">Choosing a format</p><h2>Resume format <span className="em-accent">questions.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
      <FinalCta title={<>Pick a template. <span className="em-grad">Fill it in.</span></>} body="Every template is free to try, and three are free to download forever." />
    </main>
  );
}
