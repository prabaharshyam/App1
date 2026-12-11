import { NextResponse } from "next/server";
import { AiError, askJSON, clientIp, rateLimited } from "@/lib/claude";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_TEXT = 30000;
const MAX_PDF_BYTES = 3 * 1024 * 1024;

const CATEGORIES = ["About you", "Role and skills", "Technical", "Behavioural", "Motivation", "HR"] as const;

export type PrepQuestion = { category: (typeof CATEGORIES)[number]; question: string; why: string; howToAnswer: string; sampleAnswer: string };
export type InterviewPrep = {
  role: string;
  company: string;
  whatTheyTest: string;
  pitch: string;
  questions: PrepQuestion[];
  gaps: { gap: string; howToHandle: string }[];
  askThem: string[];
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    role: { type: "string", description: "Job title from the job description." },
    company: { type: "string", description: "Company name if stated, else empty string." },
    whatTheyTest: { type: "string", description: "2–3 sentences: what this interview panel will really be checking, based on the job description." },
    pitch: { type: "string", description: "A 60–90 second answer to 'Tell me about yourself' for this job, in first person, 120–170 words. Built only from resume facts. If no resume, a fill-in framework with [brackets]." },
    questions: {
      type: "array",
      description: "10 likely questions, most likely first, covering the categories that fit this job.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: { type: "string", enum: [...CATEGORIES] },
          question: { type: "string" },
          why: { type: "string", description: "One sentence: what the interviewer wants to learn." },
          howToAnswer: { type: "string", description: "1–2 sentences: the structure or points a strong answer covers." },
          sampleAnswer: { type: "string", description: "First-person sample answer, 50–110 words, using only facts from the resume (STAR for behavioural). If the resume has nothing relevant, a short framework with [brackets] for the candidate to fill, never invented facts." },
        },
        required: ["category", "question", "why", "howToAnswer", "sampleAnswer"],
      },
    },
    gaps: {
      type: "array",
      description: "0–4 requirements in the job that the resume doesn't clearly show, which the panel may probe. Empty if no resume given.",
      items: { type: "object", additionalProperties: false, properties: { gap: { type: "string" }, howToHandle: { type: "string", description: "An honest way to answer: adjacent experience, how fast you'd learn it, or a plan." } }, required: ["gap", "howToHandle"] },
    },
    askThem: { type: "array", items: { type: "string" }, description: "4 sharp questions the candidate can ask at the end, specific to this job." },
  },
  required: ["role", "company", "whatTheyTest", "pitch", "questions", "gaps", "askThem"],
};

const SYSTEM = `You are an interview coach for job seekers in India who has sat on hundreds of hiring panels across IT services, product companies, startups, banks, manufacturing and government-linked organisations.

Given a job description (and the candidate's resume if provided), prepare them for this specific interview:
- Predict the questions this panel is most likely to ask, from the job's must-haves, seniority and industry. Include the common Indian HR round questions only where they fit (why this company, notice period, relocation, salary expectations, gaps), and technical or domain questions where the job is technical.
- Questions must be specific to this job, not generic lists. "Walk me through how you'd reconcile GST mismatches between GSTR-2B and purchase books" beats "What are your strengths?".
- Sample answers must use ONLY facts in the resume: never invent employers, numbers, tools, projects or results. Where the resume has nothing relevant, give a short fill-in framework with [brackets].
- Write sample answers the way a confident candidate speaks: short sentences, specific, no clichés ("passionate", "hardworking", "team player"), no emojis.
- For gaps, be honest and practical: never advise lying or overstating.
- Simple, direct, kind English. Address the candidate as "you" outside the sample answers and pitch.
- If the job description isn't a real job description, still fill every field briefly, saying a real job description is needed.`;

export async function POST(req: Request) {
  if (rateLimited("iv:" + clientIp(req), 6, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "You've made a lot of prep packs. Please try again in an hour." }, { status: 429 });
  }
  let body: { jobDescription?: string; resumeText?: string; resumePdfBase64?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const jd = (typeof body.jobDescription === "string" ? body.jobDescription : "").trim().slice(0, MAX_TEXT);
  const text = (typeof body.resumeText === "string" ? body.resumeText : "").trim().slice(0, MAX_TEXT);
  const pdf = (typeof body.resumePdfBase64 === "string" ? body.resumePdfBase64 : "").trim();
  if (jd.length < 80) return NextResponse.json({ error: "Paste the full job description (it looks too short)." }, { status: 400 });
  if (pdf && pdf.length * 0.75 > MAX_PDF_BYTES) return NextResponse.json({ error: "Please upload a file under 3 MB." }, { status: 400 });

  const content: Parameters<typeof askJSON>[0]["content"] = [];
  if (pdf) content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf }, title: "Resume" });
  else if (text) content.push({ type: "text", text: `<resume>\n${text}\n</resume>` });
  content.push({
    type: "text",
    text: `<job_description>\n${jd}\n</job_description>\n\n${pdf || text ? "Prepare me for this interview using my resume." : "No resume given. Prepare me for this interview; use [brackets] in sample answers where my own details go, and leave gaps empty."}`,
  });

  try {
    const r = await askJSON<InterviewPrep>({ system: SYSTEM, content, schema: SCHEMA, effort: "medium", maxTokens: 16000 });
    r.questions = r.questions.slice(0, 12);
    r.gaps = r.gaps.slice(0, 4);
    r.askThem = r.askThem.slice(0, 5);
    return NextResponse.json(r);
  } catch (e) {
    if (e instanceof AiError) return NextResponse.json({ error: e.userMessage }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
