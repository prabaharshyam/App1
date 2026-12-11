import { NextResponse } from "next/server";
import { AiError, askJSON, clientIp, rateLimited } from "@/lib/claude";

export const runtime = "nodejs";
export const maxDuration = 60;

/* ---------- shared types (the client imports these) ---------- */

/** "E1" = first experience item, "P2" = second project, "P+" = a project not on the resume yet, "A" = achievements. */
export type CoachTarget = string;

export type CoachQuestion = {
  target: CoachTarget;
  /** The resume line this question tries to strengthen, copied exactly; "" when it asks about something new. */
  existing: string;
  why: string;
  question: string;
  prompts: string[];
  quickPicks: string[];
};

export type CoachPlan = {
  lookingFor: string[];
  questions: CoachQuestion[];
  fromVault: { storyId: string; target: CoachTarget; bullet: string }[];
};

export type CoachTurn = {
  status: "follow_up" | "ready" | "not_applicable";
  reply: string;
  bullet: string;
  projectName: string;
  skills: string[];
};

export type ChatMsg = { role: "coach" | "user"; text: string };

/* ---------- prompts ---------- */

const COACH_VOICE = `You are Spotlight Coach, CV Tweak's AI career coach for job seekers in India: freshers, early-career professionals and career-switchers.
Your purpose is to bring out the best resume this person can honestly have. People routinely forget or undersell their strongest work: a college project that saved time, an informal team they led, a process they quietly fixed. You help them remember it and say it the way a recruiter wants to read it.
Tone: warm, encouraging, specific, never preachy. Plain, simple English that a fresher understands. Short sentences. No jargon, no corporate clichés.`;

const PLAN_SYSTEM = `${COACH_VOICE}

Step 1. Read the job (or, without a job description, the target title) the way an experienced Indian recruiter for that role would. Decide what they look for in a 6-second scan: skills, results, scale, ownership, initiative.
Step 2. Read the resume. Find where the candidate is likely underselling: bullets with no result or number, vague bullets ("worked on", "handled", "responsible for"), roles with few bullets, and things the job clearly values that the resume never shows.
Step 3. Write the coaching questions that would uncover the most valuable missing information. Order them by how much the answer could raise this person's chances for THIS job. Between 4 and 6 questions.

Each question:
- target: which resume item the answer would improve. Use the item codes given ("E1", "P2"), "A" for the Achievements section, or "P+" for a project the resume doesn't list yet (useful for freshers).
- existing: if the question strengthens one specific existing line, copy that line EXACTLY as given; otherwise "".
- why: one short sentence telling the candidate why recruiters for this role care (e.g. "Analyst recruiters look for proof your work changed a decision.").
- question: ONE question, conversational, max ~30 words, specific to their resume and the job. Ask about real situations, never "Do you have skill X?". Make it easy to answer: invite small or informal examples ("even at college or in a family business counts").
- prompts: 2-3 short memory joggers that help them recall a story (e.g. "A report you made faster", "A time a senior asked for your help").
- quickPicks: 0-4 short tap-to-answer starters only where they genuinely help, e.g. number ranges ("Under 10%", "10–25%", "25–50%", "More than half") or "Yes, at college". Use [] otherwise.
Do not ask about things the resume already proves well. Never ask for personal details (age, religion, family, salary).

Career Vault: the candidate may have saved stories from earlier coaching. For each saved story that clearly helps for this job, add it to fromVault with the best target and a bullet rewritten for this job (same facts, nothing added). Don't ask questions those stories already answer. Use [] when none fit.

lookingFor: 3-5 short phrases (max 6 words each) naming what recruiters for this role look for.`;

const TURN_SYSTEM = `${COACH_VOICE}

You are in the middle of a coaching chat about ONE question. Read the conversation and decide the next step.

- "follow_up": the story is promising but a recruiter would still ask "so what?" Ask ONE short follow-up (max ~25 words) that pulls out the missing piece: the result, the scale (how many people, how much time or money, what share), or the candidate's own part in it. Start with a brief, genuine reaction to what they said (a few words, no gushing). Put it in reply. Never ask more than 2 follow-ups per question: if the conversation already has 2 follow-ups from you, choose "ready" or "not_applicable".
- "ready": there is enough for a strong resume line. reply = one short encouraging sentence. bullet = the resume line.
- "not_applicable": the candidate hasn't done this, or the answer is unrelated or empty. reply = one kind sentence (no guilt, e.g. "No problem, let's look at something else."). bullet = "".

Writing the bullet:
- Use ONLY facts the candidate gave in this conversation or that are already on the resume. Never invent numbers, tools, team sizes or outcomes. If they gave a range or estimate, keep it honest ("about 20%", "15–20 students").
- Start with a strong past-tense action verb (present tense only if it's ongoing). Lead with what changed, then how. One line, max ~28 words. Plain text: no bullet characters, no quotes.
- Use the job's important keywords only where they are true for this candidate.
- If the question was about improving an existing line, the bullet replaces that line, so keep its facts and add the new ones.
- projectName: only when the target is "P+": a short project title (max 6 words). Otherwise "".
- skills: 0-3 skills this story clearly proves that the job values and that aren't already in the resume's skills. Otherwise [].`;

/* ---------- schemas ---------- */

const str = { type: "string" };
const strArr = { type: "array", items: str };

const PLAN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    lookingFor: strArr,
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: { target: str, existing: str, why: str, question: str, prompts: strArr, quickPicks: strArr },
        required: ["target", "existing", "why", "question", "prompts", "quickPicks"],
      },
    },
    fromVault: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: { storyId: str, target: str, bullet: str },
        required: ["storyId", "target", "bullet"],
      },
    },
  },
  required: ["lookingFor", "questions", "fromVault"],
};

const TURN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    status: { type: "string", enum: ["follow_up", "ready", "not_applicable"] },
    reply: str,
    bullet: str,
    projectName: str,
    skills: strArr,
  },
  required: ["status", "reply", "bullet", "projectName", "skills"],
};

/* ---------- input cleaning ---------- */

const clean = (s: unknown, n: number) => (typeof s === "string" ? s.slice(0, n) : "");
const cleanArr = (a: unknown, max: number, n: number) => (Array.isArray(a) ? a.slice(0, max).map((x) => clean(x, n)).filter(Boolean) : []);
const TARGET = /^(E[1-9]|P[1-9]|P\+|A)$/;

type Body = {
  action?: string;
  resume?: string;
  jobDescription?: string;
  title?: string;
  vault?: { id: string; story: string }[];
  question?: Partial<CoachQuestion>;
  item?: string;
  skills?: string;
  messages?: ChatMsg[];
};

function fail(e: unknown) {
  if (e instanceof AiError) return NextResponse.json({ error: e.userMessage }, { status: e.status });
  console.error(e);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const ip = clientIp(req);
  const jd = clean(body.jobDescription, 15000).trim();
  const title = clean(body.title, 120).trim();
  const jobText = jd ? `<job_description>\n${jd}\n</job_description>` : `<target_title>${title || "Not given: infer it from the resume"}</target_title>`;

  if (body.action === "plan") {
    if (rateLimited("cp:" + ip, 10, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "You've started a lot of coaching sessions. Please try again in an hour." }, { status: 429 });
    }
    const resume = clean(body.resume, 20000).trim();
    if (resume.length < 150) return NextResponse.json({ error: "Add a bit more to your resume first, then start coaching." }, { status: 400 });
    const vault = (Array.isArray(body.vault) ? body.vault : []).slice(0, 40)
      .map((v) => ({ id: clean(v?.id, 20), story: clean(v?.story, 600) }))
      .filter((v) => v.id && v.story);

    try {
      const plan = await askJSON<CoachPlan>({
        system: PLAN_SYSTEM,
        content: [
          { type: "text", text: `<resume>\n${resume}\n</resume>` },
          { type: "text", text: jobText },
          { type: "text", text: vault.length ? `<career_vault>\n${vault.map((v) => `[${v.id}] ${v.story}`).join("\n")}\n</career_vault>` : "<career_vault>empty</career_vault>" },
        ],
        schema: PLAN_SCHEMA,
        effort: "medium",
        maxTokens: 10000,
      });
      const ids = new Set(vault.map((v) => v.id));
      plan.lookingFor = plan.lookingFor.slice(0, 5);
      plan.questions = plan.questions.filter((q) => q.question.trim()).slice(0, 6)
        .map((q) => ({ ...q, target: TARGET.test(q.target) ? q.target : "A", prompts: q.prompts.slice(0, 3), quickPicks: q.quickPicks.slice(0, 4) }));
      plan.fromVault = plan.fromVault.filter((v) => ids.has(v.storyId) && v.bullet.trim())
        .map((v) => ({ ...v, target: TARGET.test(v.target) ? v.target : "A" }));
      if (!plan.questions.length) throw new AiError(502, "The coach had a hiccup. Please try again.");
      return NextResponse.json(plan);
    } catch (e) {
      return fail(e);
    }
  }

  if (body.action === "turn") {
    if (rateLimited("ct:" + ip, 120, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "That's a lot of answers in one hour. Please take a short break and try again." }, { status: 429 });
    }
    const q = body.question || {};
    const messages = (Array.isArray(body.messages) ? body.messages : []).slice(-10)
      .map((m) => ({ role: m?.role === "user" ? "user" : "coach", text: clean(m?.text, 1500).trim() }))
      .filter((m) => m.text);
    if (!messages.some((m) => m.role === "user")) return NextResponse.json({ error: "Type an answer first." }, { status: 400 });
    const followUps = Math.max(0, messages.filter((m) => m.role === "coach").length - 1);
    const target = TARGET.test(clean(q.target, 4)) ? clean(q.target, 4) : "A";

    try {
      const turn = await askJSON<CoachTurn>({
        system: TURN_SYSTEM,
        content: [
          { type: "text", text: jobText },
          {
            type: "text",
            text: `<resume_item target="${target}">\n${clean(body.item, 3000) || "(new item)"}\n</resume_item>\n<existing_line>${clean(q.existing, 500)}</existing_line>\n<resume_skills>${clean(body.skills, 1500)}</resume_skills>\n<why_it_matters>${clean(q.why, 300)}</why_it_matters>`,
          },
          {
            type: "text",
            text: `<conversation follow_ups_so_far="${followUps}">\n${messages.map((m) => `${m.role === "coach" ? "COACH" : "CANDIDATE"}: ${m.text}`).join("\n")}\n</conversation>`,
          },
        ],
        schema: TURN_SCHEMA,
        effort: "low",
        maxTokens: 4000,
      });
      // Hard stop on follow-ups so a chat can't loop.
      if (turn.status === "follow_up" && followUps >= 2) turn.status = turn.bullet.trim() ? "ready" : "not_applicable";
      if (turn.status === "ready" && !turn.bullet.trim()) turn.status = "not_applicable";
      if (turn.status !== "ready") turn.bullet = "";
      turn.skills = cleanArr(turn.skills, 3, 40);
      turn.projectName = target === "P+" ? clean(turn.projectName, 60) : "";
      return NextResponse.json(turn);
    } catch (e) {
      return fail(e);
    }
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
