"use client";
import { FREE_ATS_PER_DAY, FREE_COACH_SESSIONS, FREE_REWRITES } from "./site";

/* Free-tier counters live in the browser. Paid credits will move server-side with payments (phase 2). */
const today = () => new Date().toISOString().slice(0, 10);
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

export function credits(): number { return read<number>("cvt_credits", 0); }
export function hasPremium(): boolean { return credits() > 0 || read<boolean>("cvt_premium", false); }

export function atsLeftToday(): number {
  if (hasPremium()) return Infinity;
  const u = read<{ d: string; n: number }>("cvt_ats", { d: today(), n: 0 });
  return u.d === today() ? Math.max(0, FREE_ATS_PER_DAY - u.n) : FREE_ATS_PER_DAY;
}
export function recordAts() {
  const u = read<{ d: string; n: number }>("cvt_ats", { d: today(), n: 0 });
  write("cvt_ats", u.d === today() ? { d: u.d, n: u.n + 1 } : { d: today(), n: 1 });
}

export function rewritesLeft(): number {
  const freeUsed = read<number>("cvt_rw_free", 0);
  return Math.max(0, FREE_REWRITES - freeUsed) + credits();
}
export function recordRewrite() {
  const freeUsed = read<number>("cvt_rw_free", 0);
  if (freeUsed < FREE_REWRITES) write("cvt_rw_free", freeUsed + 1);
  else write("cvt_credits", Math.max(0, credits() - 1));
}

/* Spotlight Coach: free sessions first, then one credit per session (same pool as rewrites). */
export function coachLeft(): number {
  const freeUsed = read<number>("cvt_coach_free", 0);
  return Math.max(0, FREE_COACH_SESSIONS - freeUsed) + credits();
}
export function recordCoach() {
  const freeUsed = read<number>("cvt_coach_free", 0);
  if (freeUsed < FREE_COACH_SESSIONS) write("cvt_coach_free", freeUsed + 1);
  else write("cvt_credits", Math.max(0, credits() - 1));
}
