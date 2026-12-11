import { NextResponse } from "next/server";
import { BOARDS, fetchBoard, isIndia } from "@/lib/jobs";

export const runtime = "nodejs";
export const maxDuration = 120;

// TEMPORARY: checks which candidate boards answer and have India listings. Never merged.
export async function GET() {
  const queue = [...BOARDS];
  const res: unknown[] = [];
  const worker = async () => {
    for (let b = queue.shift(); b; b = queue.shift()) {
      const jobs = await fetchBoard(b);
      if (!jobs) continue;
      let name = "";
      if (b.ats === "greenhouse") {
        try { const r = await fetch(`https://boards-api.greenhouse.io/v1/boards/${b.token}`); if (r.ok) name = ((await r.json()) as { name?: string }).name || ""; } catch { /* ignore */ }
      }
      const india = jobs.filter((j) => isIndia(j.location));
      res.push({ ats: b.ats, token: b.token, name, total: jobs.length, india: india.length, url: (india[0] || jobs[0])?.url || "", sample: india.slice(0, 2).map((j) => `${j.title} | ${j.location}`) });
    }
  };
  await Promise.all(Array.from({ length: 16 }, worker));
  return NextResponse.json(res);
}
