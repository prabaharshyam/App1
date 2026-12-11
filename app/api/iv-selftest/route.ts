import { NextResponse } from "next/server";
import { POST } from "../interview-prep/route";
import { resumeToText, sampleResume } from "@/lib/resume";

export const runtime = "nodejs";
export const maxDuration = 120;

// TEMPORARY self-test with fictional data. Never merged.
const JD_DA = `Data Analyst – Delivery Operations, QuickBite Foods (Bengaluru). 2–4 years. Write complex SQL on large order datasets, build Tableau or Power BI dashboards for city ops teams, design and analyse A/B tests on delivery-time promises, present insights to non-technical managers. Python a plus. Experience in consumer internet or fintech preferred.`;
const JD_ACC = `Accounts Executive, Mehta Textiles Pvt Ltd, Surat. 2–5 years. Handle GST returns (GSTR-1, 3B), TDS, vendor reconciliation, bank reconciliation and month-end closing in Tally Prime. Coordinate with auditors. B.Com/M.Com required. Gujarati preferred.`;

async function run(body: object, ip: string) {
  const t = Date.now();
  const res = await POST(new Request("http://local/api/interview-prep", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) }));
  return { ms: Date.now() - t, status: res.status, data: await res.json() };
}

export async function GET() {
  const [withResume, noResume] = await Promise.all([
    run({ jobDescription: JD_DA, resumeText: resumeToText(sampleResume()) }, "10.0.3.1"),
    run({ jobDescription: JD_ACC }, "10.0.3.2"),
  ]);
  return NextResponse.json({ withResume, noResume });
}
