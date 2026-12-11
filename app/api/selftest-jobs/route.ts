import { NextResponse } from "next/server";
import { POST } from "../jobs/match/route";
import { GET as DETAIL } from "../jobs/detail/route";

export const maxDuration = 120;

const RESUME = `Arjun Menon
Software Engineer | Bengaluru | arjun.menon@example.com
SUMMARY: Backend engineer with 4 years building payment and lending APIs in Go and Java.
EXPERIENCE
Software Engineer II, Lendwise Fintech (Jan 2023 - Present): Built loan disbursal service in Go handling 2M requests/day; cut p99 latency 38% with Redis caching; led migration of 14 services to Kubernetes on AWS.
Software Engineer, QuickCart (Jul 2021 - Dec 2022): Java Spring Boot order APIs; Kafka event pipeline; PostgreSQL tuning.
SKILLS: Go, Java, Spring Boot, PostgreSQL, Redis, Kafka, Kubernetes, AWS, gRPC, system design
EDUCATION: B.Tech Computer Science, NIT Calicut, 2021`;

export async function GET() {
  const t = Date.now();
  const res = await POST(new Request("http://x/api/jobs/match", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": "10.9.8.7" }, body: JSON.stringify({ role: "Backend Engineer", city: "Bengaluru", resumeText: RESUME }) }));
  const data = await res.json();
  const ms = Date.now() - t;
  let detail = null;
  const first = data.matches?.[0];
  if (first) {
    const d = await DETAIL(new Request(`http://x/api/jobs/detail?id=${encodeURIComponent(first.id)}`, { headers: { "x-forwarded-for": "10.9.8.7" } }));
    const dj = await d.json();
    detail = { status: d.status, chars: dj.text?.length ?? 0, start: dj.text?.slice(0, 300) };
  }
  return NextResponse.json({ status: res.status, ms, scanned: data.scanned, companies: data.companies, error: data.error, matches: (data.matches || []).map((m: { title: string; company: string; location: string; fit: number; why: string; gap: string; id: string }) => ({ t: m.title, c: m.company, l: m.location, fit: m.fit, why: m.why, gap: m.gap, id: m.id })), detail });
}
