import { NextResponse } from "next/server";
import { AiError, askJSON, clientIp, rateLimited } from "@/lib/claude";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_TEXT = 30000;
const MAX_PDF_BYTES = 3 * 1024 * 1024;

export type RecruiterRead = {
  score: number;
  decision: "shortlist" | "maybe" | "pass";
  firstImpression: string;
  noticed: string[];
  buried: { item: string; fix: string }[];
  doubts: { issue: string; fix: string }[];
  topFix: string;
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    score: { type: "integer", description: "0–100: how strong the first impression is in a 6-second skim, and how likely a shortlist." },
    decision: { type: "string", enum: ["shortlist", "maybe", "pass"], description: "What a busy recruiter would most likely do after the skim." },
    firstImpression: { type: "string", description: "1–2 sentences in the recruiter's own voice: what they think this person is after 6 seconds." },
    noticed: { type: "array", items: { type: "string" }, description: "3–5 things the eye lands on first, in the order a skimmer sees them. Short phrases." },
    buried: {
      type: "array",
      description: "1–4 strong, relevant things a skimmer would MISS because of where or how they're written.",
      items: { type: "object", additionalProperties: false, properties: { item: { type: "string" }, fix: { type: "string" } }, required: ["item", "fix"] },
    },
    doubts: {
      type: "array",
      description: "0–4 things that make a recruiter hesitate, most serious first. Empty if none.",
      items: { type: "object", additionalProperties: false, properties: { issue: { type: "string" }, fix: { type: "string" } }, required: ["issue", "fix"] },
    },
    topFix: { type: "string", description: "The single change that would most improve the 6-second impression." },
  },
  required: ["score", "decision", "firstImpression", "noticed", "buried", "doubts", "topFix"],
};

const SYSTEM = `You are an experienced recruiter in India who screens hundreds of resumes a day for roles from freshers to senior hires. You give each resume a 6-second skim before deciding to read on.

Simulate that skim honestly:
- Read top-down the way an eye scans: name and title, the summary's first line, the most recent role and company, the first bullet of each role, numbers that stand out, then skills and education.
- If a job description is given, judge fit for that job. If not, judge for the role the resume is clearly aiming at.
- "noticed": what actually lands in those 6 seconds, in order.
- "buried": real strengths that a skimmer would miss (a great result in a 4th bullet, a strong project at the bottom, a key skill only in a paragraph). Say where it is and how to bring it forward.
- "doubts": what makes a recruiter hesitate: unexplained gaps, many short stints, vague duty-only bullets, a generic or long summary, a title that doesn't match the job, missing dates, too long, cluttered layout, irrelevant personal details for the role. Be specific to this resume. Don't list a doubt that isn't there.
- Every fix must be concrete and use only facts in the resume. Never invent achievements or numbers.

Calibrate the score honestly: a typical untailored resume scores 45–65; 80+ means a recruiter would very likely shortlist. Never inflate.
Write in simple, direct, kind English. Address the candidate as "you", except in firstImpression, which is the recruiter's private thought.`;

export async function POST(req: Request) {
  if (rateLimited("rr:" + clientIp(req), 12, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "You've run a lot of checks. Please try again in an hour." }, { status: 429 });
  }
  let body: { resumeText?: string; resumePdfBase64?: string; jobDescription?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const text = (typeof body.resumeText === "string" ? body.resumeText : "").trim().slice(0, MAX_TEXT);
  const pdf = (typeof body.resumePdfBase64 === "string" ? body.resumePdfBase64 : "").trim();
  const jd = (typeof body.jobDescription === "string" ? body.jobDescription : "").trim().slice(0, MAX_TEXT);
  if (!text && !pdf) return NextResponse.json({ error: "Please add your resume first." }, { status: 400 });
  if (!pdf && text.length < 150) return NextResponse.json({ error: "That resume looks too short to review. Add more detail." }, { status: 400 });
  if (pdf && pdf.length * 0.75 > MAX_PDF_BYTES) return NextResponse.json({ error: "Please upload a file under 3 MB." }, { status: 400 });

  const content: Parameters<typeof askJSON>[0]["content"] = pdf
    ? [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf }, title: "Resume" }]
    : [{ type: "text", text: `<resume>\n${text}\n</resume>` }];
  content.push({
    type: "text",
    text: jd ? `<job_description>\n${jd}\n</job_description>\n\nDo your 6-second skim for this job.` : "No job description given. Do your 6-second skim for the role this resume is aiming at.",
  });

  try {
    const r = await askJSON<RecruiterRead>({ system: SYSTEM, content, schema: SCHEMA, effort: "medium", maxTokens: 8000 });
    r.score = Math.max(0, Math.min(100, Math.round(r.score)));
    r.noticed = r.noticed.slice(0, 5);
    r.buried = r.buried.slice(0, 4);
    r.doubts = r.doubts.slice(0, 4);
    return NextResponse.json(r);
  } catch (e) {
    if (e instanceof AiError) return NextResponse.json({ error: e.userMessage }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
