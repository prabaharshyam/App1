// TEMPORARY self-test for preview only. Never merged.
import { NextResponse } from "next/server";
import { POST } from "../coach/route";
import { itemRefs, itemText, resumeForCoach } from "@/lib/coach";
import { sampleResume, emptyResume, uid } from "@/lib/resume";
import type { ChatMsg, CoachPlan, CoachTurn } from "../coach/route";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

const call = async <T,>(body: unknown): Promise<T> => {
  const res = await POST(new Request("http://x/api/coach", { method: "POST", headers: { "x-forwarded-for": "selftest-" + Math.random() }, body: JSON.stringify(body) }));
  return (await res.json()) as T;
};

const JD = `Data Analyst, Lending Analytics (Fintech, Bengaluru). You will build dashboards and analyses that help collections and risk teams act faster. Must have: SQL, Power BI or Tableau, Python. Nice to have: A/B testing, stakeholder management, experience presenting insights to business leaders. We value people who take ownership and improve processes.`;

export async function GET(req: Request) {
  const which = new URL(req.url).searchParams.get("r") || "analyst";
  const r = which === "fresher" ? {
    ...emptyResume(), name: "Test Fresher", title: "Marketing Executive",
    education: [{ id: uid(), degree: "BBA", school: "Christ University, Bengaluru", start: "2021", end: "2024", score: "CGPA 7.9" }],
    experience: [{ id: uid(), role: "Marketing Intern", company: "Local bakery chain", location: "Bengaluru", start: "Jun 2023", end: "Aug 2023", bullets: "Handled Instagram page\nHelped with events" }],
    skills: "Canva, Instagram, MS Excel, Communication",
  } : sampleResume();
  const jd = which === "fresher" ? "Marketing Executive at a D2C brand. Run social media campaigns, track performance, coordinate with designers and influencers. Must show results from campaigns. Excel skills needed." : JD;
  const refs = itemRefs(r);
  const t0 = Date.now();
  const plan = await call<CoachPlan & { error?: string }>({ action: "plan", resume: resumeForCoach(r, refs), jobDescription: jd, title: r.title, vault: [] });
  const t1 = Date.now();
  if (plan.error) return NextResponse.json({ plan });
  const q = plan.questions[0];
  const answers = which === "fresher"
    ? ["I ran a Diwali offer post series, we got lots of DMs and orders", "Around 40-50 orders came from Instagram that week, normally it was like 10"]
    : ["Team leads started checking it every morning instead of waiting for the Monday Excel report", "My manager said recoveries improved roughly 10-15% over the next quarter"];
  const msgs: ChatMsg[] = [{ role: "coach", text: q.question }];
  const turns: (CoachTurn & { ms: number })[] = [];
  for (const a of answers) {
    msgs.push({ role: "user", text: a });
    const s = Date.now();
    const t = await call<CoachTurn>({ action: "turn", question: q, messages: msgs, jobDescription: jd, title: r.title, item: itemText(r, refs, q.target), skills: r.skills });
    turns.push({ ...t, ms: Date.now() - s });
    if (t.status !== "follow_up") break;
    msgs.push({ role: "coach", text: t.reply });
  }
  const q2 = plan.questions[1];
  const s2 = Date.now();
  const notDone = await call<CoachTurn>({ action: "turn", question: q2, messages: [{ role: "coach", text: q2.question }, { role: "user", text: "No, I haven't really done anything like that" }], jobDescription: jd, title: r.title, item: itemText(r, refs, q2.target), skills: r.skills });
  return NextResponse.json({ planMs: t1 - t0, plan, turns, notDone: { ...notDone, ms: Date.now() - s2 } });
}
