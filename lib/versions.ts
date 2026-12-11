"use client";
/**
 * Resume versions + job tracker, stored only in this browser.
 * Each version is a full copy of the resume (with its template, style and job description),
 * optionally tied to one job application. The builder edits the "active" version.
 */
import type { Resume } from "./resume";
import type { ResumeStyle } from "@/components/ResumePreview";

export const STATUSES = [
  { id: "saved", label: "To apply" },
  { id: "applied", label: "Applied" },
  { id: "interview", label: "Interview" },
  { id: "offer", label: "Offer" },
  { id: "rejected", label: "Closed" },
] as const;
export type JobStatus = (typeof STATUSES)[number]["id"];

export type Job = { role: string; company: string; link: string; status: JobStatus; appliedOn: string; notes: string };

export type Version = {
  id: string;
  label: string;
  job?: Job;
  resume: Resume;
  template: string;
  style: ResumeStyle;
  jd: string;
  /** Last ATS match score for this version, 0–100. */
  score?: number;
  createdAt: number;
  updatedAt: number;
};

export type Working = { resume: Resume; template: string; style: ResumeStyle; jd: string };
type Store = { active: string; list: Version[] };

const KEY = "cvt_versions_v1";
export const MAX_VERSIONS = 30;
const vid = () => Math.random().toString(36).slice(2, 10);

export function loadStore(): Store | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null") as Store | null;
    return s && Array.isArray(s.list) ? s : null;
  } catch { return null; }
}

function write(s: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full: keep working in memory */ }
}

/** Make sure there is at least one version; the first one is made from the resume already in the builder. */
export function ensureStore(w: Working): Store {
  const s = loadStore();
  if (s && s.list.length) {
    if (!s.list.some((v) => v.id === s.active)) { s.active = s.list[0].id; write(s); }
    return s;
  }
  const now = Date.now();
  const first: Version = { id: vid(), label: "My resume", ...w, createdAt: now, updatedAt: now };
  const fresh = { active: first.id, list: [first] };
  write(fresh);
  return fresh;
}

export const versionName = (v: Version) =>
  v.job ? [v.job.role, v.job.company].filter(Boolean).join(" · ") || v.label : v.label;

/** Save the builder's current work into the active version. */
export function saveActive(w: Working) {
  const s = loadStore();
  if (!s) return;
  const v = s.list.find((x) => x.id === s.active);
  if (!v) return;
  Object.assign(v, w, { updatedAt: Date.now() });
  write(s);
}

export function setActive(id: string): Version | null {
  const s = loadStore();
  const v = s?.list.find((x) => x.id === id);
  if (!s || !v) return null;
  s.active = id;
  write(s);
  return v;
}

/** Copy `from` into a new version for a job. Returns null when the limit is reached. */
export function createVersion(from: Working, job: Omit<Job, "status" | "appliedOn" | "notes"> & Partial<Job>, makeActive = true): Version | null {
  const s = loadStore() || ensureStore(from);
  if (s.list.length >= MAX_VERSIONS) return null;
  const now = Date.now();
  const v: Version = {
    id: vid(),
    label: [job.role, job.company].filter(Boolean).join(" · ") || "New version",
    job: { status: "saved", appliedOn: "", notes: "", ...job },
    resume: JSON.parse(JSON.stringify(from.resume)),
    template: from.template, style: { ...from.style }, jd: from.jd,
    createdAt: now, updatedAt: now,
  };
  s.list.unshift(v);
  if (makeActive) s.active = v.id;
  write(s);
  return v;
}

/** A new version that isn't tied to a job, e.g. a resume example to edit. Returns null when the limit is reached. */
export function createBase(from: Working, label: string): Version | null {
  const s = loadStore() || ensureStore(from);
  if (s.list.length >= MAX_VERSIONS) return null;
  const now = Date.now();
  const v: Version = { id: vid(), label, resume: JSON.parse(JSON.stringify(from.resume)), template: from.template, style: { ...from.style }, jd: "", createdAt: now, updatedAt: now };
  s.list.unshift(v);
  s.active = v.id;
  write(s);
  return v;
}

export function updateVersion(id: string, patch: Partial<Pick<Version, "label" | "score">> & { job?: Partial<Job> }) {
  const s = loadStore();
  const v = s?.list.find((x) => x.id === id);
  if (!s || !v) return;
  if (patch.label !== undefined) v.label = patch.label;
  if (patch.score !== undefined) v.score = patch.score;
  if (patch.job) {
    const j: Job = { role: "", company: "", link: "", status: "saved", appliedOn: "", notes: "", ...v.job, ...patch.job };
    if (j.status !== "saved" && !j.appliedOn) j.appliedOn = new Date().toISOString().slice(0, 10);
    v.job = j;
  }
  v.updatedAt = Date.now();
  write(s);
}

export function removeVersion(id: string) {
  const s = loadStore();
  if (!s) return;
  s.list = s.list.filter((x) => x.id !== id);
  if (s.active === id && s.list.length) s.active = s.list[0].id;
  write(s);
}

export function activeId(): string {
  return loadStore()?.active || "";
}

/** For pages outside the builder: turn a resume saved before versions existed into the first version. */
export function ensureFromLegacy(): Store | null {
  const s = loadStore();
  if (s && s.list.length) return s;
  try {
    const saved = localStorage.getItem("cvt_resume_v1");
    if (!saved) return null;
    const st = localStorage.getItem("cvt_style_v1");
    return ensureStore({
      resume: JSON.parse(saved),
      template: localStorage.getItem("cvt_template_v1") || "modern",
      style: st ? JSON.parse(st) : {},
      jd: localStorage.getItem("cvt_jd_v1") || "",
    });
  } catch { return null; }
}
