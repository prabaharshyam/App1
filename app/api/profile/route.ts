import { NextResponse } from "next/server";
import { AiError, askJSON, clientIp, rateLimited } from "@/lib/claude";
import { PROFILE_LIMITS } from "@/lib/profile";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_TEXT = 30000;
const MAX_PDF_BYTES = 3 * 1024 * 1024;

const LIMITS = PROFILE_LIMITS;

export type ProfileKit = {
  targetRole: string;
  linkedin: { headlines: string[]; about: string; topSkills: string[]; jobTitles: string[]; quickWins: string[] };
  naukri: { headline: string; summary: string; keySkills: string[]; quickWins: string[] };
};

const str = (description: string) => ({ type: "string", description });
const list = (description: string) => ({ type: "array", items: { type: "string" }, description });

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    targetRole: str("The role these profiles are optimised for, e.g. 'Data Analyst' or 'Senior Java Developer'."),
    linkedin: {
      type: "object",
      additionalProperties: false,
      properties: {
        headlines: list(`Exactly 3 LinkedIn headline options, each at most ${LIMITS.liHeadline} characters. Role first, then specialism and proof (a tool, domain or result). Use ' | ' as separator.`),
        about: str(`LinkedIn About section, at most ${LIMITS.liAbout} characters (aim for 1200–1800). First two lines must hook (they show before 'see more'). Short paragraphs, first person, 1–3 concrete results from the resume, then a short line of core skills, then what you're open to.`),
        topSkills: list("8–10 skills to add on LinkedIn, most important first (the first 5 get pinned as top skills). Use the standard names recruiters search for."),
        jobTitles: list("3–5 job titles to set in 'Open to work' job preferences, the exact titles recruiters search."),
        quickWins: list("3–5 short, specific profile fixes beyond the text (e.g. custom URL from the person's name, matching current title, adding a project to Featured). Specific to this person."),
      },
      required: ["headlines", "about", "topSkills", "jobTitles", "quickWins"],
    },
    naukri: {
      type: "object",
      additionalProperties: false,
      properties: {
        headline: str(`Naukri resume headline, at most ${LIMITS.nkHeadline} characters. Role, years of experience (or 'Fresher'), top 3–4 skills and one proof point. Keyword-rich, no first person.`),
        summary: str(`Naukri profile summary, at most ${LIMITS.nkSummary} characters (aim for 600–900). Third-person-free, plain sentences packed with the keywords recruiters filter on, 1–2 concrete results.`),
        keySkills: list("12–15 Naukri key skills, most important first. Short standard terms recruiters filter by (e.g. 'SQL', 'Power BI', 'Spring Boot')."),
        quickWins: list("3–4 short, specific Naukri fixes (e.g. fill preferred locations, update the profile weekly because recent profiles rank higher, matching current designation). Specific to this person."),
      },
      required: ["headline", "summary", "keySkills", "quickWins"],
    },
  },
  required: ["targetRole", "linkedin", "naukri"],
};

const SYSTEM = `You are a career branding expert who rewrites LinkedIn and Naukri profiles for job seekers in India so that recruiters find them in search and want to reach out.

How recruiters search: LinkedIn Recruiter and Naukri Resdex both match keywords in the headline, current title, summary and skills, and Naukri ranks recently updated, complete profiles higher. So:
- Put the target role and the exact skills recruiters filter on in the headline and the first lines.
- Use standard names for skills and titles (e.g. "Business Analyst", "React.js", "Power BI"), not internal jargon.
- If a target role is given, optimise for it, but only claim what the resume supports. If not, optimise for the role the resume is clearly aiming at.

Rules:
- Use ONLY facts in the resume. Never invent employers, numbers, tools, certifications or years. If a result has no number, describe it without one.
- Years of experience: compute from the work dates; for students and freshers say "Fresher" and lead with projects, internships and skills.
- Stay strictly within the character limits.
- Write in simple, confident, natural Indian English. No clichés like "passionate", "results-driven", "go-getter", "synergy", "hardworking". No emojis. No hashtags.
- LinkedIn About is first person; the Naukri headline and summary avoid "I".
- If the input is not a resume, still fill every field with a short note saying a resume is needed.`;

export async function POST(req: Request) {
  if (rateLimited("pf:" + clientIp(req), 6, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "You've made a lot of profiles. Please try again in an hour." }, { status: 429 });
  }
  let body: { resumeText?: string; resumePdfBase64?: string; targetRole?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const text = (typeof body.resumeText === "string" ? body.resumeText : "").trim().slice(0, MAX_TEXT);
  const pdf = (typeof body.resumePdfBase64 === "string" ? body.resumePdfBase64 : "").trim();
  const role = (typeof body.targetRole === "string" ? body.targetRole : "").trim().slice(0, 120);
  if (!text && !pdf) return NextResponse.json({ error: "Please add your resume first." }, { status: 400 });
  if (!pdf && text.length < 150) return NextResponse.json({ error: "That resume looks too short. Add more detail." }, { status: 400 });
  if (pdf && pdf.length * 0.75 > MAX_PDF_BYTES) return NextResponse.json({ error: "Please upload a file under 3 MB." }, { status: 400 });

  const content: Parameters<typeof askJSON>[0]["content"] = pdf
    ? [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf }, title: "Resume" }]
    : [{ type: "text", text: `<resume>\n${text}\n</resume>` }];
  content.push({
    type: "text",
    text: role ? `<target_role>${role}</target_role>\n\nWrite my LinkedIn and Naukri profile for this role.` : "No target role given. Write my LinkedIn and Naukri profile for the role this resume is aiming at.",
  });

  try {
    const r = await askJSON<ProfileKit>({ system: SYSTEM, content, schema: SCHEMA, effort: "medium", maxTokens: 12000 });
    r.linkedin.headlines = r.linkedin.headlines.slice(0, 3);
    r.linkedin.topSkills = r.linkedin.topSkills.slice(0, 10);
    r.linkedin.jobTitles = r.linkedin.jobTitles.slice(0, 5);
    r.linkedin.quickWins = r.linkedin.quickWins.slice(0, 5);
    r.naukri.keySkills = r.naukri.keySkills.slice(0, 15);
    r.naukri.quickWins = r.naukri.quickWins.slice(0, 4);
    return NextResponse.json(r);
  } catch (e) {
    if (e instanceof AiError) return NextResponse.json({ error: e.userMessage }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
