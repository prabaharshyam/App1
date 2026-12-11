import { NextResponse } from "next/server";
import { AiError, askJSON, clientIp, rateLimited } from "@/lib/claude";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_PDF_BYTES = 3 * 1024 * 1024;
const MAX_TEXT = 30000;

/** Resume fields as the AI returns them. Lists are arrays; the browser turns them into the builder's format. */
export type ImportedResume = {
  isResume: boolean;
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
  summary: string;
  experience: { role: string; company: string; location: string; start: string; end: string; bullets: string[] }[];
  education: { degree: string; school: string; start: string; end: string; score: string }[];
  projects: { name: string; link: string; bullets: string[] }[];
  skills: string[];
  certifications: string[];
  achievements: string[];
  languages: string[];
  volunteering: string[];
  interests: string[];
  personal: string[];
  hasDeclaration: boolean;
};

const str = { type: "string" };
const strs = { type: "array", items: { type: "string" } };
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    isResume: { type: "boolean", description: "False if the document is clearly not a resume or CV." },
    name: str,
    title: { type: "string", description: "Current or target job title, e.g. 'Data Analyst'. Empty if not stated." },
    email: str,
    phone: str,
    location: { type: "string", description: "City, state. Not a full street address." },
    links: { ...strs, description: "LinkedIn, GitHub, portfolio etc., without https://" },
    summary: str,
    experience: {
      type: "array",
      description: "Jobs and internships, most recent first.",
      items: {
        type: "object", additionalProperties: false,
        properties: { role: str, company: str, location: str, start: str, end: str, bullets: strs },
        required: ["role", "company", "location", "start", "end", "bullets"],
      },
    },
    education: {
      type: "array",
      items: {
        type: "object", additionalProperties: false,
        properties: { degree: str, school: str, start: str, end: str, score: { type: "string", description: "CGPA, percentage or class, e.g. 'CGPA 8.4' or '86%'." } },
        required: ["degree", "school", "start", "end", "score"],
      },
    },
    projects: {
      type: "array",
      items: { type: "object", additionalProperties: false, properties: { name: str, link: str, bullets: strs }, required: ["name", "link", "bullets"] },
    },
    skills: { ...strs, description: "Individual skills, one per item." },
    certifications: strs,
    achievements: { ...strs, description: "Awards, honours, ranks, scholarships." },
    languages: { ...strs, description: "Spoken languages, with level if given, e.g. 'Hindi (fluent)'." },
    volunteering: strs,
    interests: strs,
    personal: { ...strs, description: "Personal details as 'Label: value', e.g. 'Date of birth: 12 March 2002', 'Nationality: Indian'." },
    hasDeclaration: { type: "boolean", description: "True if the resume ends with a declaration such as 'I hereby declare…'." },
  },
  required: [
    "isResume", "name", "title", "email", "phone", "location", "links", "summary", "experience", "education", "projects",
    "skills", "certifications", "achievements", "languages", "volunteering", "interests", "personal", "hasDeclaration",
  ],
};

const SYSTEM = `You copy a resume into structured fields for a resume builder used by job seekers in India.

Rules:
- Copy the person's own words. Do NOT rewrite, improve, summarise, translate or add anything. Fix only broken spacing or line-wraps from the file.
- Never invent details. If a field isn't in the resume, leave it empty ("" or []).
- Each bullet is one item, without the bullet symbol. Join lines that were wrapped mid-sentence.
- Dates as written, shortened to "Mon YYYY" or "YYYY" where possible (e.g. "Jul 2023"). Use "Present" for a current role.
- Put each thing in the best-fitting section. Internships go in experience. Academic or personal projects go in projects.
- Sections the builder doesn't have (e.g. "Positions of responsibility", "Extra-curriculars") go into the closest one: achievements, volunteering or interests.
- Ignore page numbers, headers repeated on every page and "References available on request".
- Skip any photo.`;

export async function POST(req: Request) {
  if (rateLimited("imp:" + clientIp(req), 8, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "You've imported a lot of resumes. Please try again in an hour." }, { status: 429 });
  }
  let body: { pdfBase64?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const pdf = typeof body.pdfBase64 === "string" ? body.pdfBase64.trim() : "";
  const text = typeof body.text === "string" ? body.text.trim().slice(0, MAX_TEXT) : "";
  if (!pdf && !text) return NextResponse.json({ error: "Please choose your resume file first." }, { status: 400 });
  if (pdf && pdf.length * 0.75 > MAX_PDF_BYTES) return NextResponse.json({ error: "Please upload a file under 3 MB." }, { status: 400 });
  if (!pdf && text.length < 100) return NextResponse.json({ error: "We couldn't find much text in that file. Try uploading it as a PDF." }, { status: 400 });

  const content: Parameters<typeof askJSON>[0]["content"] = pdf
    ? [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf }, title: "Resume" }]
    : [{ type: "text", text: `<resume>\n${text}\n</resume>` }];
  content.push({ type: "text", text: "Copy this resume into the fields." });

  try {
    const r = await askJSON<ImportedResume>({ system: SYSTEM, content, schema: SCHEMA, effort: "low", maxTokens: 16000 });
    if (!r.isResume) return NextResponse.json({ error: "That doesn't look like a resume. Please upload your resume or CV." }, { status: 422 });
    return NextResponse.json(r);
  } catch (e) {
    if (e instanceof AiError) return NextResponse.json({ error: e.userMessage }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
