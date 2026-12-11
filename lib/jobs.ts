/* Public job listings from company career boards that publish an open API for exactly this use
 * (Greenhouse Job Board API, Lever Postings API, Ashby Posting API). We only show listings and link
 * to the company's own page to apply; we never apply on anyone's behalf. Server-only. */

export type Ats = "greenhouse" | "lever" | "ashby";
export type Board = { ats: Ats; token: string; company: string };
export type JobPost = {
  id: string; // `${ats}:${token}:${jobId}`
  title: string;
  company: string;
  location: string;
  remote: boolean;
  url: string;
  team: string;
  postedAt: string; // ISO date, may be empty
  text: string; // plain-text description (may be empty for Greenhouse lists)
};

import { BOARDS } from "./boards";
export { BOARDS };

const CITY = /\b(india|bengaluru|bangalore|mumbai|navi mumbai|pune|hyderabad|chennai|gurgaon|gurugram|noida|new delhi|delhi|ncr|kolkata|ahmedabad|jaipur|kochi|coimbatore|chandigarh|indore|thiruvananthapuram|trivandrum|mysuru|mysore|vadodara|surat|lucknow|bhubaneswar|nagpur|goa)\b/i;
export const isIndia = (loc: string) => CITY.test(loc);

const strip = (html: string) =>
  html.replace(/<(br|\/p|\/li|\/h\d)[^>]*>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
const decode = (s: string) => strip(s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));

const REVALIDATE = 6 * 60 * 60; // re-read each board at most every 6 hours

async function getJson(url: string): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { accept: "application/json" }, next: { revalidate: REVALIDATE } });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; } finally { clearTimeout(t); }
}

type GH = { jobs?: { id: number; title: string; absolute_url: string; updated_at?: string; first_published?: string; location?: { name?: string }; departments?: { name: string }[] }[] };
type LV = { id: string; text: string; hostedUrl: string; createdAt?: number; workplaceType?: string; categories?: { location?: string; team?: string; allLocations?: string[] }; descriptionPlain?: string }[];
type AB = { jobs?: { id: string; title: string; jobUrl: string; location?: string; secondaryLocations?: { location: string }[]; isRemote?: boolean; workplaceType?: string; department?: string; team?: string; publishedAt?: string; descriptionPlain?: string; isListed?: boolean }[] };

export async function fetchBoard(b: Board): Promise<JobPost[] | null> {
  if (b.ats === "greenhouse") {
    const d = (await getJson(`https://boards-api.greenhouse.io/v1/boards/${b.token}/jobs`)) as GH | null;
    if (!d?.jobs) return null;
    return d.jobs.map((j) => {
      const loc = j.location?.name || "";
      return { id: `greenhouse:${b.token}:${j.id}`, title: j.title, company: b.company, location: loc, remote: /remote/i.test(loc), url: j.absolute_url, team: j.departments?.[0]?.name || "", postedAt: j.first_published || j.updated_at || "", text: "" };
    });
  }
  if (b.ats === "lever") {
    const d = (await getJson(`https://api.lever.co/v0/postings/${b.token}?mode=json`)) as LV | null;
    if (!Array.isArray(d)) return null;
    return d.map((j) => {
      const locs = j.categories?.allLocations?.length ? j.categories.allLocations : [j.categories?.location || ""];
      const loc = locs.filter(Boolean).join(" / ");
      return { id: `lever:${b.token}:${j.id}`, title: j.text, company: b.company, location: loc, remote: j.workplaceType === "remote" || /remote/i.test(loc), url: j.hostedUrl, team: j.categories?.team || "", postedAt: j.createdAt ? new Date(j.createdAt).toISOString() : "", text: (j.descriptionPlain || "").slice(0, 3000) };
    });
  }
  const d = (await getJson(`https://api.ashbyhq.com/posting-api/job-board/${b.token}`)) as AB | null;
  if (!d?.jobs) return null;
  return d.jobs.filter((j) => j.isListed !== false).map((j) => {
    const loc = [j.location, ...(j.secondaryLocations || []).map((s) => s.location)].filter(Boolean).join(" / ");
    return { id: `ashby:${b.token}:${j.id}`, title: j.title, company: b.company, location: loc, remote: !!j.isRemote || j.workplaceType === "Remote", url: j.jobUrl, team: j.department || j.team || "", postedAt: j.publishedAt || "", text: (j.descriptionPlain || "").slice(0, 3000) };
  });
}

/** Every India (or India-remote) listing across the boards, newest first. Cached per board for 6 hours. */
export async function indiaJobs(): Promise<JobPost[]> {
  const out: JobPost[] = [];
  const queue = [...BOARDS];
  const worker = async () => {
    for (let b = queue.shift(); b; b = queue.shift()) {
      const jobs = await fetchBoard(b);
      if (jobs) out.push(...jobs.filter((j) => isIndia(j.location)));
    }
  };
  await Promise.all(Array.from({ length: 12 }, worker));
  return out.sort((a, b) => (b.postedAt || "").localeCompare(a.postedAt || ""));
}

/** Full description for one listing (Greenhouse lists don't include it). Only for boards we list. */
export async function jobText(id: string): Promise<string> {
  const [ats, token, jobId] = id.split(":");
  const b = BOARDS.find((x) => x.ats === ats && x.token === token);
  if (!b || !/^[\w-]+$/.test(jobId || "")) return "";
  if (ats === "greenhouse") {
    const d = (await getJson(`https://boards-api.greenhouse.io/v1/boards/${token}/jobs/${jobId}`)) as { content?: string } | null;
    return d?.content ? decode(d.content).slice(0, 12000) : "";
  }
  if (ats === "lever") {
    const d = (await getJson(`https://api.lever.co/v0/postings/${token}/${jobId}?mode=json`)) as { descriptionPlain?: string; lists?: { text: string; content: string }[]; additionalPlain?: string } | null;
    if (!d) return "";
    const lists = (d.lists || []).map((l) => `${l.text}\n${strip(l.content)}`).join("\n");
    return [d.descriptionPlain, lists, d.additionalPlain].filter(Boolean).join("\n").slice(0, 12000);
  }
  const d = (await getJson(`https://api.ashbyhq.com/posting-api/job-board/${token}`)) as { jobs?: { id: string; descriptionPlain?: string }[] } | null;
  return (d?.jobs?.find((j) => j.id === jobId)?.descriptionPlain || "").slice(0, 12000);
}
