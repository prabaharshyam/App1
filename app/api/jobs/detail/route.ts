import { NextResponse } from "next/server";
import { clientIp, rateLimited } from "@/lib/claude";
import { jobText } from "@/lib/jobs";

export const runtime = "nodejs";

/** Plain-text description of one listing, used to tailor a resume version to it. */
export async function GET(req: Request) {
  if (rateLimited("jd:" + clientIp(req), 60, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const id = new URL(req.url).searchParams.get("id") || "";
  const text = await jobText(id);
  if (!text) return NextResponse.json({ error: "We couldn't load that job description." }, { status: 404 });
  return NextResponse.json({ text });
}
