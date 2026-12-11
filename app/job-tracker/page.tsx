import type { Metadata } from "next";
import { PAGES, breadcrumbLd, metaFor, webAppLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import JobTracker from "@/components/JobTracker";
import { Faq, FinalCta, faqJsonLd, type QA } from "@/components/Sections";
import "../builder.css";

export const metadata: Metadata = metaFor(PAGES.tracker);

const FAQS: QA[] = [
  { q: "Why keep a different resume for each job?", a: "Recruiters and ATS software look for the skills and words in their own job post. A version tailored to each job, with the most relevant work first and the right keywords, gets noticeably more callbacks than one resume sent everywhere." },
  { q: "Where is my job tracker saved?", a: "Only in your browser, on this device. Nothing is uploaded and there is no account. If you clear your browser data or switch devices, the tracker doesn't come with you, so download the PDFs you send." },
  { q: "How do I tailor a version to a job?", a: "Add the job with its description, open the resume, then run the ATS score to see your match and missing keywords. Spotlight Coach asks you questions about that job and adds lines to the version, without changing your main resume." },
  { q: "Is the job tracker free?", a: "Yes. Tracking jobs and keeping resume versions is free. AI features like the ATS score follow the usual free allowance." },
];

export default function Page() {
  return (
    <main>
      <JsonLd data={[webAppLd({ name: "CV Tweak Job Application Tracker", path: PAGES.tracker.path, description: PAGES.tracker.summary, features: ["Track applications from applied to offer", "A tailored resume version per job", "ATS match score per job", "Saved privately in your browser"] }), breadcrumbLd([{ name: PAGES.tracker.name, path: PAGES.tracker.path }]), faqJsonLd(FAQS)]} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Job tracker</span></p>
          <h1>Track every job application with <span className="em-accent">the right resume.</span></h1>
          <p className="lede">CV Tweak&apos;s free job application tracker shows where each job stands and keeps a resume version tailored to every one, with its own match score. It&apos;s private to your device, with no sign-up.</p>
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
