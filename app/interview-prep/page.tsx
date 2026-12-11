import type { Metadata } from "next";
import { PAGES, breadcrumbLd, metaFor, webAppLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import InterviewPrep from "@/components/InterviewPrep";
import { Faq, FinalCta, faqJsonLd, type QA } from "@/components/Sections";
import "../builder.css";

export const metadata: Metadata = metaFor(PAGES.interview);

const FAQS: QA[] = [
  { q: "How does it know what they'll ask?", a: "It reads the job description the way a hiring panel does: the must-have skills, the seniority, the industry and the team. It then predicts the technical, behavioural and HR questions that panel usually asks for a job like this. No tool can know the exact questions, so prepare the themes, not word-for-word answers." },
  { q: "Why add my resume?", a: "Interviewers ask about your own experience. With your resume, the sample answers and your “tell me about yourself” pitch use your real projects and results, and you see the gaps between your resume and the job that the panel may probe." },
  { q: "Should I memorise the sample answers?", a: "No. Use them to pick the story and the numbers you'll mention, then practise saying it in your own words, out loud, two or three times. Memorised answers sound rehearsed." },
  { q: "Is my data stored?", a: "No. Your job description and resume are sent securely to our AI provider only to prepare your questions, and aren't saved on our servers. Your last prep pack stays in your browser so you can come back to it." },
];

export default function Page() {
  return (
    <main>
      <JsonLd data={[webAppLd({ name: "CV Tweak Interview Prep", path: PAGES.interview.path, description: PAGES.interview.summary, features: ["Likely interview questions from a job description", "Why each question is asked", "Sample answers from your resume", "Tell me about yourself pitch"] }), breadcrumbLd([{ name: PAGES.interview.name, path: PAGES.interview.path }]), faqJsonLd(FAQS)]} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Interview prep</span></p>
          <h1>Interview prep: know what <span className="em-accent">they&apos;ll ask.</span></h1>
          <p className="lede">CV Tweak Interview Prep is a free tool that reads a job description and predicts the questions the panel is most likely to ask. For each one you see why they ask it and a sample answer built from your own experience.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="wrap"><InterviewPrep /></div>
      </section>
      <section className="block">
        <div className="wrap">
          <div className="head center reveal"><h2>About interview <span className="em-accent">prep.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
      <FinalCta title={<>Got the interview? Track every one.</>} body="Keep each application, its resume version and its interview stage in one free tracker." />
    </main>
  );
}
