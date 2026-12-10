import { NextResponse } from "next/server";
import { AiError, askJSON, clientIp, rateLimited } from "@/lib/claude";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_TEXT = 20000;
const MAX_PDF_BYTES = 3 * 1024 * 1024;

export type AtsResult = {
  score: number;
  verdict: string;
  roleDetected: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  issues: { severity: "high" | "medium" | "low"; problem: string; fix: string }[];
  strengths: string[];
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    score: { type: "integer", description: "Overall ATS match score from 0 to 100." },
    verdict: { type: "string", description: "One plain-English sentence summarising the result." },
    roleDetected: { type: "string", description: "The target role being scored against." },
    matchedKeywords: { type: "array", items: { type: "string" }, description: "Up to 12 important keywords the resume already has." },
    missingKeywords: { type: "array", items: { type: "string" }, description: "Up to 12 important keywords the resume lacks." },
    issues: {
      type: "array",
      description: "3 to 6 most impactful problems, highest severity first.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          severity: { type: "string", enum: ["high", "medium", "low"] },
          problem: { type: "string" },
          fix: { type: "string" },
        },
        required: ["severity", "problem", "fix"],
      },
    },
    strengths: { type: "array", items: { type: "string" }, description: "2 to 4 things the resume does well." },
  },
  required: ["score", "verdict", "roleDetected", "matchedKeywords", "missingKeywords", "issues", "strengths"],
};

const SYSTEM = `You are an expert resume reviewer who knows how applicant tracking systems (ATS) such as Workday, Taleo, Greenhouse, Lever and Naukri RMS parse and rank resumes, and how Indian recruiters screen them.

Score the resume from 0 to 100 for how likely it is to pass an ATS screen and impress a recruiter:
- If a job description is provided, weight keyword and requirement match heavily (about 50%), then impact of bullet points, structure/parseability, and clarity.
- If no job description is provided, infer the most likely target role from the resume and score general ATS readiness for that role.

Be calibrated and honest: a typical untailored resume scores 45–70; above 85 means genuinely strong and well matched. Never inflate.
Keywords must be real skills, tools, qualifications or role terms (not filler like "hardworking").
Each fix must be specific and actionable, referencing the resume's actual content. Do not invent facts about the candidate.
Write in simple, encouraging English for job seekers in India.`;

export async function POST(req: Request) {
  if (rateLimited("ats:" + clientIp(req), 12, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "You've run a lot of checks. Please try again in an hour." }, { status: 429 });
  }

  let body: { resumeText?: string; resumePdfBase64?: string; jobDescription?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const resumeText = (body.resumeText || "").trim().slice(0, MAX_TEXT);
  const pdf = (body.resumePdfBase64 || "").trim();
  const jd = (body.jobDescription || "").trim().slice(0, MAX_TEXT);

  if (!resumeText && !pdf) return NextResponse.json({ error: "Please add your resume first." }, { status: 400 });
  if (!pdf && resumeText.length < 150) return NextResponse.json({ error: "That resume looks too short to score. Add more detail." }, { status: 400 });
  if (pdf && pdf.length * 0.75 > MAX_PDF_BYTES) return NextResponse.json({ error: "Please upload a PDF under 3 MB." }, { status: 400 });

  const content: Parameters<typeof askJSON>[0]["content"] = [];
  if (pdf) {
    content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf }, title: "Resume" });
  } else {
    content.push({ type: "text", text: `<resume>\n${resumeText}\n</resume>` });
  }
  content.push({
    type: "text",
    text: jd
      ? `<job_description>\n${jd}\n</job_description>\n\nScore this resume against the job description.`
      : "No job description was provided. Infer the target role and score general ATS readiness.",
  });

  try {
    const result = await askJSON<AtsResult>({ system: SYSTEM, content, schema: SCHEMA, effort: "medium", maxTokens: 8000 });
    result.score = Math.max(0, Math.min(100, Math.round(result.score)));
    result.matchedKeywords = result.matchedKeywords.slice(0, 12);
    result.missingKeywords = result.missingKeywords.slice(0, 12);
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof AiError) return NextResponse.json({ error: e.userMessage }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
