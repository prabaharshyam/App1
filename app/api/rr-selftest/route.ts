import { NextResponse } from "next/server";
import { POST } from "../recruiter-read/route";
import { resumeToText, sampleResume } from "@/lib/resume";

export const runtime = "nodejs";
export const maxDuration = 60;

// TEMPORARY self-test with fictional resumes. Never merged.
const FRESHER = `Rahul Verma
Seeking a challenging position in a reputed organisation where I can use my skills for growth of the company.
Email: rahul.v@example.com | Phone: +91 90000 22222 | Lucknow
Personal details: Father's name: Mr. S. Verma, Date of birth: 3 Jan 2002, Marital status: Single, Religion: Hindu
Education: B.Com, Lucknow University, 2023, 68%. XII, CBSE, 2020, 74%. X, CBSE, 2018, 81%.
Work experience: Sales intern, Demo Insurance Co, Jun 2023 - Aug 2023. Responsible for calling customers. Did various tasks as assigned.
Freelance: Managed Instagram page for a local bakery, grew followers from 300 to 4,100 in 5 months and orders through DMs about 25 per week.
Skills: MS Office, Tally, communication, hard working, team player
Hobbies: cricket, music
Declaration: I hereby declare that the above information is true.`;
const JD = "Digital marketing executive (0-2 years). Run Instagram and Meta ads for D2C brands, grow followers and conversions, report weekly metrics. Canva, Meta Ads Manager a plus.";

async function run(body: object, ip: string) {
  const t = Date.now();
  const res = await POST(new Request("http://local/api/recruiter-read", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) }));
  return { ms: Date.now() - t, status: res.status, data: await res.json() };
}

export async function GET() {
  const [analyst, fresher] = await Promise.all([
    run({ resumeText: resumeToText(sampleResume()) }, "10.0.1.1"),
    run({ resumeText: FRESHER, jobDescription: JD }, "10.0.1.2"),
  ]);
  return NextResponse.json({ analyst, fresher });
}
