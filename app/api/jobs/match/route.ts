import { NextResponse } from "next/server";
import { AiError, askJSON, clientIp, rateLimited } from "@/lib/claude";
import { indiaJobs, type JobPost } from "@/lib/jobs";

export const runtime = "nodejs";
export const maxDuration = 90;

const MAX_TEXT = 30000;
const MAX_PDF_BYTES = 3 * 1024 * 1024;
const POOL = 60;

export type JobMatch = JobPost & { fit: number; why: string; gap: string };
export type MatchResult = { matches: JobMatch[]; scanned: number; companies: number };

const STOP = new Set(["and", "or", "the", "of", "for", "in", "a", "an", "to", "with", "senior", "junior", "sr", "jr", "lead", "i", "ii", "iii", "iv"]);
const SYN: Record<string, string[]> = {
  developer: ["engineer", "developer", "sde"], engineer: ["engineer", "developer", "sde"], sde: ["engineer", "developer", "sde"],
  software: ["software", "backend", "frontend", "fullstack", "full-stack", "full", "stack", "sde"],
  analyst: ["analyst", "analytics"], analytics: ["analyst", "analytics"], data: ["data"],
  marketing: ["marketing", "growth", "brand", "performance"], sales: ["sales", "account", "business development", "bdr", "sdr"],
  hr: ["hr", "people", "talent", "recruiter", "recruitment"], recruiter: ["recruiter", "talent", "recruitment"],
  designer: ["designer", "design", "ux", "ui"], product: ["product"], manager: ["manager", "lead", "head"],
  support: ["support", "customer", "success", "service"], finance: ["finance", "accountant", "accounts", "accounting", "fp&a"],
  accountant: ["accountant", "accounts", "accounting", "finance"], operations: ["operations", "ops"],
};
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9&+#.-]+/).filter((w) => w && !STOP.has(w));

function preScore(j: JobPost, terms: string[][]): number {
  const t = ` ${j.title.toLowerCase()} `;
  const team = j.team.toLowerCase();
  let s = 0;
  for (const alts of terms) {
    if (alts.some((a) => t.includes(a))) s += 2;
    else if (alts.some((a) => team.includes(a))) s += 0.5;
  }
  return s;
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    matches: {
      type: "array",
      description: "The best-fitting jobs from the list, best first, at most 15. Only include jobs with fit 50 or more.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          i: { type: "integer", description: "The job's number from the list." },
          fit: { type: "integer", description: "0–100: how well the candidate fits this job (role, seniority, skills, domain)." },
          why: { type: "string", description: "One short sentence: the strongest reason this person fits, citing their resume." },
          gap: { type: "string", description: "One short phrase: the main thing they may lack for this job, or empty if none." },
        },
        required: ["i", "fit", "why", "gap"],
      },
    },
  },
  required: ["matches"],
};

const SYSTEM = `You match job seekers in India to open jobs. Given a resume and a numbered list of jobs (title, company, location, team), pick the jobs this person could realistically get an interview for.
- Judge role fit first, then seniority (don't match a fresher to Senior/Staff/Lead/Manager roles, or a 10-year leader to intern roles), then skills and domain.
- Calibrate fit honestly: 85+ only for a strong match on role, level and core skills; 65–84 a good match with a gap; 50–64 a stretch worth trying. Leave out anything below 50.
- "why" and "gap" must be specific and grounded in the resume. Never invent experience. Simple English, no clichés.
- Address the candidate as "you" (e.g. "Your churn analysis…"). Never use he, she, him or her.`;

export async function POST(req: Request) {
  if (rateLimited("jm:" + clientIp(req), 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "You've searched a lot. Please try again in an hour." }, { status: 429 });
  }
  let body: { resumeText?: string; resumePdfBase64?: string; role?: string; city?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const text = (typeof body.resumeText === "string" ? body.resumeText : "").trim().slice(0, MAX_TEXT);
  const pdf = (typeof body.resumePdfBase64 === "string" ? body.resumePdfBase64 : "").trim();
  const role = (typeof body.role === "string" ? body.role : "").trim().slice(0, 100);
  const city = (typeof body.city === "string" ? body.city : "").trim().slice(0, 40);
  if (!text && !pdf) return NextResponse.json({ error: "Please add your resume first." }, { status: 400 });
  if (!pdf && text.length < 150) return NextResponse.json({ error: "That resume looks too short. Add more detail." }, { status: 400 });
  if (pdf && pdf.length * 0.75 > MAX_PDF_BYTES) return NextResponse.json({ error: "Please upload a file under 3 MB." }, { status: 400 });
  if (words(role).length === 0) return NextResponse.json({ error: "Tell us the role you want, e.g. Data Analyst." }, { status: 400 });

  const all = await indiaJobs();
  const companies = new Set(all.map((j) => j.company)).size;
  const cityRe = city && city !== "Any" ? new RegExp(city === "Delhi NCR" ? "delhi|ncr|gurgaon|gurugram|noida" : city === "Bengaluru" ? "bengaluru|bangalore" : city === "Remote" ? "remote" : city, "i") : null;
  const inCity = cityRe ? all.filter((j) => cityRe.test(j.location) || (city !== "Remote" && j.remote)) : all;
  const terms = words(role).map((w) => SYN[w] || [w]);
  const pool = inCity.map((j) => ({ j, s: preScore(j, terms) })).filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || (b.j.postedAt || "").localeCompare(a.j.postedAt || "")).slice(0, POOL).map((x) => x.j);
  if (!pool.length) return NextResponse.json({ matches: [], scanned: all.length, companies } satisfies MatchResult);

  const list = pool.map((j, i) => `${i}. ${j.title} | ${j.company} | ${j.location}${j.team ? ` | ${j.team}` : ""}`).join("\n");
  const content: Parameters<typeof askJSON>[0]["content"] = pdf
    ? [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf }, title: "Resume" }]
    : [{ type: "text", text: `<resume>\n${text}\n</resume>` }];
  content.push({ type: "text", text: `Role I want: ${role}\n\n<jobs>\n${list}\n</jobs>\n\nPick the jobs I fit best.` });

  try {
    const r = await askJSON<{ matches: { i: number; fit: number; why: string; gap: string }[] }>({ system: SYSTEM, content, schema: SCHEMA, effort: "low", maxTokens: 6000 });
    const seen = new Set<number>();
    const matches: JobMatch[] = r.matches
      .filter((m) => Number.isInteger(m.i) && m.i >= 0 && m.i < pool.length && !seen.has(m.i) && seen.add(m.i) && m.fit >= 50)
      .slice(0, 15)
      .map((m) => ({ ...pool[m.i], text: "", fit: Math.min(100, Math.round(m.fit)), why: m.why, gap: m.gap }))
      .sort((a, b) => b.fit - a.fit);
    return NextResponse.json({ matches, scanned: all.length, companies } satisfies MatchResult);
  } catch (e) {
    if (e instanceof AiError) return NextResponse.json({ error: e.userMessage }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
