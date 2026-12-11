"use client";
import AtsReport from "./AtsReport";
import RecruiterReport from "./RecruiterReport";
import { Eye, Gauge } from "./Icons";
import type { AtsResult } from "@/app/api/ats-score/route";
import type { RecruiterRead } from "@/app/api/recruiter-read/route";

export type Check<T> = { data: T | null; busy: boolean; err: string };
export type ScoreTab = "ats" | "rr";

/** Two scores side by side: how software reads the resume, and how a recruiter skims it. */
export default function ScorePanel({ ats, rr, tab, setTab }: { ats: Check<AtsResult>; rr: Check<RecruiterRead>; tab: ScoreTab; setTab: (t: ScoreTab) => void }) {
  const chip = (c: Check<{ score: number }>) => (c.busy ? <span className="spinner sm" aria-label="Checking" /> : c.data ? <span className="sp-chip">{c.data.score}</span> : null);
  const cur = tab === "ats" ? ats : rr;
  return (
    <div className="score-panel">
      <div className="sp-tabs" role="tablist" aria-label="Score type">
        <button type="button" role="tab" aria-selected={tab === "ats"} className={tab === "ats" ? "on" : ""} onClick={() => setTab("ats")}>
          <Gauge /><span><strong>ATS score</strong><small>How hiring software reads it</small></span>{chip(ats)}
        </button>
        <button type="button" role="tab" aria-selected={tab === "rr"} className={tab === "rr" ? "on" : ""} onClick={() => setTab("rr")}>
          <Eye /><span><strong>Recruiter read</strong><small>What a human sees in 6 seconds</small></span>{chip(rr)}
        </button>
      </div>
      <div role="tabpanel">
        {cur.busy && (
          <div className="loading"><span className="spinner" /> <span>{tab === "ats" ? "Reading your resume like an ATS would…" : "Skimming your resume like a busy recruiter…"}</span><span className="hint">This usually takes 15–30 seconds.</span></div>
        )}
        {cur.err && <p className="notice err" style={{ marginTop: 18 }}>{cur.err}</p>}
        {tab === "ats" && ats.data && <AtsReport r={ats.data} />}
        {tab === "rr" && rr.data && <RecruiterReport r={rr.data} />}
      </div>
    </div>
  );
}
