import type { Metadata } from "next";
import Link from "next/link";
import ProfileOptimizer from "@/components/ProfileOptimizer";
import { Faq, FinalCta, faqJsonLd, type QA } from "@/components/Sections";
import "../builder.css";

export const metadata: Metadata = {
  title: "Free LinkedIn & Naukri Profile Optimizer: Headline, About & Skills",
  description:
    "Turn your resume into a LinkedIn headline, About section and a Naukri resume headline, profile summary and key skills that recruiters find. Free, no sign-up, ready to copy and paste.",
  alternates: { canonical: "/linkedin-profile-optimizer" },
  keywords: ["linkedin profile optimization", "linkedin headline generator", "linkedin about section", "naukri resume headline", "naukri profile summary", "naukri profile optimization"],
};

const FAQS: QA[] = [
  { q: "How do recruiters find profiles on LinkedIn and Naukri?", a: "They search by job title and skills, then filter by experience and location. Your headline, current title, summary and skills are what get matched, so they need the exact words recruiters type, like \"Data Analyst\" or \"Power BI\", not vague phrases." },
  { q: "What makes a good LinkedIn headline?", a: "Lead with the role you want, then your specialism and one piece of proof, such as a tool, domain or result. For example: \"Data Analyst | SQL, Power BI | Cut reporting time by 40%\". You have 220 characters, and the headline shows everywhere your name does." },
  { q: "What should I write in my Naukri resume headline?", a: "Your role, years of experience (or Fresher), your top three or four skills and one result. Recruiters see it in search results before they open your profile, so it decides whether they click." },
  { q: "Does updating my Naukri profile help?", a: "Yes. Naukri shows recently updated, complete profiles higher in recruiter searches. Refreshing your headline or summary every week or two keeps you near the top." },
  { q: "Will it make things up?", a: "No. It only uses what is in your resume. If a result has no number, it describes it without one. Read every line before you paste it, and change anything that doesn't sound like you." },
  { q: "Is my resume stored?", a: "No. Your resume is sent securely to our AI provider only to write your profile and is not saved on our servers. Your last result is kept in your browser so you can come back to it." },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>LinkedIn &amp; Naukri profile optimizer</span></p>
          <h1>Get found by recruiters on <span className="em-accent">LinkedIn and Naukri.</span></h1>
          <p className="lede">Most recruiters search before they post a job. Turn your resume into a headline, About section, summary and skills that match what they type, ready to copy and paste.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="wrap"><ProfileOptimizer /></div>
      </section>
      <section className="block">
        <div className="wrap">
          <div className="head center reveal"><h2>About profile <span className="em-accent">optimisation.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
      <FinalCta title={<>Your profile gets the call. Your resume gets the job.</>} body="Build a resume that matches your new profile, then tailor it to every job." />
    </main>
  );
}
