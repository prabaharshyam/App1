import { NextResponse } from "next/server";
import { AiError, askJSON, clientIp, rateLimited } from "@/lib/claude";

export const runtime = "nodejs";
export const maxDuration = 60;

type RewriteInput = {
  title?: string;
  summary?: string;
  experience?: { role: string; company: string; bullets: string[] }[];
  projects?: { name: string; bullets: string[] }[];
  skills?: string[];
  jobDescription?: string;
};

export type RewriteResult = {
  summary: string;
  experience: { bullets: string[] }[];
  projects: { bullets: string[] }[];
  skills: string[];
  notes: string[];
};

const bulletsArr = { type: "array", items: { type: "string" } };
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string", description: "Rewritten 2–3 sentence professional summary." },
    experience: {
      type: "array",
      description: "Same length and order as the input experience list.",
      items: { type: "object", additionalProperties: false, properties: { bullets: bulletsArr }, required: ["bullets"] },
    },
    projects: {
      type: "array",
      description: "Same length and order as the input projects list.",
      items: { type: "object", additionalProperties: false, properties: { bullets: bulletsArr }, required: ["bullets"] },
    },
    skills: { type: "array", items: { type: "string" }, description: "Skills reordered by relevance; may add only skills clearly evidenced in the resume." },
    notes: { type: "array", items: { type: "string" }, description: "2–5 short notes for the user: what changed and any [placeholders] they must fill in." },
  },
  required: ["summary", "experience", "projects", "skills", "notes"],
};

const SYSTEM = `You are a senior resume writer for job seekers in India. Rewrite the resume content so it passes ATS screening AND wins over the human who reads it next: a recruiter or hiring manager who skims each resume for about six seconds. Stay 100% truthful.

What the human reader looks for, in order: the role you're targeting, your strongest evidence of impact, relevant skills, and proof of ownership (projects, scale, results). Write for that reader.

Rules:
- NEVER invent facts, employers, tools, numbers, percentages or achievements. Only reframe what is given.
- Where a metric would clearly help but is not given, insert a short bracketed placeholder the user must fill, like "[X%]" or "[number of users]". Mention each placeholder in notes.
- Within each role and project, put the most impressive, most job-relevant bullet first: many readers only see the first one.
- Make scale and results concrete (numbers, users, money, time saved) using only facts given. Prefer specific nouns (tools, teams, products) over vague ones ("various tasks", "multiple stakeholders").
- Bullets: start with a strong past-tense action verb (present tense for a current role), show what was done and the result, one line each where possible (max ~25 words). Keep a similar number of bullets per role (you may merge weak duplicates).
- If a job description is provided, naturally use its important keywords where they are TRUE for this candidate. Never add a skill the resume doesn't support.
- Summary: 2–3 sentences that open with the target title and the candidate's strongest proof point, then the most relevant skills. No first person "I", no clichés ("hardworking", "go-getter", "dynamic", "passionate").
- Return the experience and projects arrays in exactly the same order and length as given.
- Plain text only: no bullet characters, no markdown.`;

const clean = (s: unknown, n: number) => (typeof s === "string" ? s.slice(0, n) : "");

export async function POST(req: Request) {
  if (rateLimited("rw:" + clientIp(req), 6, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "You've run a lot of rewrites. Please try again in an hour." }, { status: 429 });
  }
  let body: RewriteInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const input = {
    title: clean(body.title, 120),
    summary: clean(body.summary, 1500),
    experience: (body.experience || []).slice(0, 8).map((e) => ({
      role: clean(e.role, 120), company: clean(e.company, 120),
      bullets: (e.bullets || []).slice(0, 10).map((b) => clean(b, 400)),
    })),
    projects: (body.projects || []).slice(0, 6).map((p) => ({
      name: clean(p.name, 120), bullets: (p.bullets || []).slice(0, 8).map((b) => clean(b, 400)),
    })),
    skills: (body.skills || []).slice(0, 40).map((s) => clean(s, 60)),
  };
  const jd = clean(body.jobDescription, 15000).trim();

  const words = JSON.stringify(input).length;
  if (words < 120) return NextResponse.json({ error: "Add a bit more to your resume first, then try again." }, { status: 400 });

  try {
    const result = await askJSON<RewriteResult>({
      system: SYSTEM,
      content: [
        { type: "text", text: `<resume_json>\n${JSON.stringify(input, null, 1)}\n</resume_json>` },
        {
          type: "text",
          text: jd
            ? `<job_description>\n${jd}\n</job_description>\n\nTailor the resume to this job.`
            : "No job description given. Make the resume stronger for the candidate's current target title.",
        },
      ],
      schema: SCHEMA,
      effort: "medium",
      maxTokens: 12000,
    });
    // Guarantee shape alignment with the input.
    result.experience = input.experience.map((e, i) => ({ bullets: result.experience[i]?.bullets?.length ? result.experience[i].bullets : e.bullets }));
    result.projects = input.projects.map((p, i) => ({ bullets: result.projects[i]?.bullets?.length ? result.projects[i].bullets : p.bullets }));
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof AiError) return NextResponse.json({ error: e.userMessage }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
