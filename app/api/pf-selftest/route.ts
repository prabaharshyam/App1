import { NextResponse } from "next/server";
import { POST } from "../profile/route";
import { resumeToText, sampleResume } from "@/lib/resume";

export const runtime = "nodejs";
export const maxDuration = 60;

// TEMPORARY self-test with fictional resumes. Never merged.
const FRESHER = `Rahul Verma
Email: rahul.v@example.com | Phone: +91 90000 22222 | Lucknow
Education: B.Com, Lucknow University, 2023, 68%. XII, CBSE, 2020, 74%.
Work experience: Sales intern, Demo Insurance Co, Jun 2023 - Aug 2023. Called customers to renew policies.
Freelance: Managed Instagram page for a local bakery, grew followers from 300 to 4,100 in 5 months and orders through DMs about 25 per week.
Skills: MS Office, Tally, Canva, communication
Hobbies: cricket, music`;

async function run(body: object, ip: string) {
  const t = Date.now();
  const res = await POST(new Request("http://local/api/profile", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) }));
  return { ms: Date.now() - t, status: res.status, data: await res.json() };
}

export async function GET() {
  const [analyst, fresher] = await Promise.all([
    run({ resumeText: resumeToText(sampleResume()) }, "10.0.2.1"),
    run({ resumeText: FRESHER, targetRole: "Digital Marketing Executive" }, "10.0.2.2"),
  ]);
  return NextResponse.json({ analyst, fresher });
}
