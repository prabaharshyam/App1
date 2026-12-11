import type { Metadata } from "next";
import Link from "next/link";
import JobTracker from "@/components/JobTracker";
import { Faq, FinalCta, faqJsonLd, type QA } from "@/components/Sections";
import "../builder.css";

export const metadata: Metadata = {
  title: "Free Job Application Tracker with a Resume for Every Job",
  description:
    "Track every job you apply to, from applied to interview to offer, with a tailored resume version and ATS match score for each one. Free, no sign-up.",
  alternates: { canonical: "/job-tracker" },
  keywords: ["job application tracker", "job tracker", "track job applications", "job search tracker", "resume version for each job"],
};

const FAQS: QA[] = [
  { q: "Why keep a different resume for each job?", a: "Recruiters and ATS software look for the skills and words in their own job post. A version tailored to each job, with the most relevant work first and the right keywords, gets noticeably more callbacks than one resume sent everywhere." },
  { q: "Where is my job tracker saved?", a: "Only in your browser, on this device. Nothing is uploaded and there is no account. If you clear your browser data or switch devices, the tracker doesn't come with you, so download the PDFs you send." },
  { q: "How do I tailor a version to a job?", a: "Add the job with its description, open the resume, then run the ATS score to see your match and missing keywords. Spotlight Coach asks you questions about that job and adds lines to the version, without changing your main resume." },
  { q: "Is the job tracker free?", a: "Yes. Tracking jobs and keeping resume versions is free. AI features like the ATS score follow the usual free allowance." },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Job tracker</span></p>
          <h1>Every application, with the <span className="em-accent">right resume.</span></h1>
          <p className="lede">Track where each job stands, and keep a resume version tailored to every one of them, with its own match score. Free and private to your device.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="wrap"><JobTracker /></div>
      </section>
      <section className="block">
        <div className="wrap">
          <div className="head center reveal"><h2>About the job <span className="em-accent">tracker.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
      <FinalCta title={<>One resume won&apos;t fit every job.</>} body="Build your main resume, then tailor a version for each application." />
    </main>
  );
}
